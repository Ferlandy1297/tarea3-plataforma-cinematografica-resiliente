import type { PromotionalAd } from "../entities/ad.entity.js";
import type { Movie } from "../entities/movie.entity.js";
import type { Review } from "../entities/review.entity.js";
import { mapAdDtoToEntity } from "../mappers/ad.mapper.js";
import { mapMovieDtosToEntities } from "../mappers/movie.mapper.js";
import { mapReviewDtosToEntities } from "../mappers/review.mapper.js";
import { fetchPromotionalAds } from "../services/ad.service.js";
import { fetchMovieCatalog } from "../services/movie.service.js";
import { fetchUserReviews } from "../services/review.service.js";

export interface CinemaLoadOptions {
  forceReviewsFailure?: boolean;
  forceAdsFailure?: boolean;
}

export interface CinemaServiceResults {
  catalog: PromiseSettledResult<Movie[]>;
  reviews: PromiseSettledResult<Review[]>;
  ads: PromiseSettledResult<PromotionalAd>;
}

type ServiceName = "catálogo" | "reseñas" | "anuncios";

function getErrorMessage(reason: unknown): string {
  if (reason instanceof Error) {
    return reason.message;
  }

  if (typeof reason === "string" && reason.trim().length > 0) {
    return reason.trim();
  }

  return "Error desconocido";
}

function mapRejectedResult<T>(result: PromiseRejectedResult): PromiseSettledResult<T> {
  return {
    status: "rejected",
    reason: result.reason
  };
}

export async function loadCinemaServices(
  options: CinemaLoadOptions = {}
): Promise<CinemaServiceResults> {
  console.group("Carga concurrente de servicios");
  console.info("Iniciando carga con Promise.allSettled");
  console.time("Tiempo total de servicios");

  const dtoResults = await Promise.allSettled([
    fetchMovieCatalog(),
    fetchUserReviews({ forceFailure: options.forceReviewsFailure === true }),
    fetchPromotionalAds({ forceFailure: options.forceAdsFailure === true })
  ] as const);

  console.timeEnd("Tiempo total de servicios");

  const [catalogDtoResult, reviewsDtoResult, adsDtoResult] = dtoResults;
  const serviceNames: readonly ServiceName[] = ["catálogo", "reseñas", "anuncios"];

  console.table(
    dtoResults.map((result: PromiseSettledResult<unknown>, index: number) => ({
      servicio: serviceNames[index] ?? "servicio desconocido",
      estado: result.status,
      detalle:
        result.status === "fulfilled"
          ? "Respuesta recibida"
          : getErrorMessage(result.reason)
    }))
  );

  const catalogResult: PromiseSettledResult<Movie[]> =
    catalogDtoResult.status === "fulfilled"
      ? { status: "fulfilled", value: mapMovieDtosToEntities(catalogDtoResult.value) }
      : mapRejectedResult<Movie[]>(catalogDtoResult);

  const reviewsResult: PromiseSettledResult<Review[]> =
    reviewsDtoResult.status === "fulfilled"
      ? { status: "fulfilled", value: mapReviewDtosToEntities(reviewsDtoResult.value) }
      : mapRejectedResult<Review[]>(reviewsDtoResult);

  const adsResult: PromiseSettledResult<PromotionalAd> =
    adsDtoResult.status === "fulfilled"
      ? { status: "fulfilled", value: mapAdDtoToEntity(adsDtoResult.value) }
      : mapRejectedResult<PromotionalAd>(adsDtoResult);

  if (reviewsResult.status === "rejected") {
    console.error(reviewsResult.reason);
  }

  if (adsResult.status === "rejected") {
    console.error(adsResult.reason);
  }

  if (catalogResult.status === "rejected") {
    console.error(catalogResult.reason);
  }

  console.groupEnd();

  return {
    catalog: catalogResult,
    reviews: reviewsResult,
    ads: adsResult
  };
}
