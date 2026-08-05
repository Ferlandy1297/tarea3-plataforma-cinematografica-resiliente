export function delay(ms) {
    return new Promise((resolve) => {
        window.setTimeout(resolve, ms);
    });
}
export function randomDelay(min = 700, max = 1000) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}
export function shouldFail(probability) {
    return Math.random() < probability;
}
//# sourceMappingURL=async.js.map