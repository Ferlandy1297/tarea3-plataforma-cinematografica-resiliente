import type { PromotionalAd } from "../entities/ad.entity.js";
import type { Movie } from "../entities/movie.entity.js";
import type { Review } from "../entities/review.entity.js";

export type ServiceStatus = "loading" | "success" | "failed";
export type FilterClickHandler = (genre: string) => void | Promise<void>;

export interface RenderElements {
  reloadButton: HTMLButtonElement;
  adSection: HTMLElement;
  adTitle: HTMLHeadingElement;
  adDescription: HTMLParagraphElement;
  adCode: HTMLElement;
}

function setText(element: HTMLElement, text: string): void {
  element.textContent = text;
}

function createMovieCard(movie: Movie, review: Review | undefined): HTMLElement {
  const article = document.createElement("article");
  article.className = "movie-card";

  const title = document.createElement("h3");
  title.textContent = movie.title;

  const meta = document.createElement("p");
  meta.className = "movie-card__meta";
  meta.textContent = `${movie.genre} | ${movie.year} | ${movie.duration}`;

  const description = document.createElement("p");
  description.className = "movie-card__description";
  description.textContent = movie.description;

  const footer = document.createElement("div");
  footer.className = "movie-card__footer";

  const director = document.createElement("span");
  director.textContent = `Dir. ${movie.director}`;

  const rating = document.createElement("span");
  rating.className = "movie-card__rating";
  rating.textContent = review ? `Calificación ${review.rating}` : "Sin reseñas";

  footer.append(director, rating);
  article.append(title, meta, description, footer);

  return article;
}

export function renderMovies(
  container: HTMLDivElement,
  movies: readonly Movie[],
  reviewsByMovieId: ReadonlyMap<number, Review>
): void {
  const fragment = document.createDocumentFragment();

  movies.forEach((movie: Movie) => {
    fragment.append(createMovieCard(movie, reviewsByMovieId.get(movie.id)));
  });

  container.replaceChildren(fragment);
}

export function renderGenreFilters(
  container: HTMLDivElement,
  genres: readonly string[],
  activeGenre: string,
  onFilterClick: FilterClickHandler
): void {
  const fragment = document.createDocumentFragment();

  genres.forEach((genre: string) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "filter-button";
    button.textContent = genre;
    button.setAttribute("aria-pressed", String(genre === activeGenre));
    button.addEventListener("click", () => {
      void onFilterClick(genre);
    });
    fragment.append(button);
  });

  container.replaceChildren(fragment);
}

export function renderAd(elements: RenderElements, ad: PromotionalAd | null): void {
  if (ad === null) {
    elements.adSection.hidden = true;
    return;
  }

  setText(elements.adTitle, ad.title);
  setText(elements.adDescription, ad.description);
  setText(elements.adCode, ad.code);
  elements.adSection.hidden = false;
}

export function renderCatalogError(element: HTMLDivElement, message: string): void {
  element.textContent = message;
  element.hidden = message.length === 0;
}

export function setServiceStatus(
  statusCard: HTMLElement,
  textElement: HTMLParagraphElement,
  status: ServiceStatus,
  message: string
): void {
  const dot = statusCard.querySelector(".status-dot");

  if (!(dot instanceof HTMLElement)) {
    throw new Error("No se encontro el indicador visual del estado del servicio.");
  }

  dot.className = `status-dot status-dot--${status}`;
  textElement.textContent = message;
}

export function setLoadingState(elements: Pick<RenderElements, "reloadButton">, isLoading: boolean): void {
  elements.reloadButton.disabled = isLoading;
  elements.reloadButton.textContent = isLoading
    ? "Cargando servicios..."
    : "Recargar servicios";
}
