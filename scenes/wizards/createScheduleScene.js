import { Scenes } from 'telegraf';
import { Keyboards } from '../../tgCommands/keyboard.js';

export const createScheduleScene = new Scenes.WizardScene(
    'CREATE_SCHEDULE_SCENE',
    async (ctx) => {
        await ctx.reply('Введіть назву розкладу, щоб створити його: ');
        return ctx.wizard.next();
    },
    async (ctx) => {
        const scheduleName = ctx.message.text;
        const adminId = ctx.from.id;

        await ctx.db.groupRepo.createScheduleInDb(scheduleName, adminId);
        await ctx.reply(
            `Розклад ${scheduleName} успішно створено! Щоб редагувати його, використовуйте меню.`,
            Keyboards.adminMenu()
        );
        return ctx.scene.leave();
    }
);
