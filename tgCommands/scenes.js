import { Scenes, Telegraf } from "telegraf";


export const createScheduleScene = new Scenes.WizardScene (
    'CREATE_SCHEDULE_SCENE',

    async(ctx) => {
        await ctx.reply(`Введіть назву розкладу, щоб створити його: `);
        return ctx.wizard.next();
    },
    async(ctx) => {
        const scheduleName = ctx.message.text;
        const adminId = ctx.from.id;

        await ctx.db.groupRepo.createScheduleInDb(scheduleName, adminId);
        await ctx.reply(`Розклад ${scheduleName} успішно створено! Щоб редагувати його, використовуйте меню.`);
        return ctx.scene.leave();
    }
)