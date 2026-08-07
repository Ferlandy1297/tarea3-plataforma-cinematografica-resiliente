import { sanitizeNumber, sanitizePositiveId, sanitizeText } from "./sanitize.js";
export function mapMovieDtoToEntity(payload, fallbackId = 1) {
    const dto = payload ?? {};
    return {
        id: sanitizePositiveId(dto.id, fallbackId),
        title: sanitizeText(dto.title, "Pelicula sin titulo"),
        genre: sanitizeText(dto.genre, "Sin genero"),
        year: Math.trunc(sanitizeNumber(dto.year, new Date().getFullYear())),
        duration: sanitizeText(dto.duration, "Duracion no disponible"),
        director: sanitizeText(dto.director, "Direccion no disponible"),
        description: sanitizeText(dto.description, "Descripcion no disponible")
    };
}
export function mapMovieDtosToEntities(payloads) {
    return payloads.map((payload, index) => mapMovieDtoToEntity(payload, index + 1));
}
//# sourceMappingURL=movie.mapper.js.map