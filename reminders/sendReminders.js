import { createClassMessage } from "../scenes/keyboardScenes.js";
import cron from 'node-cron';

async function getUsersForReminders(db, timeCrone, isAtExactTime) {
    try {
        if (isAtExactTime) {
            return await db.userRepo.getUsersForRemindersFromDB(timeCrone, 'at_time');
        } else {
            return await db.userRepo.getUsersForRemindersFromDB(timeCrone, 'prior_30m');
        }
    } catch (error) {
        console.error('Error fetching users for reminders:', error);
        return [];
    }
}

async function getClassData(db, timeCrone, userId) {
    try {
        const classData = await db.classRepo.getClassByTimeAndUser(timeCrone, userId);
        return classData?.rows || [];
    } catch (error) {
        console.error('Error fetching class data:', error);
        return [];
    }
}

async function getReminderMessage(db, timeCrone, userId, isAtExactTime) {
    const classData = await getClassData(db, timeCrone, userId);
    let reminderMessage = isAtExactTime ? '❗️Зараз починається пара!\n' : '❗️За 30 хвилин почанається пара\n\n';
    reminderMessage += createClassMessage(classData);

    return reminderMessage;
}


const scheduleConfig = [
    {
        cron: '40 8 * * 1-5', 
        dbTime: '40 8 * * ',
        isAtExactTime: true
    },
    {
        cron: '10 8 * * 1-5', 
        dbTime: '40 8 * * ',
        isAtExactTime: false
    },

    {
        cron: '35 10 * * 1-5', 
        dbTime: '35 10 * * ',
        isAtExactTime: true
    },
    {
        cron: '5 10 * * 1-5', 
        dbTime: '35 10 * * ',
        isAtExactTime: false
    },

    {
        cron: '20 12 * * 1-5', 
        dbTime: '20 12 * * ',
        isAtExactTime: true
    },
    {
        cron: '50 11 * * 1-5', 
        dbTime: '20 12 * * ',
        isAtExactTime: false
    },

    {
        cron: '5 14 * * 1-5', 
        dbTime: '5 14 * * ',
        isAtExactTime: true
    },
    {
        cron: '35 13 * * 1-5', 
        dbTime: '5 14 * * ',
        isAtExactTime: false
    },

    
]


export function sendRemindersToUsers(bot, db) {
    scheduleConfig.forEach(item => {
        // The timezone object MUST be inside the schedule call
        cron.schedule(item.cron, async () => {
            const now = new Date();
            const dayIndex = now.toLocaleDateString('en-GB', { 
                weekday: 'numeric', 
                timeZone: 'Europe/Kyiv' 
            });

            const timeForDB = item.dbTime + dayIndex;

            try {
                const users = await getUsersForReminders(db, timeForDB, item.isAtExactTime);
                
                if (!users || users.length === 0) return;

                for (const user of users) {
                    const userId = user.telegram_id; 

                    const classData = await getClassData(db, timeForDB, userId);
                    if (!classData || classData.length === 0) continue;

                    const message = await getReminderMessage(db, timeForDB, userId, item.isAtExactTime);
                    
                    await bot.telegram.sendMessage(userId, message);
                }
            } catch (error) {
                console.error('Error sending reminders:', error);
            }
        }, {
            scheduled: true,
            timezone: "Europe/Kyiv"
        });
    });
}


