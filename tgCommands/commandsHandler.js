import { Telegraf, Markup } from 'telegraf';
import { AdminLogic } from './admin/adminLogic.js';
import { StudentLogic } from './student/studentLogic.js';

export class Handler {
    constructor(bot) {
        this.bot = bot;
        this.adminLogic = new AdminLogic();
        this.studentLogic = new StudentLogic();
    }

    setupHandlers() {
        this.bot.start(async (ctx) => {await this.onStartCommand(ctx)});

        this.bot.action('confirm_leave', async (ctx) => {await this.confirmScheduleAction(ctx, 'leave')});
        this.bot.action('confirm_delete', async (ctx) => {await this.confirmScheduleAction(ctx, 'delete')});


        this.bot.action('leave_schedule', async (ctx) => {await this.leaveScheduleButton(ctx)});
        this.bot.action('delete_schedule', async (ctx) => {await this.deleteSchedule(ctx)});
    }

    async onStartCommand(ctx) {
        const username = ctx.from.username || ctx.from.first_name || 'Користувач';
        const telegramId = ctx.from.id;

        const user = await ctx.db.userRepo.getUserById(telegramId);

      if (user?.group_id) {
        const isAdmin = user.role === 'admin';
        
        const actionText = ctx.payload ? "приєднатися до нового розкладу" : "створити новий розклад";
        const roleText = isAdmin 
            ? `Ви є старостою групи. Щоб ${actionText}, необхідно видалити поточний.`
            : `Ви приєднані до групи. Щоб ${actionText}, необхідно покинути поточний.`;

        const message = `Вітаю, ${username}! ${roleText}`;

        const buttonLabel = isAdmin ? '🗑 Видалити розклад' : '🚪 Покинути групу';
        const buttonAction = isAdmin ? 'confirm_delete' : 'confirm_leave';

        return await ctx.reply(message, 
            Markup.inlineKeyboard([
                [Markup.button.callback(buttonLabel, buttonAction)]
            ])
        );
    }
        
        if (!ctx.payload) {
            return await this.adminLogic.createAdminAndSchedule(ctx, user);
        } else {
            return await this.studentLogic.addStudentToSchedule(ctx, user);
        }
    }

    async confirmScheduleAction(ctx, action = 'delete') {
        await ctx.answerCbQuery();
        const textAction = action === 'delete' ? 'видалити розклад' : 'покинути розклад';
        const callbackData = action === 'delete' ? 'delete_schedule' : 'leave_schedule';
        await ctx.editMessageText(`Ви впевнені, що хочете ${textAction}?`,
            Markup.inlineKeyboard([
                [Markup.button.callback('Так', callbackData)],
                [Markup.button.callback('Ні', 'cancel_confirmation')]
            ])
        );
    }

    async leaveScheduleButton(ctx) {
        await ctx.answerCbQuery();
        const telegramId = ctx.from.id;
        const user = await ctx.db.userRepo.getUserById(telegramId);
        if (user) {
            try {
                await ctx.db.userRepo.removeUserFromGroup(telegramId);
                await ctx.db.userRepo.updateUserRole(telegramId, null);
                await ctx.editMessageText('Ви успішно покинули групу!');
            } catch (error) {
                console.error('Помилка при покиданні групи:', error);
                await ctx.reply('Вибачте, виникла помилка при покиданні групи. Спробуйте пізніше.');
            }
        }
    }

    async deleteSchedule(ctx) {
        await ctx.answerCbQuery();
        const telegramId = ctx.from.id;
        const user = await ctx.db.userRepo.getUserById(telegramId);
        if (user && user.group_id) {
            try {
                await ctx.db.groupRepo.deleteScheduleInDB(user.group_id);
                await ctx.editMessageText('Розклад успішно видалено!');
            } catch (error) {
                console.error('Помилка при видаленні розкладу:', error);
                await ctx.reply('Вибачте, виникла помилка при видаленні розкладу. Спробуйте пізніше.');
            }
        }
    }
}
