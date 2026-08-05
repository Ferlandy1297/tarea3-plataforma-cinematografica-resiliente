import { movies } from "../data/movies.js";
import type { MovieDto } from "../dtos/movie.dto.js";
import { delay } from "../utils/async.js";

export async function fetchMovieCatalog(): Promise<MovieDto[]> {
  await delay(900);
  return movies.map((movie: MovieDto) => ({ ...movie }));
}
