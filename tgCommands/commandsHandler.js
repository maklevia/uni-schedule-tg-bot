import { Telegraf, Markup } from 'telegraf';
import { AdminLogic } from './admin/adminLogic.js';
import { StudentLogic } from './student/studentLogic.js';
import { Keyboards } from './keyboard.js';

export class Handler {
    constructor(bot) {
        this.bot = bot;
        this.adminLogic = new AdminLogic();
        this.studentLogic = new StudentLogic();
        this.keyboard = new Keyboards();
    }

    setupHandlers() {
        this.bot.start(async (ctx) => {await this.onStartCommand(ctx)});

        this.bot.action('confirm_leave', async (ctx) => {await this.confirmScheduleAction(ctx, 'leave')});
        this.bot.action('confirm_delete', async (ctx) => {await this.confirmScheduleAction(ctx, 'delete')});
        this.bot.action('cancel_confirmation', async(ctx) => {await this.cancelConfirmation(ctx)})


        this.bot.action('leave_schedule', async (ctx) => {await this.leaveScheduleButton(ctx)});
        this.bot.action('delete_schedule', async (ctx) => {await this.deleteSchedule(ctx)});

        this.bot.hears('🗓️Мій розклад', async (ctx) => {await this.keyboard.viewSchedule(ctx)});
        this.bot.hears('✏️Редагувати розклад', async(ctx) => {await ctx.reply('Оберіть дію:', Keyboards.editMenu())});
        this.bot.hears('🚪Покинути групу', async(ctx) => {await this.confirmScheduleAction(ctx)});
        this.bot.hears('⚙️Нагадування', async(ctx) => {await ctx.reply('Оберіть дію: ', Keyboards.reminderSettingsMenu())})
        this.bot.action('add_class', async(ctx) => {await this.keyboard.addClass(ctx)});
        this.bot.action('delete_class', async(ctx) => {await this.keyboard.removeClass(ctx)});

        this.bot.action('view_students', async(ctx) => {await this.keyboard.getGroupStudents(ctx)});
    }

    async onStartCommand(ctx) {
        const username = ctx.from.username || ctx.from.first_name || 'Користувач';
        const telegramId = ctx.from.id;

        const user = await ctx.db.userRepo.getUserById(telegramId);

      if (user?.group_id) {
        const isAdmin = user.role === 'admin';
        
        const actionText = ctx.payload ? "приєднатися до нового розкладу" : "створити новий розклад";
        const roleText = isAdmin 
            ? `Ви маєте групу. Щоб керувати нею, використовуйте меню. \nЯкщо ви хочете ${actionText}, необхідно видалити поточний.`
            : `Ви приєднані до групи. Меню для дій - внизу. \nЯкщо ви хочете ${actionText}, необхідно покинути поточний.`;

        const message = `${roleText}`;

        const buttonLabel = isAdmin ? '🗑Видалити розклад' : '🚪Покинути групу';
        const buttonAction = isAdmin ? 'confirm_delete' : 'confirm_leave';

        const keyboard = user.role === 'admin' ? Keyboards.adminMenu() : Keyboards.studentMenu();
        await ctx.reply(`Вітаю, ${username}!`, keyboard);
        return await ctx.reply(message,
            Markup.inlineKeyboard([
                [Markup.button.callback(buttonLabel, buttonAction)]
            ]),
        );
    }
        
        if (!ctx.payload) {
            return await this.adminLogic.createAdminAndSchedule(ctx, user);
        } else {
            return await this.studentLogic.addStudentToSchedule(ctx, user);
        }
    }

    async confirmScheduleAction(ctx, action = 'delete') {
        if (ctx.callbackQuery) {
            await ctx.answerCbQuery();
        }
        const textAction = action === 'delete' ? 'видалити розклад' : 'покинути розклад';
        const callbackData = action === 'delete' ? 'delete_schedule' : 'leave_schedule';
        await ctx.reply(`Ви впевнені, що хочете ${textAction}?`,
            Markup.inlineKeyboard([
                [Markup.button.callback('Так', callbackData)],
                [Markup.button.callback('Ні', 'cancel_confirmation')]
            ])
        );
    }

    async leaveScheduleButton(ctx) {
        if (ctx.callbackQuery) {
            await ctx.answerCbQuery();
        }
        const telegramId = ctx.from.id;
        const user = await ctx.db.userRepo.getUserById(telegramId);
        if (user) {
            try {
                await ctx.db.userRepo.removeUserFromGroup(telegramId);
                await ctx.db.userRepo.updateUserRole(telegramId, null);
                await ctx.deleteMessage().catch(() => {});
                await ctx.reply('Ви успішно покинули групу! \nЩоб створити нову групу, напишіть /start. \nЩоб доєднатися до групи, скористайтесь запрошувальним посиланням.', Keyboards.remove());
            } catch (error) {
                console.error('Помилка при покиданні групи:', error);
                await ctx.reply('Вибачте, виникла помилка при покиданні групи. Спробуйте пізніше.');
            }
        }
    }

    async deleteSchedule(ctx) {
        Keyboards.remove();
        await ctx.answerCbQuery();
        const telegramId = ctx.from.id;
        const user = await ctx.db.userRepo.getUserById(telegramId);
        if (user && user.group_id) {
            try {
                await ctx.db.groupRepo.deleteScheduleInDB(user.group_id);
                await ctx.deleteMessage().catch(() => {});
                await ctx.reply('Розклад успішно видалено! \nЩоб створити нову групу, напишіть /start. \nЩоб доєднатися до групи, скористайтесь запрошувальним посиланням.', Keyboards.remove());
            } catch (error) {
                console.error('Помилка при видаленні розкладу:', error);
                await ctx.reply('Вибачте, виникла помилка при видаленні розкладу. Спробуйте пізніше.');
            }
        }
    }

    async cancelConfirmation(ctx) {
        await ctx.editMessageText('Дію скасовано!');
    }
}
