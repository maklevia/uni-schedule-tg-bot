import { Markup } from 'telegraf';
import { Keyboards } from '../keyboard.js';

export async function onStartCommand(ctx, deps) {
    const { adminLogic, studentLogic } = deps;
    const username = ctx.from.username || ctx.from.first_name || 'Користувач';
    const telegramId = ctx.from.id;
    const user = await ctx.db.userRepo.getUserById(telegramId);

    if (user?.group_id) {
        const isAdmin = user.role === 'admin';
        const actionText = ctx.payload ? 'приєднатися до нового розкладу' : 'створити новий розклад';
        const roleText = isAdmin
            ? `Ви маєте групу. Щоб керувати нею, використовуйте меню. \nЯкщо ви хочете ${actionText}, необхідно видалити поточний.`
            : `Ви приєднані до групи. Меню для дій - внизу. \nЯкщо ви хочете ${actionText}, необхідно покинути поточний.`;

        const keyboard = user.role === 'admin' ? Keyboards.adminMenu() : Keyboards.studentMenu();

        await ctx.reply(`Вітаю, ${username}!\n\n${roleText}`, keyboard);
        return;
    }

    if (!ctx.payload) {
        await adminLogic.createAdminAndSchedule(ctx, user);
        return;
    }

    await studentLogic.addStudentToSchedule(ctx, user);
}
