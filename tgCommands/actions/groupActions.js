import { Keyboards } from "../keyboard.js";


export async function viewGroupStudents(ctx) {
    await ctx.answerCbQuery();
    const telegramId = ctx.from.id;

    try {
        const user = await ctx.db.userRepo.getUserById(telegramId);
        const groupId = user.group_id;
        const students = await ctx.db.userRepo.getUsersByGroupId(groupId);

        await ctx.deleteMessage().catch(() => {});

        if (!students || students.length === 0) {
            await ctx.reply('У вашій групі ще немає зареєстрованих студентів.', Keyboards.adminMenu());
            return;
        }

        const list = students.map((student, index) => `${index + 1}. @${student.username}`).join('\n');
        await ctx.reply(`<b>Список студентів групи:</b>\n\n${list}`, { parse_mode: 'HTML', ...Keyboards.adminMenu() });
    } catch (error) {
        console.error('Помилка при отриманні списку студентів:', error);
        await ctx.reply('Не вдалося завантажити список студентів.', Keyboards.adminMenu());
    }
}

export async function getGroupLink(ctx) {
    try {
        const telegramId = ctx.from.id;
        const groupData = await ctx.db.groupRepo.getGroupInfo(telegramId);
        const groupName = groupData.name;
        const groupInvitationCode = groupData.invitation_code;
        const groupLink = `https://t.me/uni_schedule_super_pooper_bot?start=${groupInvitationCode}`

        const message = `Натисніть, щоб скопіювати посилання на групу: \n\n<code>${groupLink}</code>`;

        await ctx.deleteMessage().catch(() => {});
        await ctx.reply(message, { parse_mode: 'HTML', ...Keyboards.adminMenu() });
    } catch (error) {
        console.log('Error sending group link: ', error);
        ctx.reply('Сталась помилка при отриманні посилання на групу. Будь ласка, спробуйте пізніше.', Keyboards.adminMenu());
    }

    
}