import 'dotenv/config';
import { createApp } from './app/bootstrap.js';
import { setupShutdownSignals, startBot } from './app/startBot.js';

if (!process.env.BOT_TOKEN) {
    throw new Error('BOT_TOKEN environment variable is not set.');
}
const app = createApp(process.env.BOT_TOKEN);

(async () => {
    try {
        await startBot(app);
        console.log('Бот успішно запущений');
    } catch (err) {
        console.error('❌ Помилка запуску:', err);
    }
})();

setupShutdownSignals(app.bot);