import { Pool } from 'pg';
import { UserRepo } from './usersRepo.js';
import { GroupRepo } from './groupsRepo.js';

export class DataBase {
    constructor () {
        this.pool = new Pool({
            user: process.env.DB_USER || 'myuser',
            host: 'localhost',
            database: 'bot_db',
            password: 'mypassword',
            port: 5432,
        });

        this.userRepo = new UserRepo(this.pool);
        this.groupRepo = new GroupRepo(this.pool);
    }

}