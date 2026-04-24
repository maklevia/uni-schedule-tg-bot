import { customAlphabet, nanoid } from "nanoid";

export class GroupRepo {
    constructor (pool) {
        this.pool = pool;
        //this.usersRepo = usersRepo;
    }

    generateUniqueGroupId() {
        const nanoid = customAlphabet('abcdefghijklmnopqrstuvwxyz0123456789', 10);
        return nanoid();
    }

    async getGroupName (invitationCode, group_id) {
        const queryText = `
        SELECT name
        FROM groups
        WHERE invitation_code = $1 OR id = $2;
        `
       try {
         const result = await this.pool.query(queryText, [invitationCode, group_id]);
         return result.rows[0]?.name;
        
       }
       catch(err) {
        console.error('DB error fetching group name:', err.stack);
        return null;
       }
    }

    async createScheduleInDb (scheduleName, adminId) {
        const invitationCode = this.generateUniqueGroupId();

        const queryText = `
        INSERT INTO groups (name, invitation_code)
        VALUES ($1, $2)
        RETURNING id;
        `

        try {
            const {rows} = await this.pool.query(queryText, [scheduleName, invitationCode]);
            const groupId = rows[0].id;
            await this.relateAdminToSchedule(adminId, groupId)
        }
        catch (err) {
            console.error('DB error creating new schedule:', err.stack);
            throw err;
        }
    }

    async deleteScheduleInDB (groupId) {
        const queryText = `
        WITH deleted_group AS (
        DELETE FROM groups 
        WHERE id = $1 
        RETURNING id
        )
        UPDATE users 
        SET group_id = NULL, role = NULL 
        WHERE group_id = $1;
        `;

        try {
            await this.pool.query(queryText, [groupId]);
        }
        catch (err) {
            console.error('DB error deleting group:', err.stack);
            throw err;
        }

    }

    async relateAdminToSchedule (telegramId, group_id) {
        const queryText = `
        UPDATE users 
        SET group_id = $2
        WHERE telegram_id = $1
        RETURNING *;
        `
        try {
            await this.pool.query(queryText, [telegramId, group_id]);
        }
        catch (err) {
            console.error('DB error relating admin to schedule:', err.stack);
            throw err;
        }
    }

     async addStudentToSchedule(telegramId, invitationCode) {
        const queryText = `
        UPDATE users
        SET group_id = (
            SELECT id FROM groups WHERE invitation_code = $2
       )
        WHERE telegram_id = $1;
        `
        try {
            await this.pool.query(queryText, [telegramId, invitationCode]);
        }
        catch (err) {
            console.error('DB error adding student to schedule:', err.stack);
            throw err;
        }
    }

    async getGroupByInviteCode(inviteCode) {
    const queryText = `
        SELECT * FROM groups 
        WHERE invitation_code = $1;
    `;
        try {
            const result = await this.pool.query(queryText, [inviteCode]);
           return result.rows.length > 0 ? result.rows[0] : null;
        } catch (error) {
           console.error('Помилка пошуку групи за кодом:', error.stack);
           return null;
        }
    }

    async getGroupInfo(telegramId) {
        const queryText = `
        SELECT * FROM groups
        JOIN users ON groups.id = users.group_id
        WHERE users.telegram_id = $1
        `

        try {
            const result = await this.pool.query(queryText, [telegramId]);
            return result.rows[0];
        } catch (error) {
            console.log('Error getting group info from DB: ', error);
        }

    }
}
