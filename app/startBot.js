export async function startBot({ bot }) {
    await bot.launch();
}

export function setupShutdownSignals(bot) {
    process.once('SIGINT', () => bot.stop('SIGINT'));
    process.once('SIGTERM', () => bot.stop('SIGTERM'));
}
