import type { MovieDto } from "../dtos/movie.dto.js";
import type { Movie } from "../entities/movie.entity.js";
import { sanitizeNumber, sanitizePositiveId, sanitizeText } from "./sanitize.js";

export function mapMovieDtoToEntity(dto: MovieDto): Movie {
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

export function mapMovieDtosToEntities(dtos: readonly MovieDto[]): Movie[] {
  return dtos.map((dto: MovieDto) => mapMovieDtoToEntity(dto));
}
