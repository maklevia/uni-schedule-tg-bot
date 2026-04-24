import { Markup } from 'telegraf';
import { Keyboards } from '../keyboard.js';

export async function confirmScheduleAction(ctx, action = 'delete') {
    if (ctx.callbackQuery) {
        await ctx.answerCbQuery();
    }

    await ctx.deleteMessage().catch(() => {});
    const messageToDelete = await ctx.reply('Підтвердіть дію!', Keyboards.remove());
    ctx.session.messageToDeleteId = messageToDelete.message_id;

    const textAction = action === 'delete' ? 'видалити розклад' : 'покинути розклад';
    const callbackData = action === 'delete' ? 'delete_schedule' : 'leave_schedule';
    await ctx.reply(
        `Ви впевнені, що хочете ${textAction}?`,
        Markup.inlineKeyboard([
            [Markup.button.callback('Так', callbackData)],
            [Markup.button.callback('Ні', 'cancel_confirmation')]
        ])
    );
}

export async function leaveSchedule(ctx) {
    if (ctx.callbackQuery) {
        await ctx.answerCbQuery();
    }

    if (ctx.session.messageToDeleteId) {
        try {
            await ctx.deleteMessage(ctx.session.messageToDeleteId);
            delete ctx.session.messageToDeleteId;
        } catch(error) {
            console.log('Error deleting message while confirmation: ', error);
        }
    }

    try {
        const telegramId = ctx.from.id;
        const user = await ctx.db.userRepo.getUserById(telegramId);
        if (!user) return;

        await ctx.db.userRepo.removeUserFromGroup(telegramId);
        await ctx.db.userRepo.updateUserRole(telegramId, null);
        await ctx.db.remRepo.removeRemindersByUser(telegramId);
        await ctx.editMessageText('Ви успішно покинули групу! \nЩоб створити нову групу, напишіть /start. \nЩоб доєднатися до групи, скористайтесь запрошувальним посиланням.');
    } catch (error) {
        console.error('Помилка при покиданні групи:', error);
        await ctx.reply('Вибачте, виникла помилка при покиданні групи. Спробуйте пізніше.');
    }
}

export async function deleteSchedule(ctx) {
    await ctx.answerCbQuery();
    const telegramId = ctx.from.id;
    const user = await ctx.db.userRepo.getUserById(telegramId);

    if (!user || !user.group_id) return;

    if (ctx.session.messageToDeleteId) {
        try {
            await ctx.deleteMessage(ctx.session.messageToDeleteId);
            delete ctx.session.messageToDeleteId;
        } catch(error) {
            console.log('Error deleting message while confirmation: ', error);
        }
    }

    try {
        await ctx.db.groupRepo.deleteScheduleInDB(user.group_id);
        await ctx.editMessageText(
            'Розклад успішно видалено! \nЩоб створити нову групу, напишіть /start. \nЩоб доєднатися до групи, скористайтесь запрошувальним посиланням.'
        );
    } catch (error) {
        console.error('Помилка при видаленні розкладу:', error);
        await ctx.reply('Вибачте, виникла помилка при видаленні розкладу. Спробуйте пізніше.');
    }
}

export async function cancelConfirmation(ctx) {
    try {
        const user = await ctx.db.userRepo.getUserById(ctx.from.id);
        const userRole = user.role;

        const keyboard = userRole === 'admin' ? Keyboards.adminMenu() : Keyboards.studentMenu();

        if (ctx.session.messageToDeleteId) {
            await ctx.deleteMessage(ctx.session.messageToDeleteId);
            delete ctx.session.messageToDeleteId;
        }
        ctx.deleteMessage();

        ctx.reply('Дію скасовано!', keyboard);
    } catch(error) {
        console.log('Error canceling confirmation: ', error);
    }
}
