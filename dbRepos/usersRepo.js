export class UserRepo {
    constructor (pool) {
        this.pool = pool;
    }

    async isUserInDB (telegramId) {
        const queryText = `
        SELECT EXISTS (SELECT * 
        FROM users
        WHERE telegram_id = $1
        ) AS isRegistered;
        `
        try {
            const {rows} = await this.pool.query(queryText, [telegramId]);
            const result = rows[0].isregistered;
            return result;
        }
        catch (err) {
            console.error('DB error checking user registration:', err.stack);
            return false;
        }
    }

    async getUserRole (telegramId) {
        const queryText = `
        SELECT role
        FROM users
        WHERE telegram_id = $1;
        `
        try {
            const {rows} = await this.pool.query(queryText, [telegramId]);
            if (rows.length === 0) {
                return null; // User not found
            }
            return rows[0].role;
        }
        catch (err) {
            console.error('DB error fetching user role:', err.stack);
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

}
