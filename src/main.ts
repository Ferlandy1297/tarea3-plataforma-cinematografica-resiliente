import { createMovieFilterCache } from "./cache/movie-filter.cache.js";
import type { FilterResult } from "./cache/movie-filter.cache.js";
import { createCatalogRegistry } from "./core/catalog.registry.js";
import type { CatalogRegistry } from "./core/catalog.registry.js";
import { loadCinemaServices } from "./core/cinema.orchestrator.js";
import type { CinemaServiceResults } from "./core/cinema.orchestrator.js";
import type { PromotionalAd } from "./entities/ad.entity.js";
import type { Documentary } from "./entities/documentary.entity.js";
import type { Movie } from "./entities/movie.entity.js";
import type { Review } from "./entities/review.entity.js";
import type { Series } from "./entities/series.entity.js";
import {
  renderAd,
  renderCatalogError,
  renderGenreFilters,
  renderMovies,
  setLoadingState,
  setServiceStatus
} from "./ui/render.js";

interface ElementConstructor<T extends Element> {
  new (): T;
  prototype: T;
}

interface ServiceElementMap {
  catalog: HTMLElement;
  reviews: HTMLElement;
  ads: HTMLElement;
}

interface ServiceTextMap {
  catalog: HTMLParagraphElement;
  reviews: HTMLParagraphElement;
  ads: HTMLParagraphElement;
}

interface AppElements {
  reloadButton: HTMLButtonElement;
  forceReviewsFailure: HTMLInputElement;
  forceAdsFailure: HTMLInputElement;
  loadMessage: HTMLParagraphElement;
  cacheMessage: HTMLParagraphElement;
  movieCatalog: HTMLDivElement;
  genreFilters: HTMLDivElement;
  catalogError: HTMLDivElement;
  adSection: HTMLElement;
  adTitle: HTMLHeadingElement;
  adDescription: HTMLParagraphElement;
  adCode: HTMLElement;
  statusCards: ServiceElementMap;
  statusTexts: ServiceTextMap;
}

interface AppState {
  movies: Movie[];
  catalogRegistry: CatalogRegistry | null;
  reviewsByMovieId: Map<number, Review>;
  activeGenre: string;
  reloadRequestId: number;
  filterRequestId: number;
}

type ServiceKey = keyof ServiceElementMap;

function getRequiredElement<T extends Element>(
  selector: string,
  constructor: ElementConstructor<T>
): T {
  const element = document.querySelector(selector);

  if (element === null) {
    throw new Error(`No se encontro el elemento requerido: ${selector}`);
  }

  if (!(element instanceof constructor)) {
    throw new Error(`El elemento ${selector} no coincide con el tipo esperado.`);
  }

  return element as T;
}

const elements: AppElements = {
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
const state: AppState = {
  movies: [],
  catalogRegistry: null,
  reviewsByMovieId: new Map<number, Review>(),
  activeGenre: "Todos",
  reloadRequestId: 0,
  filterRequestId: 0
};

function getGenres(movies: readonly Movie[]): string[] {
  return ["Todos", ...new Set(movies.map((movie: Movie) => movie.genre))];
}

function logGenericRepositoryDemo(registry: CatalogRegistry): void {
  const completedSeries: Series[] = registry.series.findBy("status", "completed");
  const scienceDocumentaries: Documentary[] = registry.documentaries.findBy("genre", "Ciencia");
  const recentMovies: Movie[] = registry.movies.filter((movie: Readonly<Movie>) => movie.year >= 2023);
  const firstSeries = registry.series.getAll()[0];
  const updatedSeries: Series | undefined =
    firstSeries === undefined
      ? undefined
      : registry.series.update(firstSeries.id, {
          status: "completed"
        });
  const movieSummaries = registry.movies.select(["id", "title", "genre"] as const);

  console.group("Repositorio genérico de contenidos");
  console.table([
    {
      metrica: "Total de peliculas",
      valor: registry.movies.size
    },
    {
      metrica: "Total de series",
      valor: registry.series.size
    },
    {
      metrica: "Total de documentales",
      valor: registry.documentaries.size
    },
    {
      metrica: "Peliculas recientes",
      valor: recentMovies.length
    },
    {
      metrica: "Series completadas",
      valor: completedSeries.length
    },
    {
      metrica: "Documentales de ciencia",
      valor: scienceDocumentaries.length
    }
  ]);
  console.table(completedSeries);
  console.table(scienceDocumentaries);
  console.table(updatedSeries === undefined ? [] : [updatedSeries]);
  console.table(movieSummaries);
  console.groupEnd();
}

function setAllServicesLoading(): void {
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

function updateServiceStatus<T>(
  name: ServiceKey,
  result: PromiseSettledResult<T>,
  successMessage: string,
  fallbackMessage: string
): void {
  const status = result.status === "fulfilled" ? "success" : "failed";
  const message = result.status === "fulfilled" ? successMessage : fallbackMessage;

  setServiceStatus(elements.statusCards[name], elements.statusTexts[name], status, message);
}

function summarizeSecondaryFailures(results: CinemaServiceResults): number {
  return [results.reviews, results.ads].filter(
    (result: PromiseSettledResult<Review[] | PromotionalAd>) => result.status === "rejected"
  ).length;
}

async function applyFilter(genre: string): Promise<void> {
  const requestId = ++state.filterRequestId;
  state.activeGenre = genre;
  elements.cacheMessage.textContent = `Consultando filtro: ${genre}`;

  renderGenreFilters(elements.genreFilters, getGenres(state.movies), genre, applyFilter);

  const result: FilterResult = await filterCache.filterByGenre(state.movies, genre);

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

async function reloadServices(): Promise<void> {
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
    state.catalogRegistry = null;
    state.reviewsByMovieId = new Map<number, Review>();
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

  state.catalogRegistry = createCatalogRegistry(results.catalog.value);
  logGenericRepositoryDemo(state.catalogRegistry);
  state.movies = state.catalogRegistry.movies.getAll();
  state.reviewsByMovieId =
    results.reviews.status === "fulfilled"
      ? new Map<number, Review>(
          results.reviews.value.map((review: Review): [number, Review] => [
            review.movieId,
            review
          ])
        )
      : new Map<number, Review>();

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
