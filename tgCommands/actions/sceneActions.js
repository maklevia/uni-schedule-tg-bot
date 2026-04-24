export async function enterViewScheduleScene(ctx) {
    return ctx.scene.enter('VIEW_SCHEDULE_SCENE');
}

export async function enterCreateClassScene(ctx) {
    return ctx.scene.enter('CREATE_CLASS_SCENE');
}

export async function enterRemoveClassScene(ctx) {
    return ctx.scene.enter('REMOVE_CLASS_SCENE');
}

export async function enterSetRemindersScene(ctx) {
    return ctx.scene.enter('SETTING_REMINDERS');
}
