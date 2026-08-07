import type { MovieApiPayload } from "../dtos/movie.dto.js";
import type { Movie } from "../entities/movie.entity.js";
import { sanitizeNumber, sanitizePositiveId, sanitizeText } from "./sanitize.js";

export function mapMovieDtoToEntity(
  payload: MovieApiPayload | null | undefined,
  fallbackId = 1
): Movie {
  const dto: MovieApiPayload = payload ?? {};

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

export function mapMovieDtosToEntities(
  payloads: readonly (MovieApiPayload | null | undefined)[]
): Movie[] {
  return payloads.map((payload: MovieApiPayload | null | undefined, index: number) =>
    mapMovieDtoToEntity(payload, index + 1)
  );
}
