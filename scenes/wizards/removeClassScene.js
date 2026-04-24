import { Markup, Scenes, session } from 'telegraf';
import { Keyboards } from '../../tgCommands/keyboard.js';
import { getReadableTime } from '../../utils/scheduleFormatter.js';

export const removeClassScene = new Scenes.WizardScene(
    'REMOVE_CLASS_SCENE',
    async (ctx) => {
        await ctx.answerCbQuery();
        await ctx.deleteMessage().catch(() => {});
        ctx.wizard.state.msg1 = await ctx.reply('Завантаження меню...', Keyboards.whileInSceneMenu());

       const buttonMessage = await ctx.reply('Оберіть день тижня:', {
            ...Markup.inlineKeyboard([
                [Markup.button.callback('Понеділок', '1'), Markup.button.callback('Вівторок', '2')],
                [Markup.button.callback('Середа', '3'), Markup.button.callback('Четвер', '4')],
                [Markup.button.callback('П’ятниця', '5')],
            ]),
        });
        ctx.session.buttonMessageId = buttonMessage.message_id;

        return ctx.wizard.next();
    },
    async (ctx) => {
        if (ctx.message) {
            await ctx.deleteMessage().catch(() => {});
            return;
        }

        const dayOfWeek = ctx.callbackQuery.data;
        await ctx.answerCbQuery();
        ctx.deleteMessage().catch(() => {});

        try {
            const telegramId = ctx.from.id;
            const user = await ctx.db.userRepo.getUserById(telegramId);
            ctx.wizard.state.groupId = user.group_id;
        } catch (error) {
            console.error('Помилка при отриманні інформації про користувача:', error);
            return ctx.scene.leave();
        }

        const classes = await ctx.db.classRepo.getClassesByDayOfWeek(dayOfWeek, ctx.wizard.state.groupId);
        if (classes.length === 0) {
            await ctx.reply('Пар на обраний день немає!', Keyboards.adminMenu());
            return ctx.scene.leave();
        }

        const classesTimes = classes.map((lesson) =>
            Markup.button.callback(`${lesson.name} (${getReadableTime(lesson.time_crone)})`, lesson.time_crone)
        );

        const buttonMessage = await ctx.reply('Оберіть пару для видалення:', Markup.inlineKeyboard(classesTimes));
        ctx.session.buttonMessageId = buttonMessage.message_id;
        return ctx.wizard.next();
    },
    async (ctx) => {
        if (ctx.message) {
            await ctx.deleteMessage().catch(() => {});
            return;
        }

        ctx.wizard.state.time = ctx.callbackQuery.data;
        await ctx.answerCbQuery();

        try {
            await ctx.db.classRepo.deleteClassFromDB(ctx.wizard.state.time, ctx.wizard.state.groupId);
            await ctx.deleteMessage().catch(() => {});
            await ctx.deleteMessage(ctx.wizard.state.msg1.message_id).catch(() => {});
            await ctx.reply('Пара успішно видалена з розкладу!', Keyboards.adminMenu());
        } catch (error) {
            console.error('Помилка при видаленні пари:', error);
            await ctx.reply('Вибачте, виникла помилка при видаленні пари. Спробуйте пізніше.', Keyboards.adminMenu());
            return ctx.scene.leave();
        }

        return ctx.scene.leave();
    }
);
