import type { DocumentaryApiPayload } from "../dtos/documentary.dto.js";
import type { Documentary } from "../entities/documentary.entity.js";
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

export function mapDocumentaryDtoToEntity(
  payload: DocumentaryApiPayload | null | undefined,
  fallbackId: string | number = "documentary-1"
): Documentary {
  const dto: DocumentaryApiPayload = payload ?? {};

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

export function mapDocumentaryDtosToEntities(
  payloads: readonly (DocumentaryApiPayload | null | undefined)[]
): Documentary[] {
  return payloads.map((payload: DocumentaryApiPayload | null | undefined, index: number) =>
    mapDocumentaryDtoToEntity(payload, `documentary-${index + 1}`)
  );
}
