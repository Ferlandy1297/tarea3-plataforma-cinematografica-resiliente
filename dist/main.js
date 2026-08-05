import { createMovieFilterCache } from "./cache/movie-filter.cache.js";
import { loadCinemaServices } from "./core/cinema.orchestrator.js";
import { renderAd, renderCatalogError, renderGenreFilters, renderMovies, setLoadingState, setServiceStatus } from "./ui/render.js";
function getRequiredElement(selector, constructor) {
    const element = document.querySelector(selector);
    if (element === null) {
        throw new Error(`No se encontro el elemento requerido: ${selector}`);
    }
    if (!(element instanceof constructor)) {
        throw new Error(`El elemento ${selector} no coincide con el tipo esperado.`);
    }
    return element;
}
const elements = {
    reloadButton: getRequiredElement("#reloadButton", HTMLButtonElement),
    forceReviewsFailure: getRequiredElement("#forceReviewsFailure", HTMLInputElement),
    forceAdsFailure: getRequiredElement("#forceAdsFailure", HTMLInputElement),
    loadMessage: getRequiredElement("#loadMessage", HTMLParagraphElement),
    cacheMessage: getRequiredElement("#cacheMessage", HTMLParagraphElement),
    movieCatalog: getRequiredElement("#movieCatalog", HTMLDivElement),
    genreFilters: getRequiredElement("#genreFilters", HTMLDivElement),
    catalogError: getRequiredElement("#catalogError", HTMLDivElement),
    adSection: getRequiredElement("#adSection", HTMLElement),
    adTitle: getRequiredElement("#adTitle", HTMLHeadingElement),
    adDescription: getRequiredElement("#adDescription", HTMLParagraphElement),
    adCode: getRequiredElement("#adCode", HTMLElement),
    statusCards: {
        catalog: getRequiredElement('[data-service-status="catalog"]', HTMLElement),
        reviews: getRequiredElement('[data-service-status="reviews"]', HTMLElement),
        ads: getRequiredElement('[data-service-status="ads"]', HTMLElement)
    },
    statusTexts: {
        catalog: getRequiredElement("#catalogStatus", HTMLParagraphElement),
        reviews: getRequiredElement("#reviewsStatus", HTMLParagraphElement),
        ads: getRequiredElement("#adsStatus", HTMLParagraphElement)
    }
};
const filterCache = createMovieFilterCache();
const state = {
    movies: [],
    reviewsByMovieId: new Map(),
    activeGenre: "Todos",
    reloadRequestId: 0,
    filterRequestId: 0
};
function getGenres(movies) {
    return ["Todos", ...new Set(movies.map((movie) => movie.genre))];
}
function setAllServicesLoading() {
    setServiceStatus(elements.statusCards.catalog, elements.statusTexts.catalog, "loading", "Cargando");
    setServiceStatus(elements.statusCards.reviews, elements.statusTexts.reviews, "loading", "Cargando");
    setServiceStatus(elements.statusCards.ads, elements.statusTexts.ads, "loading", "Cargando");
}
function updateServiceStatus(name, result, successMessage, fallbackMessage) {
    const status = result.status === "fulfilled" ? "success" : "failed";
    const message = result.status === "fulfilled" ? successMessage : fallbackMessage;
    setServiceStatus(elements.statusCards[name], elements.statusTexts[name], status, message);
}
function summarizeSecondaryFailures(results) {
    return [results.reviews, results.ads].filter((result) => result.status === "rejected").length;
}
async function applyFilter(genre) {
    const requestId = ++state.filterRequestId;
    state.activeGenre = genre;
    elements.cacheMessage.textContent = `Consultando filtro: ${genre}`;
    renderGenreFilters(elements.genreFilters, getGenres(state.movies), genre, applyFilter);
    const result = await filterCache.filterByGenre(state.movies, genre);
    if (requestId !== state.filterRequestId) {
        console.warn("[CARRERA] Respuesta obsoleta ignorada en filtro");
        return;
    }
    renderMovies(elements.movieCatalog, result.data, state.reviewsByMovieId);
    elements.cacheMessage.textContent =
        result.source === "cache"
            ? `Resultado obtenido desde el cache privado para: ${genre}`
            : `Resultado obtenido mediante promesa para: ${genre}`;
}
async function reloadServices() {
    const requestId = ++state.reloadRequestId;
    state.filterRequestId++;
    setLoadingState(elements, true);
    setAllServicesLoading();
    renderCatalogError(elements.catalogError, "");
    elements.loadMessage.textContent = "Cargando servicios en paralelo";
    elements.cacheMessage.textContent = "Esperando catálogo para filtrar.";
    const results = await loadCinemaServices({
        forceReviewsFailure: elements.forceReviewsFailure.checked,
        forceAdsFailure: elements.forceAdsFailure.checked
    });
    if (requestId !== state.reloadRequestId) {
        console.warn("[CARRERA] Respuesta obsoleta ignorada en recarga general");
        return;
    }
    setLoadingState(elements, false);
    updateServiceStatus("catalog", results.catalog, "Correcto", "Fallido: servicio critico");
    updateServiceStatus("reviews", results.reviews, "Correcto", "Fallido: tarjetas con fallback");
    updateServiceStatus("ads", results.ads, "Correcto", "Fallido: anuncio oculto");
    if (results.catalog.status === "rejected") {
        state.movies = [];
        state.reviewsByMovieId = new Map();
        elements.movieCatalog.replaceChildren();
        elements.genreFilters.replaceChildren();
        renderAd(elements, null);
        renderCatalogError(elements.catalogError, "No se pudo cargar el catálogo de películas. Intenta recargar los servicios.");
        elements.loadMessage.textContent =
            "Catálogo no disponible. La interfaz permanece estable.";
        return;
    }
    state.movies = results.catalog.value;
    state.reviewsByMovieId =
        results.reviews.status === "fulfilled"
            ? new Map(results.reviews.value.map((review) => [
                review.movieId,
                review
            ]))
            : new Map();
    renderAd(elements, results.ads.status === "fulfilled" ? results.ads.value : null);
    renderGenreFilters(elements.genreFilters, getGenres(state.movies), state.activeGenre, applyFilter);
    const secondaryFailures = summarizeSecondaryFailures(results);
    elements.loadMessage.textContent =
        secondaryFailures === 0
            ? "Catálogo operativo con todos los servicios disponibles."
            : `Catálogo operativo con ${secondaryFailures} servicio secundario en modo fallback.`;
    await applyFilter(state.activeGenre);
}
elements.reloadButton.addEventListener("click", () => {
    void reloadServices();
});
void reloadServices();
//# sourceMappingURL=main.js.map