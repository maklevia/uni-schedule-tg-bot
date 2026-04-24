export class RemindersRepo {
    constructor(pool) {
        this.pool = pool
    }

    async createRemindersForClassesInDb(userId, groupId) {
        const queryText = `
        INSERT INTO reminder_settings (user_id, class_id) 
        SELECT users.id, classes.id
        FROM classes
        CROSS JOIN users 
        WHERE users.telegram_id = $1 
        AND classes.group_id = $2
        ON CONFLICT (user_id, class_id) DO NOTHING;
        `

        try {
            await this.pool.query(queryText, [userId, groupId]);
            return;
        } catch(error) {
            console.log('Error creating new reminder: ', error);
        }
    }

    async createRemindersForUsersInDb (classId) {
        const queryText = `
        INSERT INTO reminder_settings (user_id, class_id)
        SELECT users.id, $1
        FROM users
        JOIN classes ON users.group_id = classes.group_id
        WHERE classes.id = $1
        ON CONFLICT (user_id, class_id) DO NOTHING;
        `

        try {
            await this.pool.query(queryText, [classId]);
        } catch(error) {
            console.log('Error creating new reminder: ', error);
        }
    }

    async disableRemindersInDb(userId) {
        const queryText = `
        UPDATE reminder_settings
        SET notifications = '{"at_time": false, "prior_30m": false}'::jsonb
        FROM users
        WHERE user_id = users.id AND users.telegram_id = $1;
        `

        try {
            await this.pool.query(queryText, [userId]);
            return;
        } catch(error) {
            console.log('Error disabeling reminders for user', error)
        }
    }

    async updateReminder (userId, classTime, reminderValue) {
        const queryText = `
        UPDATE reminder_settings
        SET notifications = notifications || $3::jsonb
        WHERE reminder_settings.user_id = $1 AND
        reminder_settings.class_id = (SELECT classes.id 
        FROM classes
        JOIN users ON classes.group_id = users.group_id
        WHERE users.id = $1 AND time_crone = $2
        LIMIT 1);
        `
        try {
           await this.pool.query(queryText, [userId, classTime, reminderValue]);
           return;
        } catch(error) {
            console.log('Error updating user`s reminder settings: ', error);
        }
    }

    async removeRemindersByUser(userId) {
        const queryText = `
        DELETE FROM reminder_settings 
        USING users
        WHERE reminder_settings.user_id = users.id
        AND users.telegram_id = $1;
        `

        try {
            await this.pool.query(queryText, [userId]);
            return;
        } catch(error) {
            console.log('Error deleting reminder: ', error);
        }
    }

    async getRemindersForUserAndClass(userId, classId) {
        const queryText = `
        SELECT * FROM reminder_settings
        WHERE user_id = $1 AND class_id = $2;
        `
        try {
            const result = await this.pool.query(queryText, [userId, classId]);
            return result.rows[0];
        } catch(error) {
            console.log("Error fetching reminders: ", error);
        }
    }
}