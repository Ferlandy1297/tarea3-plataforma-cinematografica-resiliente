import { fetchMovieCatalog } from "../services/movieService.js";
import { fetchUserReviews } from "../services/reviewService.js";
import { fetchPromotionalAds } from "../services/adService.js";

export async function loadCinemaServices(options = {}) {
  console.group("Carga concurrente de servicios");
  console.info("Iniciando carga con Promise.allSettled");
  console.time("Tiempo total de servicios");

  const results = await Promise.allSettled([
    fetchMovieCatalog(),
    fetchUserReviews({ forceFailure: options.forceReviewsFailure }),
    fetchPromotionalAds({ forceFailure: options.forceAdsFailure })
  ]);

  console.timeEnd("Tiempo total de servicios");

  const serviceNames = ["catálogo", "reseñas", "anuncios"];
  console.table(
    results.map((result, index) => ({
      servicio: serviceNames[index],
      estado: result.status,
      detalle:
        result.status === "fulfilled"
          ? "Respuesta recibida"
          : result.reason.message
    }))
  );

  const [catalogResult, reviewsResult, adsResult] = results;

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
