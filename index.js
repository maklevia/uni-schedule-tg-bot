import 'dotenv/config';
import { Telegraf, Scenes, session } from 'telegraf';
import { createScheduleScene } from './tgCommands/scenes.js';

import { DataBase } from './dbRepos/dbRepo.js';
import { Handler } from './tgCommands/userInteraction.js';

if (!process.env.BOT_TOKEN) {
    throw new Error('BOT_TOKEN environment variable is not set.');
}
const bot = new Telegraf(process.env.BOT_TOKEN);

const db = new DataBase();

bot.use((ctx, next) => {
  ctx.db = db; 
  return next();
});

const stage = new Scenes.Stage([createScheduleScene]);
bot.use(session());
bot.use(stage.middleware());




const handler = new Handler(bot);


(async () => {
    try {

        await handler.setupHandlers();


        await bot.launch();
        console.log('Бот успішно запущений');
    } catch (err) {
        console.error('❌ Помилка запуску:', err);
    }
})();


process.once('SIGINT', () => bot.stop('SIGINT'))
process.once('SIGTERM', () => bot.stop('SIGTERM'))