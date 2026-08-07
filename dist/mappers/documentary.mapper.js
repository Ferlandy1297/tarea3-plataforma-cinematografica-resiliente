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
export function mapDocumentaryDtoToEntity(payload, fallbackId = "documentary-1") {
    const dto = payload ?? {};
    return {
        id: sanitizeCatalogId(dto.id, fallbackId),
        title: sanitizeText(dto.title, "Documental sin titulo"),
        genre: sanitizeText(dto.genre, "Documental"),
        year: Math.trunc(sanitizeNumber(dto.year, new Date().getFullYear())),
        duration: sanitizeText(dto.duration, "Duracion no disponible"),
        subject: sanitizeText(dto.subject, "Tema no disponible"),
        narrator: sanitizeText(dto.narrator, "Narrador no disponible"),
        description: sanitizeText(dto.description, "Descripcion no disponible")
    };
}
export function mapDocumentaryDtosToEntities(payloads) {
    return payloads.map((payload, index) => mapDocumentaryDtoToEntity(payload, `documentary-${index + 1}`));
}
//# sourceMappingURL=documentary.mapper.js.map