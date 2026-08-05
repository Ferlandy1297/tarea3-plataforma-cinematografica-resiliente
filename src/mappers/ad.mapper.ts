import type { AdDto } from "../dtos/ad.dto.js";
import type { PromotionalAd } from "../entities/ad.entity.js";
import { sanitizeText } from "./sanitize.js";

export function mapAdDtoToEntity(dto: AdDto): PromotionalAd {
  return {
    title: sanitizeText(dto.title, "Promocion no disponible"),
    description: sanitizeText(dto.description, "No hay descripcion de promocion."),
    code: sanitizeText(dto.code, "SIN-CODIGO")
  };
}
