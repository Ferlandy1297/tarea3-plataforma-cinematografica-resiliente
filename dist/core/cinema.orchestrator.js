import { mapAdDtoToEntity } from "../mappers/ad.mapper.js";
import { mapMovieDtosToEntities } from "../mappers/movie.mapper.js";
import { mapReviewDtosToEntities } from "../mappers/review.mapper.js";
import { fetchPromotionalAds } from "../services/ad.service.js";
import { fetchMovieCatalog } from "../services/movie.service.js";
import { fetchUserReviews } from "../services/review.service.js";
function getErrorMessage(reason) {
    if (reason instanceof Error) {
        return reason.message;
    }
    if (typeof reason === "string" && reason.trim().length > 0) {
        return reason.trim();
    }
    return "Error desconocido";
}
function mapRejectedResult(result) {
    return {
        status: "rejected",
        reason: result.reason
    };
}
export async function loadCinemaServices(options = {}) {
    console.group("Carga concurrente de servicios");
    console.info("Iniciando carga con Promise.allSettled");
    console.time("Tiempo total de servicios");
    const dtoResults = await Promise.allSettled([
        fetchMovieCatalog(),
        fetchUserReviews({ forceFailure: options.forceReviewsFailure === true }),
        fetchPromotionalAds({ forceFailure: options.forceAdsFailure === true })
    ]);
    console.timeEnd("Tiempo total de servicios");
    const [catalogDtoResult, reviewsDtoResult, adsDtoResult] = dtoResults;
    const serviceNames = ["catálogo", "reseñas", "anuncios"];
    console.table(dtoResults.map((result, index) => ({
        servicio: serviceNames[index] ?? "servicio desconocido",
        estado: result.status,
        detalle: result.status === "fulfilled"
            ? "Respuesta recibida"
            : getErrorMessage(result.reason)
    })));
    const catalogResult = catalogDtoResult.status === "fulfilled"
        ? { status: "fulfilled", value: mapMovieDtosToEntities(catalogDtoResult.value) }
        : mapRejectedResult(catalogDtoResult);
    const reviewsResult = reviewsDtoResult.status === "fulfilled"
        ? { status: "fulfilled", value: mapReviewDtosToEntities(reviewsDtoResult.value) }
        : mapRejectedResult(reviewsDtoResult);
    const adsResult = adsDtoResult.status === "fulfilled"
        ? { status: "fulfilled", value: mapAdDtoToEntity(adsDtoResult.value) }
        : mapRejectedResult(adsDtoResult);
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
//# sourceMappingURL=cinema.orchestrator.js.map