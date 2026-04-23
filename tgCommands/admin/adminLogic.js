export class AdminLogic {

     async createAdminAndSchedule(ctx, user) {
        const username = ctx.from.username || ctx.from.first_name || 'Користувач';
        const telegramId = ctx.from.id;

        try {
            if (!user) {
                await ctx.db.userRepo.addUserToDB(username, telegramId, 'admin');
                await ctx.reply(`${username}, ви успішно зареєстровані як староста групи!`);
            } else if (user.role !== 'admin') {
                await ctx.db.userRepo.updateUserRole(telegramId, 'admin');
                await ctx.reply(`${username}, тепер ви маєте роль старости.`);
            }
            return await ctx.scene.enter('CREATE_SCHEDULE_SCENE');
        } catch (error) {
            console.error('Помилка в createAdminAndSchedule:', error);
            await ctx.reply('Вибачте, виникла помилка при реєстрації. Спробуйте пізніше.');
         }
    }

}