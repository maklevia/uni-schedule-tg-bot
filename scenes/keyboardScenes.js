import { Scenes, Telegraf, Markup } from "telegraf";
import { Keyboards } from "../tgCommands/keyboard.js";


export function convertClassType(type) {
    switch(type) {
        case 'lecture':
            return 'Лекція';
            break;
        case 'practice':
            return 'Практика';
            break;
        case 'lab':
            return 'Лабораторна';
            break;
        case 'seminar':
            return 'Семінар';
            break;
        default:
            return type;
    }
}

export function getReadableTime(crone) {
    const [time] = crone.split('* *');
    const [minute, hour] = time.split(' ');

    switch(hour) {
        case '08':
            return '8:40 - 10:15';
            break;
        case '10':
            return '10:35 - 12:10';
            break;
        case '12':
            return '12:20 - 13:55';
            break;
        case '14':
            return '14:05 - 15:40';
            break;
        default:
            return time;
    }
}

export function createClassMessage(row) {
    const readableTime = getReadableTime(row.time_crone); 
        
        let message = `<b> ${row.name} (${readableTime})</b>\n`;

        if (row.type) {
            const readableType = convertClassType(row.type);
            message += `<i>${readableType}</i>\n`;
        }

        message += `${row.teacher}\n`;

        if (row.link && row.link !== '-') {
            message += `🔗<a href="${row.link}">Посилання на пару</a>\n`;
        }

        if (row.cabinet && row.cabinet !== '-') {
            message += `📍 Кабінет: ${row.cabinet}\n`;
        }

        message += "\n"; 
    return message;
}


async function formatSchedule(rows) {
    if (rows.length === 0) return "Пар немає! 🎉";
    let message = "<b>Розклад на обраний день:</b>\n\n";

    rows.forEach((row, index) => {
        const lessonNumber = index + 1;
        message += `<b>${lessonNumber}. </b> `;
        message += createClassMessage(row);
    });

    return message;
};

export const viewScheduleScene = new Scenes.WizardScene (
    'VIEW_SCHEDULE_SCENE',

    async(ctx) => {
        ctx.wizard.state.msg1 = await ctx.reply('Завантаження меню...', Keyboards.remove());

        await ctx.reply('Оберіть день тижня:', Markup.inlineKeyboard([
            [Markup.button.callback('Понеділок', '1'), Markup.button.callback('Вівторок', '2')],
            [Markup.button.callback('Середа', '3'), Markup.button.callback('Четвер', '4')],
            [Markup.button.callback('П’ятниця', '5')]
        ]));
        return ctx.wizard.next();
    },

    async(ctx) => {
        const dayOfWeek = ctx.callbackQuery.data;
        await ctx.answerCbQuery(); 

        ctx.deleteMessage(ctx.wizard.state.msg1.message_id).catch(() => {});
        ctx.deleteMessage().catch(() => {});
        let keyboard = Keyboards.adminMenu();

        try {
        const telegramId = ctx.from.id;
        const user = await ctx.db.userRepo.getUserById(telegramId);
        const groupId = user.group_id;

        keyboard = user.role === 'admin' ? Keyboards.adminMenu() : Keyboards.studentMenu();

        const classes = await ctx.db.classRepo.getClassesByDayOfWeek(dayOfWeek, groupId);
        const message = await formatSchedule(classes);

        await ctx.deleteMessage().catch(() => {});

        await ctx.reply(message, {
            parse_mode: 'HTML',
            disable_web_page_preview: true,
            ...keyboard
        });
        } catch (error) {
            console.error('Помилка при отриманні розкладу:', error);
            await ctx.reply('Вибачте, виникла помилка. Спробуйте пізніше.', keyboard);
        }
        return ctx.scene.leave();
    }
)

export const removeClassScene = new Scenes.WizardScene (
    'REMOVE_CLASS_SCENE',

    async(ctx) => {
        await ctx.answerCbQuery();
        await ctx.deleteMessage().catch(() => {});

        ctx.wizard.state.msg1 = await ctx.reply('Завантаження меню...', Keyboards.whileInSceneMenu());

        await ctx.reply('Оберіть день тижня:', {
        ...Keyboards.whileInSceneMenu(),
        ...Markup.inlineKeyboard([
            [Markup.button.callback('Понеділок', '1'), Markup.button.callback('Вівторок', '2')],
            [Markup.button.callback('Середа', '3'), Markup.button.callback('Четвер', '4')],
            [Markup.button.callback('П’ятниця', '5')]
        ])
    });
        return ctx.wizard.next();
    },

    async(ctx) => {
        if (ctx.message) {
        await ctx.deleteMessage().catch(() => {});
        return; 
        }
        const dayOfWeek = ctx.callbackQuery.data;
        await ctx.answerCbQuery(); 

        ctx.deleteMessage(ctx.wizard.state.msg1.message_id).catch(() => {});
        ctx.deleteMessage().catch(() => {});

        try {
            const telegramId = ctx.from.id;
            const user = await ctx.db.userRepo.getUserById(telegramId);
            ctx.wizard.state.groupId = user.group_id;
        } catch (error) {
            console.error('Помилка при отриманні інформації про користувача:', error);
            return ctx.scene.leave();
        }

        const classes = await ctx.db.classRepo.getClassesByDayOfWeek(dayOfWeek, ctx.wizard.state.groupId);

        if (classes.length === 0) {
            await ctx.reply('Пар на обраний день немає!', Keyboards.adminMenu());
            return ctx.scene.leave();
        }

        const classesTimes = [];
        classes.forEach((lesson) => {
            classesTimes.push(Markup.button.callback(`${lesson.name} (${getReadableTime(lesson.time_crone)})`,  lesson.time_crone));
        });
        await ctx.reply('Оберіть пару для видалення:', Markup.inlineKeyboard(classesTimes));
        return ctx.wizard.next();
    },

    async(ctx) => {
        if (ctx.message) {
        await ctx.deleteMessage().catch(() => {});
        return; 
        }
        ctx.wizard.state.time = ctx.callbackQuery.data;
        await ctx.answerCbQuery();

        try { 
            await ctx.db.classRepo.deleteClassFromDB(ctx.wizard.state.time, ctx.wizard.state.groupId);
            await ctx.deleteMessage().catch(() => {});
            await ctx.reply('Пара успішно видалена з розкладу!', Keyboards.adminMenu());
        } catch (error) {
            console.error('Помилка при видаленні пари:', error);
            await ctx.reply('Вибачте, виникла помилка при видаленні пари. Спробуйте пізніше.', Keyboards.adminMenu());
            return ctx.scene.leave();
        }
        return ctx.scene.leave();
    }
)
