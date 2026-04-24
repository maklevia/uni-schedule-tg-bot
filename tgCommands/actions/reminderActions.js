import { keyboard } from "telegraf/markup";
import { Keyboards } from "../keyboard.js";
export async function disableAllNotifications (ctx) {
    ctx.answerCbQuery();
   try {
       await ctx.db.remRepo.disableRemindersInDb(ctx.from.id);

       const user = await ctx.db.userRepo.getUserById(ctx.from.id);
       const userRole = user.role;
       const keyboard = user.role === 'admin' ? Keyboards.adminMenu() : Keyboards.studentMenu();

       ctx.deleteMessage(); 
       ctx.reply('Нагадування на всі пари вимкнено!', keyboard);
   } catch(error) {
       console.log('Error disabling notifications: ', error);
       ctx.deleteMessage().catch(() => {}); 
       ctx.reply('Виникла поmилка при вимкненні нагадувань. Спробуйте ще раз пізніше.', keyboard)
   }
}
