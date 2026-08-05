import type { AdDto } from "../dtos/ad.dto.js";
import { delay, shouldFail } from "../utils/async.js";

export interface FailureOptions {
  forceFailure?: boolean;
}

const promotionalAd: AdDto = {
  title: "Miércoles de estreno",
  description: "20% de descuento en funciones seleccionadas.",
  code: "CINE20"
};

export async function fetchPromotionalAds(options: FailureOptions = {}): Promise<AdDto> {
  await delay(800);

  if (options.forceFailure === true || shouldFail(0.15)) {
    throw new Error("Anuncios: fallo simulado de infraestructura HTTP 503");
  }

  return { ...promotionalAd };
}
