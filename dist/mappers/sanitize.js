export function sanitizeText(value, fallback) {
    if (typeof value !== "string") {
        return fallback;
    }
    const trimmedValue = value.trim();
    return trimmedValue.length > 0 ? trimmedValue : fallback;
}
export function sanitizeNumber(value, fallback) {
    const numericValue = typeof value === "number" ? value : Number(value);
    return Number.isFinite(numericValue) ? numericValue : fallback;
}
export function sanitizePositiveId(value, fallback) {
    const numericValue = Math.trunc(sanitizeNumber(value, fallback));
    return numericValue > 0 ? numericValue : fallback;
}
export function clampNumber(value, min, max, fallback) {
    const numericValue = sanitizeNumber(value, fallback);
    if (numericValue < min) {
        return min;
    }
    if (numericValue > max) {
        return max;
    }
    return numericValue;
}
//# sourceMappingURL=sanitize.js.map