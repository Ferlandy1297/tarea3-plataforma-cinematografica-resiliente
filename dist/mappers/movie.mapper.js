import { sanitizeNumber, sanitizePositiveId, sanitizeText } from "./sanitize.js";
export function mapMovieDtoToEntity(dto) {
    return {
        id: sanitizePositiveId(dto.id, 1),
        title: sanitizeText(dto.title, "Pelicula sin titulo"),
        genre: sanitizeText(dto.genre, "Sin genero"),
        year: Math.trunc(sanitizeNumber(dto.year, new Date().getFullYear())),
        duration: sanitizeText(dto.duration, "Duracion no disponible"),
        director: sanitizeText(dto.director, "Direccion no disponible"),
        description: sanitizeText(dto.description, "Descripcion no disponible")
    };
}
export function mapMovieDtosToEntities(dtos) {
    return dtos.map((dto) => mapMovieDtoToEntity(dto));
}
//# sourceMappingURL=movie.mapper.js.map