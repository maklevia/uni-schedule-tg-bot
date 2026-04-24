import { Keyboards } from './keyboard.js';
import { AdminLogic } from './admin/adminLogic.js';
import { StudentLogic } from './student/studentLogic.js';
import { enterCreateClassScene, enterRemoveClassScene, enterViewScheduleScene, enterSetRemindersScene } from './actions/sceneActions.js';
import { viewGroupStudents, getGroupLink } from './actions/groupActions.js';
import {
    cancelConfirmation,
    confirmScheduleAction,
    deleteSchedule,
    leaveSchedule,
} from './handlers/confirmationHandlers.js';
import { onStartCommand } from './handlers/startHandler.js';
import { disableAllNotifications } from './actions/reminderActions.js';

export function registerHandlers(bot) {
    const deps = {
        adminLogic: new AdminLogic(),
        studentLogic: new StudentLogic(),
    };

    bot.start(async (ctx) => onStartCommand(ctx, deps));

    bot.action('leave_schedule', async (ctx) => leaveSchedule(ctx))
    bot.action('confirm_delete', async (ctx) => confirmScheduleAction(ctx, 'delete'))
    bot.action('delete_schedule', async (ctx) => deleteSchedule(ctx));

    bot.hears('🗓️Мій розклад', async (ctx) => enterViewScheduleScene(ctx));
    bot.hears('✏️Редагувати розклад', async (ctx) => {
        const msg = await ctx.reply('.', Keyboards.remove());
        await ctx.deleteMessage(msg.message_id);
        await ctx.reply('Оберіть дію:', Keyboards.editMenu())
    });
    bot.hears('🚪Покинути групу', async (ctx) => confirmScheduleAction(ctx, 'leave'));
    bot.hears('⚙️Нагадування', async (ctx) => {
        const msg = await ctx.reply('.', Keyboards.remove());
        await ctx.deleteMessage(msg.message_id);
        await ctx.reply('Оберіть дію:', Keyboards.reminderSettingsMenu())
    });
 
    bot.action('cancel_confirmation', async (ctx) => cancelConfirmation(ctx));


    bot.action('get_all_rem_disabled', async(ctx) => disableAllNotifications(ctx));
    bot.action('set_reminders', async(ctx) => enterSetRemindersScene(ctx));

    bot.action('add_class', async (ctx) => enterCreateClassScene(ctx));
    bot.action('delete_class', async (ctx) => enterRemoveClassScene(ctx));
    bot.action('view_students', async (ctx) => viewGroupStudents(ctx));
    bot.action('get_group_link', async (ctx) => getGroupLink(ctx));
}
