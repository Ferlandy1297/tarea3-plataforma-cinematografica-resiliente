import type { Movie } from "../entities/movie.entity.js";
import { delay, randomDelay } from "../utils/async.js";

export type Genre = string;
export type FilterSource = "cache" | "async";

export interface FilterResult {
  data: Movie[];
  source: FilterSource;
}

export interface MovieFilterCache {
  filterByGenre(movies: readonly Movie[], genre: Genre): Promise<FilterResult>;
}

function normalizeGenre(genre: Genre): string {
  return genre.trim().toLowerCase();
}

export function createMovieFilterCache(): MovieFilterCache {
  const cache: Record<string, Movie[]> = {};

  return {
    async filterByGenre(movies: readonly Movie[], genre: Genre): Promise<FilterResult> {
      const normalizedGenre = normalizeGenre(genre);
      const label = genre.trim() || "Todos";
      const cachedMovies = cache[normalizedGenre];

      if (cachedMovies !== undefined) {
        console.info(`[CACHÉ] Resultado reutilizado para: ${label}`);
        return {
          data: cachedMovies,
          source: "cache"
        };
      }

      console.info(`[PROMESA] Simulando consulta asíncrona para: ${label}`);
      await delay(randomDelay(700, 1000));

      const filteredMovies =
        normalizedGenre === "todos"
          ? [...movies]
          : movies.filter((movie: Movie) => normalizeGenre(movie.genre) === normalizedGenre);

      cache[normalizedGenre] = filteredMovies;

      return {
        data: filteredMovies,
        source: "async"
      };
    }
  };
}
