export class ClassesRepo {
    constructor (pool) {
        this.pool = pool;
    }

    async createClassInDB (className, groupId, type, timeSlot, teacher, link, cabinet) {
        const queryText = `
        INSERT INTO classes (name, group_id, type, time_crone, teacher, link, cabinet)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *;
        `
        try {
            const result = await this.pool.query(queryText, [className, groupId, type, timeSlot, teacher, link, cabinet]);
            return result.rows[0];
        }
        catch (err) {
            console.error('DB error creating new class:', err.stack);
            throw err;
        }
    }

    async deleteClassFromDB (timeCrone, groupId) {
        const queryText = `
        DELETE FROM classes
        WHERE time_crone = $1 AND group_id = $2;
        `
        try {
            await this.pool.query(queryText, [timeCrone, groupId]);
        }
        catch (err) {
            console.error('DB error deleting class:', err.stack);
            throw err;
        }
    }

    async getClassesByDayOfWeek(dayOfWeek, groupId) {
        const queryText = `
        SELECT * FROM classes
        WHERE group_id = $1 
        AND time_crone ~ (' ' || $2 || '$')
        ORDER BY 
                split_part(time_crone, ' ', 2)::int ASC,
                split_part(time_crone, ' ', 1)::int ASC;
        `;

        try {
            const classesResult = await this.pool.query(queryText, [groupId, dayOfWeek]);
            return classesResult.rows;
        }
        catch (err) {
            console.error('DB error fetching classes:', err.stack);
            throw err;
        }
    }
    async getClassByTimeAndGroup(timeCrone, groupId) {
        const queryText = `
        SELECT * FROM CLASSES
        WHERE time_crone = $1 AND group_id = $2;
        `

        try {
            const classByTime = await this.pool.query(queryText, [timeCrone, groupId]);
            return classByTime.rows[0];
        } catch(error) {
            console.log('Console fetching class by time from DB: ', error);
        }
    }

    async getClassByTimeAndUser(timeCrone, userId) {
        const queryText = `
        SELECT * FROM classes
        JOIN users ON classes.group_id = users.group_id
        WHERE classes.time_crone = $1 AND
        users.telegram_id = $2;
        `

        try {
            const resultClasses = await this.pool.query(queryText, [timeCrone, userId]);
            return resultClasses.rows || [];
        } catch(error) {
            console.log('Error fetching classes by time and user from DB: ', error);
            return [];
        }
    }

}