import { Scenes, Telegraf, Markup } from "telegraf";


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

export const createClassScene = new Scenes.WizardScene (
    'CREATE_CLASS_SCENE',
    async(ctx) => {
        await ctx.reply(`Введіть назву пари: `);
        return ctx.wizard.next();
    },
    async(ctx) => {
        if (!ctx.message || !ctx.message.text) {
            return ctx.reply('Будь ласка, введіть назву текстом.');
        }
        ctx.wizard.state.className = ctx.message.text;
        return ctx.wizard.next();
    },

    async(ctx) => {
        await ctx.reoly(`Оберіть тип пари:`,
            Markup.inlineKeyboard([
                Markup.button.callback('Лекція', 'lecture'),
                Markup.button.callback('Практика', 'practice'),
                Markup.button.callback('Лабораторна', 'lab'),
                Markup.button.callback('Семінар', 'seminar'),
            ]));
        return ctx.wizard.next();
    },

    async(ctx) => {
        ctx.wizard.state.classType = ctx.callbackQuery.data;
        await ctx.answerCbQuery();

        await ctx.editMessageText(`Оберіть день тижня:`,
            Markup.inlineKeyboard([
                Markup.button.callback('Понеділок', '1'),
                Markup.button.callback('Вівторок', '2'),
                Markup.button.callback('Середа', '3'),
                Markup.button.callback('Четвер', '4'),
                Markup.button.callback('П’ятниця', '5'),
            ]));
        return ctx.wizard.next();
    }, 

    async(ctx) => {
        ctx.wizard.state.dayOfWeek = ctx.callbackQuery.data;
        await ctx.answerCbQuery();

        await ctx.editMessageText(`Оберіть час початку пари:`,
            Markup.inlineKeyboard([
                Markup.button.callback('8:40', '08:40'),
                Markup.button.callback('10:35', '10:35'),
                Markup.button.callback('12:20', '12:20'),
                Markup.button.callback('14:05', '14:05'),
            ]));
        return ctx.wizard.next();
    },

    async(ctx) => {
        ctx.wizard.state.startTime = ctx.callbackQuery.data;
        await ctx.answerCbQuery();

        await ctx.editMessageText(`Введіть ім'я викладача: `);
        return ctx.wizard.next();
    },
    
    async(ctx) => {
        if (!ctx.message || !ctx.message.text) {
            return ctx.reply('Будь ласка, введіть ім\'я викладача текстом.');
        }
        ctx.wizard.state.teacher = ctx.message.text;
        await ctx.reply(`Введіть посилання на пару (якщо немає, введіть -): `);
        return ctx.wizard.next();
    },
    
    async(ctx) => {
        if (!ctx.message || !ctx.message.text) {
            return ctx.reply('Будь ласка, введіть посилання текстом або - якщо його немає.');
        }
        ctx.wizard.state.link = ctx.message.text;
        await ctx.reply(`Введіть кабінет (якщо немає, введіть -): `);
        return ctx.wizard.next();
    },
    async(ctx) => {
        if (!ctx.message || !ctx.message.text) {
            return ctx.reply('Будь ласка, введіть кабінет текстом або - якщо його немає.');
        }
        ctx.wizard.state.cabinet = ctx.message.text;

        const [hours, minutes] = ctx.wizard.state.startTime.split(':')
        const croneTime = `${minutes} ${hours} * * ${ctx.wizard.state.dayOfWeek}`;

        const classInfo = {
            className: ctx.wizard.state.className, 
            classType: ctx.wizard.state.classType, 
            dayOfWeek: ctx.wizard.state.dayOfWeek, 
            startTime: croneTime, 
            teacher: ctx.wizard.state.teacher, 
            link: ctx.wizard.state.link, 
            cabinet: ctx.wizard.state.cabinet
        };

        const telegramID = ctx.from.id;
        const groupId = await ctx.db.userRepo.getGroupOfAdmin(telegramID);


        await ctx.db.classesRepo.createClassInDB(
            classInfo.className, 
            groupId, 
            classInfo.classType, 
            classInfo.startTime, 
            classInfo.teacher, 
            classInfo.link, 
            classInfo.cabinet);

        return ctx.scene.leave();
    }
)