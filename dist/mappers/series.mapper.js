import { sanitizeNumber, sanitizeText } from "./sanitize.js";
function sanitizeCatalogId(value, fallback) {
    if (typeof value === "string") {
        const trimmedValue = value.trim();
        return trimmedValue.length > 0 ? trimmedValue : fallback;
    }
    if (typeof value === "number" && Number.isFinite(value)) {
        return Math.trunc(value);
    }
    return fallback;
}
function sanitizePositiveInteger(value, fallback) {
    const numericValue = Math.trunc(sanitizeNumber(value, fallback));
    return numericValue > 0 ? numericValue : fallback;
}
function sanitizeSeriesStatus(value) {
    return value === "completed" || value === "cancelled" || value === "ongoing"
        ? value
        : "ongoing";
}
export function mapSeriesDtoToEntity(payload, fallbackId = "series-1") {
    const dto = payload ?? {};
    return {
        id: sanitizeCatalogId(dto.id, fallbackId),
        title: sanitizeText(dto.title, "Serie sin titulo"),
        genre: sanitizeText(dto.genre, "Sin genero"),
        year: Math.trunc(sanitizeNumber(dto.year, new Date().getFullYear())),
        seasons: sanitizePositiveInteger(dto.seasons, 1),
        episodes: sanitizePositiveInteger(dto.episodes, 1),
        status: sanitizeSeriesStatus(dto.status),
        description: sanitizeText(dto.description, "Descripcion no disponible")
    };
}
export function mapSeriesDtosToEntities(payloads) {
    return payloads.map((payload, index) => mapSeriesDtoToEntity(payload, `series-${index + 1}`));
}
//# sourceMappingURL=series.mapper.js.map