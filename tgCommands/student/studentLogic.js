export class StudentLogic {
    async addStudentToSchedule(ctx, user) {
        const telegramId = ctx.from.id;
        const invitationCode = ctx.payload;
        const username = ctx.from.username || ctx.from.first_name || 'Користувач';

        try {
            if (!user) {
                await ctx.db.userRepo.addUserToDB(username, telegramId, 'student');
                await ctx.reply(`${username}, ви успішно зареєстровані як студент!`);
            } else if (user.role !== 'student') {
                await ctx.db.userRepo.updateUserRole(telegramId, 'student');
                await ctx.reply(`${username}, тепер ви маєте роль студента.`);
            }
            await ctx.db.groupRepo.addStudentToSchedule(telegramId, invitationCode);
            await ctx.reply(`Ви успішно приєдналися до групи!`);
         } catch (error) {
            console.error('Помилка в addStudentToSchedule:', error);
            await ctx.reply('Вибачте, виникла помилка при приєднанні до групи. Спробуйте пізніше.');
        }
    }
}