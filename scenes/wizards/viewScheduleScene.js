import { Markup, Scenes } from 'telegraf';
import { Keyboards } from '../../tgCommands/keyboard.js';
import { formatSchedule } from '../../utils/scheduleFormatter.js';

export const viewScheduleScene = new Scenes.WizardScene(
    'VIEW_SCHEDULE_SCENE',
    async (ctx) => {
        
        ctx.wizard.state.msg1 = await ctx.reply('Завантаження меню...', Keyboards.remove());
        await ctx.reply(
            'Оберіть день тижня:',
            Markup.inlineKeyboard([
                [Markup.button.callback('Понеділок', '1'), Markup.button.callback('Вівторок', '2')],
                [Markup.button.callback('Середа', '3'), Markup.button.callback('Четвер', '4')],
                [Markup.button.callback('П’ятниця', '5')],
            ])
        );
        return ctx.wizard.next();
    },
    async (ctx) => {
        if(ctx.message) {
            await ctx.deleteMessage().catch(() => {});
            return;
        }

        const dayOfWeek = ctx.callbackQuery.data;
        await ctx.answerCbQuery();
        ctx.deleteMessage(ctx.wizard.state.msg1.message_id).catch(() => {});
        ctx.deleteMessage().catch(() => {});

        let keyboard = Keyboards.adminMenu();

        try {
            const telegramId = ctx.from.id;
            const user = await ctx.db.userRepo.getUserById(telegramId);
            const groupId = user.group_id;

            keyboard = user.role === 'admin' ? Keyboards.adminMenu() : Keyboards.studentMenu();
            const classes = await ctx.db.classRepo.getClassesByDayOfWeek(dayOfWeek, groupId);
            const message = formatSchedule(classes);

            await ctx.deleteMessage().catch(() => {});
            await ctx.reply(message, {
                parse_mode: 'HTML',
                disable_web_page_preview: true,
                ...keyboard,
            });
        } catch (error) {
            console.error('Помилка при отриманні розкладу:', error);
            await ctx.reply('Вибачте, виникла помилка. Спробуйте пізніше.', keyboard);
        }

        return ctx.scene.leave();
    }
);
