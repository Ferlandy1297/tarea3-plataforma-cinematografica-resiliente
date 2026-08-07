import type { SeriesApiPayload } from "../dtos/series.dto.js";
import type { Series, SeriesStatus } from "../entities/series.entity.js";
import { sanitizeNumber, sanitizeText } from "./sanitize.js";

function sanitizeCatalogId(value: unknown, fallback: string | number): string | number {
  if (typeof value === "string") {
    const trimmedValue = value.trim();
    return trimmedValue.length > 0 ? trimmedValue : fallback;
  }

  if (typeof value === "number" && Number.isFinite(value)) {
    return Math.trunc(value);
  }

  return fallback;
}

function sanitizePositiveInteger(value: unknown, fallback: number): number {
  const numericValue = Math.trunc(sanitizeNumber(value, fallback));
  return numericValue > 0 ? numericValue : fallback;
}

function sanitizeSeriesStatus(value: unknown): SeriesStatus {
  return value === "completed" || value === "cancelled" || value === "ongoing"
    ? value
    : "ongoing";
}

export function mapSeriesDtoToEntity(
  payload: SeriesApiPayload | null | undefined,
  fallbackId: string | number = "series-1"
): Series {
  const dto: SeriesApiPayload = payload ?? {};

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

export function mapSeriesDtosToEntities(
  payloads: readonly (SeriesApiPayload | null | undefined)[]
): Series[] {
  return payloads.map((payload: SeriesApiPayload | null | undefined, index: number) =>
    mapSeriesDtoToEntity(payload, `series-${index + 1}`)
  );
}
