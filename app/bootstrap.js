import { Telegraf } from 'telegraf';
import { setupScenes } from '../scenes/setupScenes.js';
import { sendRemindersToUsers } from '../reminders/sendReminders.js';
import { DataBase } from '../db/db.js';
import { registerHandlers } from '../tgCommands/registerHandlers.js';

export function createApp(botToken) {
    const bot = new Telegraf(botToken);
    const db = new DataBase();
    bot.use((ctx, next) => {
        ctx.db = db;
        return next();
    });

    setupScenes(bot);
    sendRemindersToUsers(bot, db);
    registerHandlers(bot);

    return {
        bot,
    };
}
