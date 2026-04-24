import { Markup } from "telegraf";

export class Keyboards {
    static adminMenu() {
        return Markup.keyboard([
            ['🗓️Мій розклад', '⚙️Нагадування'],
            ['✏️Редагувати розклад']
        ]).resize();
    };
    static studentMenu() {
        return Markup.keyboard([
            ['🗓️Мій розклад', '⚙️Нагадування'],
            ['🚪Покинути групу']
        ]).resize();
    };
    static whileInSceneMenu() {
        return Markup.keyboard(
            [['❌Cкасувати']]
        ).resize();
    }
    static editMenu() {
        return Markup.inlineKeyboard([
        [
            Markup.button.callback('➕Додати пару', 'add_class'), 
            Markup.button.callback('➖Видалити пару', 'delete_class')
        ],
        [
            Markup.button.callback('🗑️Видалити розклад', 'confirm_delete')
        ],
        [
            Markup.button.callback('👥Переглянути студентів', 'view_students')
        ]
    ]);
    }
    static reminderSettingsMenu() {
        return Markup.inlineKeyboard([
            [Markup.button.callback('Нагадування на початку пари', 'at_time_rem')],
            [Markup.button.callback('Нагадування за 30хв до початку пари', 'prior_30m_rem')],
            [Markup.button.callback('Вимкнути всі нагадування', 'get_all_rem_disabled')]
        ]);
    }

    static remove() {
        return Markup.removeKeyboard();
    }

    async viewSchedule(ctx) {
        return await ctx.scene.enter('VIEW_SCHEDULE_SCENE');
    }

    async addClass(ctx) {
        return await ctx.scene.enter('CREATE_CLASS_SCENE');
    }

    async removeClass(ctx) {
        return await ctx.scene.enter('REMOVE_CLASS_SCENE');
    }

    async getGroupStudents(ctx) {
        ctx.answerCbQuery();
        const telegramId = ctx.from.id;
        try {
            const user = await ctx.db.userRepo.getUserById(telegramId);
            const groupId = user.group_id;
            const students = await ctx.db.userRepo.getUsersByGroupId(groupId);

            if (!students || students.length === 0) {
                return await ctx.reply("У вашій групі ще немає зареєстрованих студентів.");
            }

            const list = students
                .map((student, index) => {
                return `${index + 1}. @${student.username}`;
            }).join('\n');

            await ctx.reply(`<b>Список студентів групи:</b>\n\n${list}`, { 
                parse_mode: 'HTML' 
            });
        } catch (error) {
            console.error('Помилка при отриманні списку студентів:', error);
            await ctx.reply("Не вдалося завантажити список студентів.");
        }
    }

}