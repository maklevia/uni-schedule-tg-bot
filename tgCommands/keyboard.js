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
            Markup.button.callback('🔗Отримати посилання на групу', 'get_group_link')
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
            [Markup.button.callback('Оберіть пару для налаштування', 'set_reminders')],
            [Markup.button.callback('🚫Вимкнути всі нагадування', 'get_all_rem_disabled')]
        ]).resize();
    }

    static remove() {
        return Markup.removeKeyboard();
    }
}