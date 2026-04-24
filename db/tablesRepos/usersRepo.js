export class UserRepo {
    constructor (pool) {
        this.pool = pool;
    }


    async getUserById (telegramId) {
        const queryText = `
        SELECT *
        FROM users
        WHERE telegram_id = $1;
        `
        try {
            const {rows} = await this.pool.query(queryText, [telegramId]);
            if (rows.length === 0) {
                return null; // User not found
            }
            return rows[0];
        }
        catch (err) {
            console.error('DB error fetching user:', err.stack);
            return null;
        }
    }


    async addUserToDB (username, telegramId, role) {
        const queryText = `
        INSERT INTO users (username, telegram_ID, role)
        VALUES ($1, $2, $3);
        `
        try {
            await this.pool.query(queryText, [username, telegramId, role]);
        }
        catch (err) {
            console.error('DB error adding user:', err.stack);
            throw err;
        }
    }

    async removeUserFromDB (telegramId) {
        const queryText = `
        DELETE FROM users 
        WHERE telegram_id = $1
        RETURNING *;
        `;

        try {
            await this.pool.query(queryText, [telegramId]);
        }
        catch (err) {
            console.log("DB error deleting user:", err.stack);
            throw err;
        }
    }

    async updateUserRole (telegramId, newRole) {
        const queryText = `
        UPDATE users 
        SET role = $2
        WHERE telegram_id = $1
        RETURNING *;
        `;

        try {
            await this.pool.query(queryText, [telegramId, newRole]);
        }
        catch (err) {
            console.log("DB error updating user role:", err.stack);
            throw err;
        }
    }

    async removeUserFromGroup (telegramId) {
        const queryText = `
        UPDATE users 
        SET group_id = NULL
        WHERE telegram_id = $1
        RETURNING *;
        `;

        try {
            await this.pool.query(queryText, [telegramId]);
        }
        catch (err) {
            console.log("DB error removing user from group:", err.stack);
            throw err;
        }
    }

    async getUsersByGroupId(groupId) {
        const queryText = `
        SELECT username FROM USERS
        WHERE group_id = $1;
        `

        try{
            const result = await this.pool.query(queryText, [groupId]);
            return result.rows || [];
        } catch (error) {
            console.log('Error fetching users by group ID', error.stack);
        }
    }

    async getUsersForRemindersFromDB (timeCrone, timeToSend) {
        const queryText = `
        SELECT users.telegram_id
        FROM users
        JOIN reminder_settings ON users.id = reminder_settings.user_id
        JOIN classes ON reminder_settings.class_id = classes.id
        WHERE classes.time_crone = $1
        AND COALESCE((reminder_settings.notifications ->> $2)::boolean, false) = TRUE;
        `

        try {
            const resultUsers = await this.pool.query(queryText, [timeCrone, timeToSend]);
            return resultUsers.rows;
        } catch (error) {
            console.log('Error fetching users for sending reminders from DB: ', error);
            return [];
        }
    }
}
