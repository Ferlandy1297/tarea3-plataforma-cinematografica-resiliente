import { movies } from "../data/movies.js";
import { delay } from "../utils/async.js";
export async function fetchMovieCatalog() {
    await delay(900);
    return movies.map((movie) => ({ ...movie }));
}
//# sourceMappingURL=movie.service.js.map