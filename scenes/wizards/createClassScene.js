import { Markup, Scenes, session } from 'telegraf';
import { Keyboards } from '../../tgCommands/keyboard.js';

export const createClassScene = new Scenes.WizardScene(
    'CREATE_CLASS_SCENE',
    async (ctx) => {
        ctx.answerCbQuery();
        await ctx.deleteMessage().catch(() => {});
        await ctx.reply('Введіть назву пари: ', Keyboards.whileInSceneMenu());
        return ctx.wizard.next();
    },
    async (ctx) => {
        ctx.wizard.state.className = ctx.message.text;
        const buttonMessage = await ctx.reply(
            'Оберіть тип пари:',
            Markup.inlineKeyboard([
                [Markup.button.callback('Лекція', 'lecture'), Markup.button.callback('Практика', 'practice')],
                [Markup.button.callback('Лабораторна', 'lab'), Markup.button.callback('Семінар', 'seminar')],
            ])
        );
        ctx.session.buttonMessageId = buttonMessage.message_id
        return ctx.wizard.next();
    },
    async (ctx) => {
        if (ctx.message) {
            if (ctx.message.text === '❌Cкасувати') return;
            await ctx.deleteMessage().catch(() => {});
            return;
        }

        ctx.wizard.state.classType = ctx.callbackQuery.data;
        await ctx.answerCbQuery();
        const buttonMessage = await ctx.editMessageText(
            'Оберіть день тижня:',
            Markup.inlineKeyboard([
                [Markup.button.callback('Понеділок', '1'), Markup.button.callback('Вівторок', '2')],
                [Markup.button.callback('Середа', '3'), Markup.button.callback('Четвер', '4')],
                [Markup.button.callback('П’ятниця', '5')],
            ])
        );
        ctx.session.buttonMessageId = buttonMessage.message_id
        return ctx.wizard.next();
    },
    async (ctx) => {
        if (ctx.message) {
            if (ctx.message.text === '❌Cкасувати') return;
            await ctx.deleteMessage().catch(() => {});
            return;
        }

        ctx.wizard.state.dayOfWeek = ctx.callbackQuery.data;
        await ctx.answerCbQuery();
        const buttonMessage = await ctx.editMessageText(
            'Оберіть час початку пари:',
            Markup.inlineKeyboard([
                Markup.button.callback('8:40', '08:40'),
                Markup.button.callback('10:35', '10:35'),
                Markup.button.callback('12:20', '12:20'),
                Markup.button.callback('14:05', '14:05'),
            ])
        );
        ctx.session.buttonMessageId = buttonMessage.message_id
        return ctx.wizard.next();
    },
    async (ctx) => {
        if (ctx.message) {
            if (ctx.message.text === '❌Cкасувати') return;
            await ctx.deleteMessage().catch(() => {});
            return;
        }

        ctx.wizard.state.startTime = ctx.callbackQuery.data;
        await ctx.answerCbQuery();

        const [hours, minutes] = ctx.wizard.state.startTime.split(':');
        ctx.wizard.state.croneTime = `${minutes} ${hours} * * ${ctx.wizard.state.dayOfWeek}`;

        try {
            const telegramID = ctx.from.id;
            const user = await ctx.db.userRepo.getUserById(telegramID);
            ctx.wizard.state.groupId = user.group_id;
            const possibleClass = await ctx.db.classRepo.getClassByTimeAndGroup(
                ctx.wizard.state.croneTime,
                ctx.wizard.state.groupId
            );

            if (possibleClass) {
                await ctx.deleteMessage().catch(() => {});
                await ctx.reply('Пара на цей час вже існує!', Keyboards.adminMenu());
                return ctx.scene.leave();
            }

            await ctx.editMessageText("Введіть ім'я викладача: ");
            return ctx.wizard.next();
        } catch (error) {
            console.log('Error at classes` time chosing: ', error);
            await ctx.deleteMessage().catch(() => {});
            await ctx.reply('Сталась помилка при створенні пари! Спробуйте пізніше.', Keyboards.adminMenu());
            return ctx.scene.leave();
        }
    },
    async (ctx) => {
        if (!ctx.message || !ctx.message.text) {
            return ctx.reply("Будь ласка, введіть ім'я викладача текстом.");
        }

        ctx.wizard.state.teacher = ctx.message.text;
        await ctx.reply('Введіть посилання на пару (якщо немає, введіть -): ');
        return ctx.wizard.next();
    },
    async (ctx) => {
        if (!ctx.message || !ctx.message.text) {
            return ctx.reply('Будь ласка, введіть посилання текстом або - якщо його немає.');
        }

        ctx.wizard.state.link = ctx.message.text;
        await ctx.reply('Введіть кабінет (якщо немає, введіть -): ');
        return ctx.wizard.next();
    },
    async (ctx) => {
        if (!ctx.message || !ctx.message.text) {
            return ctx.reply('Будь ласка, введіть кабінет текстом або - якщо його немає.');
        }

        ctx.wizard.state.cabinet = ctx.message.text;

        try {
            const newClass = await ctx.db.classRepo.createClassInDB(
                ctx.wizard.state.className,
                ctx.wizard.state.groupId,
                ctx.wizard.state.classType,
                ctx.wizard.state.croneTime,
                ctx.wizard.state.teacher,
                ctx.wizard.state.link,
                ctx.wizard.state.cabinet
            );
            const newClassId = newClass.id;
            await ctx.db.remRepo.createRemindersForUsersInDb(newClassId);

            await ctx.reply(`Пара ${ctx.wizard.state.className} успішно додана до розкладу!`, Keyboards.adminMenu());
            return ctx.scene.leave();
        } catch (error) {
            console.error('Помилка при створенні пари:', error);
            await ctx.reply('Вибачте, виникла помилка при створенні пари. Спробуйте пізніше.', Keyboards.adminMenu());
            return ctx.scene.leave();
        }
    }
);
