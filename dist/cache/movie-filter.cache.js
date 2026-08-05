import { delay, randomDelay } from "../utils/async.js";
function normalizeGenre(genre) {
    return genre.trim().toLowerCase();
}
export function createMovieFilterCache() {
    const cache = {};
    return {
        async filterByGenre(movies, genre) {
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
            const filteredMovies = normalizedGenre === "todos"
                ? [...movies]
                : movies.filter((movie) => normalizeGenre(movie.genre) === normalizedGenre);
            cache[normalizedGenre] = filteredMovies;
            return {
                data: filteredMovies,
                source: "async"
            };
        }
    };
}
//# sourceMappingURL=movie-filter.cache.js.map