export class ClassesRepo {
    constructor (pool) {
        this.pool = pool;
    }

    async createClassInDB (className, groupId, type, timeSlot, teacher, link, cabinet) {
        const queryText = `
        INSERT INTO classes (name, group_id, type, time_slot, teacher, link, cabinet)
        VALUES ($1, $2, $3, $4, $5, $6, $7);
        `
        try {
            await this.pool.query(queryText, [className, groupId, type, timeSlot, teacher, link, cabinet]);
        }
        catch (err) {
            console.error('DB error creating new class:', err.stack);
            throw err;
        }
    }

    async deleteClassFromDB (className, classType, classId) {
        const queryText = `
        DELETE FROM classes
        WHERE name = $1 AND type = $2 AND id = $3;
        `
        try {
            await this.pool.query(queryText, [className, classType, classId]);
        }
        catch (err) {
            console.error('DB error deleting class:', err.stack);
            throw err;
        }
    }

}