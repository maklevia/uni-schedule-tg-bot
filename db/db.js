import { Pool } from 'pg';
import { UserRepo } from './tablesRepos/usersRepo.js';
import { GroupRepo } from './tablesRepos/groupsRepo.js';
import dotenv from 'dotenv'; // Імпортуємо dotenv
import { ClassesRepo } from './tablesRepos/classesRepo.js';
import { RemindersRepo } from './tablesRepos/remindersRepo.js';

dotenv.config();

export class DataBase {
    constructor () {
        this.pool = new Pool({
            user: process.env.DB_USER,
            host: process.env.DB_HOST,
            database: process.env.DB_NAME,
            password: process.env.DB_PASSWORD,
            port: process.env.DB_PORT,
        });

        this.userRepo = new UserRepo(this.pool);
        this.groupRepo = new GroupRepo(this.pool);
        this.classRepo = new ClassesRepo(this.pool);
        this.remRepo = new RemindersRepo(this.pool);
    }

}