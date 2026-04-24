import { Markup, Scenes, session } from 'telegraf';
import { Keyboards } from '../../tgCommands/keyboard.js';
import { getReadableTime } from '../../utils/scheduleFormatter.js';

const REMINDER_CONTROL_CALLBACKS = new Set([
    'toggle_at_time',
    'toggle_prior_30m',
    'back_to_day',
    'leave_the_scene'
]);

export const settingRemindersScene = new Scenes.WizardScene (
    'SETTING_REMINDERS',
    async (ctx) => {
        await ctx.answerCbQuery();
        await ctx.deleteMessage().catch(() => {});
        ctx.wizard.state.mes1 = await ctx.reply('Завантаження меню...', Keyboards.whileInSceneMenu());
        const buttonMessage = await ctx.reply('Оберіть день пари, нагадування для якої хочете налаштувати: ',
            Markup.inlineKeyboard([
                [
                    Markup.button.callback('Понеділок', '1'),
                    Markup.button.callback('Вівторок', '2'),
                ],
                [
                    Markup.button.callback('Середа', '3'),
                    Markup.button.callback('Четвер', '4'),
                ],
                [
                    Markup.button.callback('П`ятниця', '5')
                ]
            ])
        )
        ctx.session.buttonMessageId = buttonMessage.message_id
        return ctx.wizard.next();
    },

    async(ctx) => {
        if (ctx.message) {
            await ctx.deleteMessage().catch(() => {});
            return;
        }

        ctx.wizard.state.dayOfClass = ctx.callbackQuery.data;
        ctx.answerCbQuery();


        try {
            const telegramId = ctx.from.id;
            const user = await ctx.db.userRepo.getUserById(telegramId);

            ctx.wizard.state.keyboard = user.role === 'admin' ? Keyboards.adminMenu() : Keyboards.studentMenu()
            ctx.wizard.state.groupId = user.group_id;
            ctx.wizard.state.userId = user.id;
        } catch (error) {
            console.error('Помилка при отриманні інформації про користувача:', error);
            ctx.reply('Виникла помилка. Спробуйте пізніше. ', ctx.wizard.state.keyboard)
            return ctx.scene.leave();
        }
        
        const classes = await ctx.db.classRepo.getClassesByDayOfWeek(ctx.wizard.state.dayOfClass, ctx.wizard.state.groupId);
         if (classes.length === 0) {
            await ctx.deleteMessage();
            await ctx.deleteMessage(ctx.wizard.state.mes1.message_id);
            await ctx.reply('Пар на обраний день немає!', ctx.wizard.state.keyboard);
            return ctx.scene.leave();
        }
        
        const classesTimes = classes.map((lesson) =>
            Markup.button.callback(`${lesson.name} (${getReadableTime(lesson.time_crone)})`, lesson.time_crone)
        );
        
        const buttonMessage = await ctx.editMessageText('Оберіть пару для налаштування нагадуваннь:', Markup.inlineKeyboard([
            ...classesTimes.map(btn => [btn]),
            [Markup.button.callback('⬅️Назад до вибору дня', 'back_to_day')]
        ]));
        ctx.session.buttonMessageId = buttonMessage.message_id
        return ctx.wizard.next();
    },

    async(ctx) => {
        if (ctx.message) {
            await ctx.deleteMessage().catch(() => {});
            return;
        }

        const callbackData = ctx.callbackQuery.data;

        ctx.wizard.state.time = callbackData;
        await ctx.answerCbQuery();

        try {
            const settingsKeyboard = await getReminderKeyboard(ctx)
            await ctx.editMessageText('Налаштуйте нагадування: ', settingsKeyboard)
            await ctx.reply('Щоб вийти з режиму налаштування, натисніть відповідну кнопку.', Keyboards.remove());

        } catch(error) {
            console.log('Error setting reminders: ', error);
            ctx.reply('Виникла помилка, спробуйте ще раз пізніше.', ctx.wizard.state.keyboard);
            ctx.scene.leave();
        }
    }
)


async function getSettings(ctx){
    const targetClass = await ctx.db.classRepo.getClassByTimeAndGroup(ctx.wizard.state.time, ctx.wizard.state.groupId);
    const reminderSettings = await ctx.db.remRepo.getRemindersForUserAndClass(ctx.wizard.state.userId, targetClass.id);

    return reminderSettings.notifications;
}
async function getReminderKeyboard(ctx) {
    const reminderSettings = await getSettings(ctx);

    return Markup.inlineKeyboard([
        [Markup.button.callback(`${reminderSettings.at_time ? '✅' : '❌'} На початку пари`, 'toggle_at_time')],
        [Markup.button.callback(`${reminderSettings.prior_30m ? '✅' : '❌'} За 30хв до пари`, 'toggle_prior_30m')],
        [Markup.button.callback('⬅️Назад до вибору дня', 'back_to_day')],
        [Markup.button.callback('Завершити налаштування нагадувань', 'leave_the_scene')]
    ]);
};

settingRemindersScene.action('toggle_at_time', async (ctx) => {
    try {
        const settings = await getSettings(ctx);
        const newValue = !settings.at_time; 
        const reminderValue = JSON.stringify({ at_time: newValue });

        await ctx.db.remRepo.updateReminder(ctx.wizard.state.userId, ctx.wizard.state.time, reminderValue);
        
        const keyboard = await getReminderKeyboard(ctx);
        await ctx.editMessageReplyMarkup(keyboard.reply_markup); 
        await ctx.answerCbQuery(`Нагадування ${newValue ? 'увімкнено' : 'вимкнено'}`);
    } catch (error) {
        console.error('Toggle error:', error);
        await ctx.answerCbQuery('Помилка оновлення');
    }
});

settingRemindersScene.action('toggle_prior_30m', async (ctx) => {
    try {
        const settings = await getSettings(ctx);
        const newValue = !settings.prior_30m; 
        const reminderValue = JSON.stringify({ prior_30m: newValue });

        await ctx.db.remRepo.updateReminder(ctx.wizard.state.userId, ctx.wizard.state.time, reminderValue);
        
        const keyboard = await getReminderKeyboard(ctx);
        await ctx.editMessageReplyMarkup(keyboard.reply_markup); 
        await ctx.answerCbQuery(`Нагадування ${newValue ? 'увімкнено' : 'вимкнено'}`);
    } catch (error) {
        console.error('Toggle error:', error);
        await ctx.answerCbQuery('Помилка оновлення');
    }
});

settingRemindersScene.action('leave_the_scene', async(ctx) => {
     ctx.answerCbQuery();
    await ctx.deleteMessage();
    await ctx.reply('Ви завершили налаштування нагадувань.', ctx.wizard.state.keyboard);
    ctx.scene.leave();
})

settingRemindersScene.action('back_to_day', async(ctx) => {
     ctx.answerCbQuery();
    ctx.wizard.selectStep(0);
    return ctx.wizard.steps[0](ctx);
})
