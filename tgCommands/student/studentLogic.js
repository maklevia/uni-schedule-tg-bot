import { Keyboards } from "../keyboard.js";

export class StudentLogic {
    async addStudentToSchedule(ctx, user) {
        const telegramId = ctx.from.id;
        const invitationCode = ctx.payload;
        const username = ctx.from.username || ctx.from.first_name || 'Користувач';

        try {
            const group = await ctx.db.groupRepo.getGroupByInviteCode(invitationCode);
            if (!group) {
                await ctx.reply('Групи за таким посиланням не існує!');
                return;
            }
        } catch (error) {
            console.log('Error hadling invitation link validation: ', error);
            return;
        }

        try {
            
            if (!user) {
                await ctx.db.userRepo.addUserToDB(username, telegramId, 'student');
                await ctx.reply(`${username}, ви успішно зареєстровані як студент!`);
            } else if (user.role !== 'student') {
                await ctx.db.userRepo.updateUserRole(telegramId, 'student');
                await ctx.reply(`${username}, тепер ви маєте роль студента.`);
            }
            await ctx.db.groupRepo.addStudentToSchedule(telegramId, invitationCode);
            await ctx.reply(`Ви успішно приєдналися до групи!`, Keyboards.studentMenu());
         } catch (error) {
            console.error('Помилка в addStudentToSchedule:', error);
            await ctx.reply('Вибачте, виникла помилка при приєднанні до групи. Спробуйте пізніше.');
        }
    }
}