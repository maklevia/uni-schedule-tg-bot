import { Telegraf, Scenes, session } from 'telegraf';
import { createScheduleScene, createClassScene } from './scenes.js';
import { viewScheduleScene, removeClassScene } from './keyboardScenes.js';
import { Keyboards } from '../tgCommands/keyboard.js';

export const setupScenes = (bot) => {

    const stage = new Scenes.Stage([createScheduleScene, createClassScene, viewScheduleScene, removeClassScene]);

    stage.hears('❌Cкасувати', async (ctx) => {
    if (ctx.scene.current) {
        try {
            const telegramID = ctx.from.id;
            const user = await ctx.db.userRepo.getUserById(telegramID);
            const userRole = user.role;

            const keyboard = userRole === 'admin' 
                ? Keyboards.adminMenu() 
                : Keyboards.studentMenu();


            await ctx.reply('Дію скасовано!', keyboard);
            return ctx.scene.leave();
            
        } catch (error) {
            console.error('Error in stage cancel:', error);
            return ctx.scene.leave();
        }
    }
});

    bot.use(session());
    bot.use(stage.middleware());

}