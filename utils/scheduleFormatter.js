export function convertClassType(type) {
    switch (type) {
        case 'lecture':
            return 'Лекція';
        case 'practice':
            return 'Практика';
        case 'lab':
            return 'Лабораторна';
        case 'seminar':
            return 'Семінар';
        default:
            return type;
    }
}

export function getReadableTime(cronExpr) {
    const [timePart] = cronExpr.split('* *');
    const [, hour] = timePart.split(' ');

    switch (hour) {
        case '08':
            return '8:40 - 10:15';
        case '10':
            return '10:35 - 12:10';
        case '12':
            return '12:20 - 13:55';
        case '14':
            return '14:05 - 15:40';
        default:
            return timePart.trim();
    }
}

export function createClassMessage(classRow) {
    const readableTime = getReadableTime(classRow.time_crone);

    let message = `<b> ${classRow.name} (${readableTime})</b>\n`;

    if (classRow.type) {
        const readableType = convertClassType(classRow.type);
        message += `<i>${readableType}</i>\n`;
    }

    message += `${classRow.teacher}\n`;

    if (classRow.link && classRow.link !== '-') {
        message += `🔗<a href="${classRow.link}">Посилання на пару</a>\n`;
    }

    if (classRow.cabinet && classRow.cabinet !== '-') {
        message += `📍 Кабінет: ${classRow.cabinet}\n`;
    }

    message += '\n';
    return message;
}

export function formatSchedule(classes) {
    if (classes.length === 0) {
        return 'Пар немає! 🎉';
    }

    let message = '<b>Розклад на обраний день:</b>\n\n';

    classes.forEach((classRow, index) => {
        const lessonNumber = index + 1;
        message += `<b>${lessonNumber}. </b> `;
        message += createClassMessage(classRow);
    });

    return message;
}
