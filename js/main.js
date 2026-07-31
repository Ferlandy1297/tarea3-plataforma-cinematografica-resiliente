import { createMovieFilterCache } from "./cache/movieFilterCache.js";
import { loadCinemaServices } from "./core/orchestrator.js";
import {
  renderAd,
  renderCatalogError,
  renderGenreFilters,
  renderMovies,
  setLoadingState,
  setServiceStatus
} from "./ui/render.js";

const elements = {
  reloadButton: document.querySelector("#reloadButton"),
  forceReviewsFailure: document.querySelector("#forceReviewsFailure"),
  forceAdsFailure: document.querySelector("#forceAdsFailure"),
  loadMessage: document.querySelector("#loadMessage"),
  cacheMessage: document.querySelector("#cacheMessage"),
  movieCatalog: document.querySelector("#movieCatalog"),
  genreFilters: document.querySelector("#genreFilters"),
  catalogError: document.querySelector("#catalogError"),
  adSection: document.querySelector("#adSection"),
  adTitle: document.querySelector("#adTitle"),
  adDescription: document.querySelector("#adDescription"),
  adCode: document.querySelector("#adCode"),
  statusCards: {
    catalog: document.querySelector('[data-service-status="catalog"]'),
    reviews: document.querySelector('[data-service-status="reviews"]'),
    ads: document.querySelector('[data-service-status="ads"]')
  },
  statusTexts: {
    catalog: document.querySelector("#catalogStatus"),
    reviews: document.querySelector("#reviewsStatus"),
    ads: document.querySelector("#adsStatus")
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
  setServiceStatus(
    elements.statusCards.catalog,
    elements.statusTexts.catalog,
    "loading",
    "Cargando"
  );
  setServiceStatus(
    elements.statusCards.reviews,
    elements.statusTexts.reviews,
    "loading",
    "Cargando"
  );
  setServiceStatus(
    elements.statusCards.ads,
    elements.statusTexts.ads,
    "loading",
    "Cargando"
  );
}

function updateServiceStatus(name, result, successMessage, fallbackMessage) {
  const status = result.status === "fulfilled" ? "success" : "failed";
  const message = result.status === "fulfilled" ? successMessage : fallbackMessage;

  setServiceStatus(
    elements.statusCards[name],
    elements.statusTexts[name],
    status,
    message
  );
}

function summarizeSecondaryFailures(results) {
  return [results.reviews, results.ads].filter(
    (result) => result.status === "rejected"
  ).length;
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

  updateServiceStatus(
    "catalog",
    results.catalog,
    "Correcto",
    "Fallido: servicio critico"
  );
  updateServiceStatus(
    "reviews",
    results.reviews,
    "Correcto",
    "Fallido: tarjetas con fallback"
  );
  updateServiceStatus(
    "ads",
    results.ads,
    "Correcto",
    "Fallido: anuncio oculto"
  );

  if (results.catalog.status === "rejected") {
    state.movies = [];
    state.reviewsByMovieId = new Map();
    elements.movieCatalog.replaceChildren();
    elements.genreFilters.replaceChildren();
    renderAd(elements, null);
    renderCatalogError(
      elements.catalogError,
      "No se pudo cargar el catálogo de películas. Intenta recargar los servicios."
    );
    elements.loadMessage.textContent =
      "Catálogo no disponible. La interfaz permanece estable.";
    return;
  }

  state.movies = results.catalog.value;
  state.reviewsByMovieId =
    results.reviews.status === "fulfilled"
      ? new Map(results.reviews.value.map((review) => [review.movieId, review]))
      : new Map();

  renderAd(elements, results.ads.status === "fulfilled" ? results.ads.value : null);
  renderGenreFilters(
    elements.genreFilters,
    getGenres(state.movies),
    state.activeGenre,
    applyFilter
  );

  const secondaryFailures = summarizeSecondaryFailures(results);
  elements.loadMessage.textContent =
    secondaryFailures === 0
      ? "Catálogo operativo con todos los servicios disponibles."
      : `Catálogo operativo con ${secondaryFailures} servicio secundario en modo fallback.`;

  await applyFilter(state.activeGenre);
}

elements.reloadButton.addEventListener("click", reloadServices);

reloadServices();
