import { Telegraf } from 'telegraf';

export class Handler {
    constructor(bot) {
        this.bot = bot;
    }

    setupHandlers() {
        this.bot.start(async (ctx) => {await this.onStartCommand(ctx)});

    }

    async onStartCommand(ctx) {
        const username = ctx.from.username;
        const telegramId = ctx.from.id;

        const isRegistered = await ctx.db.userRepo.isUserInDB(telegramId);
        const userRole = await ctx.db.userRepo.getUserRole(telegramId);

        if (isRegistered) {
            if (userRole === 'admin') {
                await ctx.reply(`${username}, ти вже маєш розклад. Щоб створити новий, видали старий за допомогою /delete_schedule і спробуй знову.`);
            } else if(userRole === 'student') {
                await ctx.reply(`${username}, ти вже приєднаний до розкладу. Щоб створити власний, спочатку вийди з поточного за допомогою /leave_schedule, і спробуй знову.`);
            }
        } else if (!ctx.payload) {
            await this.createAdminAndSchedule(ctx);
        } else {
            await this.addStudentToSchedule(ctx);
        }
        
    }

    async createAdminAndSchedule(ctx) {
        const username = ctx.from.username;
        const telegramId = ctx.from.id;

        await ctx.db.userRepo.addUserToDB(username, telegramId, 'admin');

        await ctx.reply(`${username}, тепер ти маєш роль старости.`);
        await ctx.scene.enter('CREATE_SCHEDULE_SCENE');
    }

    async addStudentToSchedule(ctx) {
        const telegramId = ctx.from.id;
        const invitationCode = ctx.payload;
        const username = ctx.from.username;

        await ctx.db.userRepo.addUserToDB(username, telegramId, 'student');

        await ctx.db.groupRepo.addStudentToSchedule(telegramId, invitationCode);
        const scheduleName = await ctx.db.groupRepo.getGroupName(invitationCode);
        await ctx.reply(`Ти успішно приєднався до розкладу ${scheduleName}!`)
    }
}