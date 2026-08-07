(() => {
    "use strict";

    // ==================================================
    // CONFIGURACIÓN
    // ==================================================

    // API Key de desarrollo para práctica académica.
    // No subir una API Key real a repositorios públicos.
    const TMDB_API_KEY = "PEGA_AQUI_TU_API_KEY";
    const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500";
    const MOVIES_URL = "https://api.themoviedb.org/3/movie/popular";
    const GENRES_URL = "https://api.themoviedb.org/3/genre/movie/list";
    const NETWORK_DELAY = 1200;
    const LANGUAGE_SWITCH_DELAY = 300;

    const translations = {
        "es-ES": {
            subtitle: "El cine que está marcando tendencia",
            liveData: "Datos en tiempo real",
            favorites: "favoritos",
            search: "Buscar",
            searchPlaceholder: "Buscar película...",
            all: "Todas",
            action: "Acción",
            adventure: "Aventura",
            animation: "Animación",
            scienceFiction: "Ciencia ficción",
            comedy: "Comedia",
            drama: "Drama",
            thriller: "Suspenso",
            loading: "Cargando cartelera...",
            close: "Cerrar",
            noResults: "No encontramos películas con esos filtros.",
            posterUnavailable: "Póster no disponible",
            noDate: "Sin fecha",
            retry: "Reintentar",
            localMode: "Modo local",
            providedBy: "Datos proporcionados por TMDB.",
            academicProject: "Laboratorio académico de Desarrollo Web",
            addFavorite: "Agregar a favoritos",
            removeFavorite: "Quitar de favoritos",
            votes: "votos",
            overview: "Sinopsis",
            rating: "Valoración",
            genres: "Géneros",
            releaseYear: "Año",
            noGenre: "Sin género",
            noOverview: "Sin descripción disponible.",
            notAvailable: "N/D",
            errorMessage: "No fue posible cargar las películas.",
            switchLanguage: "Cambiar idioma a inglés",
            title: "CINEPULSE | Tendencias de cine",
            gridLabel: "Cartelera de películas",
            filtersLabel: "Filtrar por género",
            posterAlt: "Póster de"
        },

        "en-US": {
            subtitle: "The movies shaping today's trends",
            liveData: "Live data",
            favorites: "favorites",
            search: "Search",
            searchPlaceholder: "Search movies...",
            all: "All",
            action: "Action",
            adventure: "Adventure",
            animation: "Animation",
            scienceFiction: "Science Fiction",
            comedy: "Comedy",
            drama: "Drama",
            thriller: "Thriller",
            loading: "Loading movies...",
            close: "Close",
            noResults: "No movies were found with these filters.",
            posterUnavailable: "Poster unavailable",
            noDate: "No date",
            retry: "Retry",
            localMode: "Local mode",
            providedBy: "Data provided by TMDB.",
            academicProject: "Web Development academic laboratory",
            addFavorite: "Add to favorites",
            removeFavorite: "Remove from favorites",
            votes: "votes",
            overview: "Overview",
            rating: "Rating",
            genres: "Genres",
            releaseYear: "Year",
            noGenre: "No genre",
            noOverview: "No overview available.",
            notAvailable: "N/A",
            errorMessage: "No movies could be loaded.",
            switchLanguage: "Change language to Spanish",
            title: "CINEPULSE | Movie Trends",
            gridLabel: "Movie grid",
            filtersLabel: "Filter by genre",
            posterAlt: "Poster for"
        }
    };

    const filterGenreKeys = {
        all: null,
        action: "action",
        adventure: "adventure",
        animation: "animation",
        scienceFiction: "scienceFiction",
        comedy: "comedy",
        drama: "drama",
        thriller: "thriller"
    };

    const genreIdToFilterKey = new Map([
        [28, "action"],
        [12, "adventure"],
        [16, "animation"],
        [878, "scienceFiction"],
        [35, "comedy"],
        [18, "drama"],
        [53, "thriller"]
    ]);

    const fallbackMovies = [
        {
            id: 157336,
            title: {
                "es-ES": "Interestelar",
                "en-US": "Interstellar"
            },
            release_date: "2014-11-05",
            genres: {
                "es-ES": ["Ciencia ficción", "Drama", "Aventura"],
                "en-US": ["Science Fiction", "Drama", "Adventure"]
            },
            overview: {
                "es-ES": "Un grupo de exploradores viaja por un agujero de gusano para buscar un nuevo hogar para la humanidad.",
                "en-US": "A team of explorers travels through a wormhole to search for a new home for humanity."
            },
            vote_average: 8.7,
            vote_count: 36200,
            poster_path: null
        },
        {
            id: 438631,
            title: {
                "es-ES": "Duna",
                "en-US": "Dune"
            },
            release_date: "2021-09-15",
            genres: {
                "es-ES": ["Ciencia ficción", "Aventura"],
                "en-US": ["Science Fiction", "Adventure"]
            },
            overview: {
                "es-ES": "Paul Atreides debe proteger el futuro de su familia y su pueblo en un planeta desértico lleno de poder y peligro.",
                "en-US": "Paul Atreides must protect his family's future on a desert planet filled with power and danger."
            },
            vote_average: 8.0,
            vote_count: 12800,
            poster_path: null
        },
        {
            id: 414906,
            title: {
                "es-ES": "Batman",
                "en-US": "The Batman"
            },
            release_date: "2022-03-01",
            genres: {
                "es-ES": ["Acción", "Drama", "Suspenso"],
                "en-US": ["Action", "Drama", "Thriller"]
            },
            overview: {
                "es-ES": "Batman investiga una serie de crímenes que revelan la corrupción oculta de Gotham.",
                "en-US": "Batman investigates a series of crimes that reveal Gotham's hidden corruption."
            },
            vote_average: 7.7,
            vote_count: 11200,
            poster_path: null
        },
        {
            id: 335984,
            title: {
                "es-ES": "Blade Runner 2049",
                "en-US": "Blade Runner 2049"
            },
            release_date: "2017-10-04",
            genres: {
                "es-ES": ["Ciencia ficción", "Drama"],
                "en-US": ["Science Fiction", "Drama"]
            },
            overview: {
                "es-ES": "Un nuevo blade runner descubre un secreto capaz de cambiar lo que queda de la sociedad.",
                "en-US": "A new blade runner uncovers a secret that could change what remains of society."
            },
            vote_average: 7.6,
            vote_count: 14100,
            poster_path: null
        },
        {
            id: 27205,
            title: {
                "es-ES": "El origen",
                "en-US": "Inception"
            },
            release_date: "2010-07-15",
            genres: {
                "es-ES": ["Acción", "Ciencia ficción", "Suspenso"],
                "en-US": ["Action", "Science Fiction", "Thriller"]
            },
            overview: {
                "es-ES": "Un ladrón experto entra en los sueños de otros para robar secretos y recibe una misión casi imposible.",
                "en-US": "A skilled thief enters dreams to steal secrets and receives a nearly impossible mission."
            },
            vote_average: 8.4,
            vote_count: 38000,
            poster_path: null
        },
        {
            id: 872585,
            title: {
                "es-ES": "Oppenheimer",
                "en-US": "Oppenheimer"
            },
            release_date: "2023-07-19",
            genres: {
                "es-ES": ["Drama"],
                "en-US": ["Drama"]
            },
            overview: {
                "es-ES": "La historia del científico que lideró el desarrollo de la bomba atómica durante la Segunda Guerra Mundial.",
                "en-US": "The story of the scientist who led the development of the atomic bomb during World War II."
            },
            vote_average: 8.1,
            vote_count: 9700,
            poster_path: null
        }
    ];

    const movieGrid = document.querySelector("#movieGrid");
    const filterBar = document.querySelector("#filterBar");
    const searchInput = document.querySelector("#searchInput");
    const searchLabel = document.querySelector("#searchLabel");
    const favoritesCount = document.querySelector("#favoritesCount");
    const favoritesLabel = document.querySelector("#favoritesLabel");
    const languageToggle = document.querySelector("#languageToggle");
    const subtitleText = document.querySelector("#subtitleText");
    const liveDataLabel = document.querySelector("#liveDataLabel");
    const statusArea = document.querySelector("#statusArea");
    const loader = document.querySelector("#loader");
    const loadingText = document.querySelector("#loadingText");
    const modeNotice = document.querySelector("#modeNotice");
    const movieModal = document.querySelector("#movieModal");
    const closeModal = document.querySelector("#closeModal");
    const modalCloseAction = document.querySelector("#modalCloseAction");
    const modalPoster = document.querySelector("#modalPoster");
    const modalGenre = document.querySelector("#modalGenre");
    const modalTitle = document.querySelector("#modalTitle");
    const modalMeta = document.querySelector("#modalMeta");
    const modalOverview = document.querySelector("#modalOverview");
    const modalVotes = document.querySelector("#modalVotes");
    const academicProjectText = document.querySelector("#academicProjectText");
    const providedByText = document.querySelector("#providedByText");

    // ==================================================
    // ESTADO
    // ==================================================

    let allMovies = [];
    let visibleMovies = [];
    let selectedFilterKey = "all";
    let searchTerm = "";
    let currentLanguage = "es-ES";
    let activeModalMovie = null;

    function t(key) {
        return translations[currentLanguage][key] ?? key;
    }

    function getShortLanguage() {
        return currentLanguage === "es-ES" ? "ES" : "EN";
    }

    function updateInterfaceLanguage() {
        document.documentElement.lang = currentLanguage === "es-ES" ? "es" : "en";
        document.title = t("title");
        subtitleText.textContent = t("subtitle");
        liveDataLabel.textContent = t("liveData");
        favoritesLabel.textContent = t("favorites");
        searchLabel.textContent = t("search");
        searchInput.placeholder = t("searchPlaceholder");
        loadingText.textContent = t("loading");
        modeNotice.textContent = t("localMode");
        closeModal.setAttribute("aria-label", t("close"));
        modalCloseAction.textContent = t("close");
        academicProjectText.textContent = t("academicProject");
        providedByText.textContent = t("providedBy");
        movieGrid.setAttribute("aria-label", t("gridLabel"));
        filterBar.setAttribute("aria-label", t("filtersLabel"));
        languageToggle.textContent = getShortLanguage();
        languageToggle.setAttribute("aria-label", t("switchLanguage"));
        updateFilterLabels();
        updateFavoritesCounter();

        if (activeModalMovie && movieModal.open) {
            updateMovieModal(activeModalMovie);
        }
    }

    function updateFilterLabels() {
        const filterButtons = filterBar.querySelectorAll(".filter-chip");

        filterButtons.forEach((button) => {
            const filterKey = button.dataset.filterKey;
            button.textContent = t(filterKey);
            button.classList.toggle("active", filterKey === selectedFilterKey);
        });
    }

    // ==================================================
    // PASO 3 - CLAUSURA
    // ==================================================

    function createFavoritesManager() {
        let count = 0;
        const favoriteIds = new Set();

        return {
            toggle(movieId) {
                if (favoriteIds.has(movieId)) {
                    favoriteIds.delete(movieId);
                    count -= 1;
                    return false;
                }

                favoriteIds.add(movieId);
                count += 1;
                return true;
            },

            getCount() {
                return count;
            },

            isFavorite(movieId) {
                return favoriteIds.has(movieId);
            }
        };
    }

    const favoritesManager = createFavoritesManager();

    // ==================================================
    // PASO 1 - INYECCIÓN DINÁMICA DEL DOM
    // ==================================================

    function createMovieCard(movie) {
        const article = document.createElement("article");
        article.classList.add("movie-card");
        article.dataset.movieId = movie.id;
        article.tabIndex = 0;

        const posterWrap = document.createElement("div");
        posterWrap.classList.add("poster-wrap");

        if (movie.poster_path !== null) {
            const poster = document.createElement("img");
            poster.src = IMAGE_BASE_URL + movie.poster_path;
            poster.alt = `${t("posterAlt")} ${movie.title}`;
            poster.loading = "lazy";
            posterWrap.appendChild(poster);
        } else {
            const placeholder = document.createElement("div");
            placeholder.classList.add("poster-placeholder");
            placeholder.textContent = t("posterUnavailable");
            posterWrap.appendChild(placeholder);
        }

        const body = document.createElement("div");
        body.classList.add("movie-body");

        const topline = document.createElement("div");
        topline.classList.add("movie-topline");

        const genre = document.createElement("span");
        genre.classList.add("genre-label");
        genre.textContent = getMainGenre(movie);

        const favoriteButton = document.createElement("button");
        favoriteButton.classList.add("favorite-button");
        favoriteButton.type = "button";
        favoriteButton.dataset.favoriteButton = "true";
        updateFavoriteButton(favoriteButton, movie);

        const title = document.createElement("h2");
        title.classList.add("movie-title");
        title.textContent = movie.title;

        const meta = document.createElement("div");
        meta.classList.add("movie-meta");

        const year = document.createElement("span");
        year.textContent = getMovieYear(movie.release_date);

        const rating = document.createElement("span");
        rating.classList.add("rating");
        rating.textContent = getFormattedRating(movie.vote_average);

        topline.append(genre, favoriteButton);
        meta.append(year, rating);
        body.append(topline, title, meta);
        article.append(posterWrap, body);

        return article;
    }

    function renderMovies(movies) {
        visibleMovies = movies;

        if (movies.length === 0) {
            showEmptyState(t("noResults"));
            movieGrid.replaceChildren();
            return;
        }

        if (modeNotice.hidden) {
            clearStatus();
        }

        const fragment = document.createDocumentFragment();

        // Se utiliza DocumentFragment para preparar los nodos en memoria
        // y reducir inserciones repetidas en el DOM.
        movies.forEach((movie) => {
            const card = createMovieCard(movie);
            fragment.appendChild(card);
        });

        movieGrid.replaceChildren(fragment);
    }

    // ==================================================
    // PASO 2 - DELEGACIÓN DE EVENTOS
    // ==================================================

    // Un solo listener controla clics en tarjetas creadas dinámicamente.
    movieGrid.addEventListener("click", (event) => {
        const favoriteButton = event.target.closest("[data-favorite-button]");
        const card = event.target.closest(".movie-card");

        if (!card) {
            return;
        }

        const movieId = Number(card.dataset.movieId);
        const movie = allMovies.find((item) => item.id === movieId);

        if (!movie) {
            return;
        }

        if (favoriteButton) {
            event.stopPropagation();
            favoritesManager.toggle(movieId);
            updateFavoritesCounter();
            updateFavoriteButton(favoriteButton, movie);
            return;
        }

        openMovieModal(movie);
    });

    movieGrid.addEventListener("keydown", (event) => {
        if (event.key !== "Enter") {
            return;
        }

        const card = event.target.closest(".movie-card");

        if (!card) {
            return;
        }

        const movieId = Number(card.dataset.movieId);
        const movie = allMovies.find((item) => item.id === movieId);

        if (movie) {
            openMovieModal(movie);
        }
    });

    // ==================================================
    // PASO 4 - ASINCRONÍA CONTROLADA
    // ==================================================

    function simulateNetworkDelay(ms) {
        return new Promise((resolve) => {
            setTimeout(resolve, ms);
        });
    }

    async function loadMovies(delay = NETWORK_DELAY) {
        showSpinner();
        modeNotice.hidden = true;

        try {
            await simulateNetworkDelay(delay);

            const [moviesData, genresData] = await Promise.all([
                fetchJson(buildUrl(MOVIES_URL)),
                fetchJson(buildUrl(GENRES_URL))
            ]);

            const genreMap = createGenreMap(genresData.genres);
            allMovies = moviesData.results.map((movie) => normalizeMovie(movie, genreMap));
        } catch (error) {
            console.error("No fue posible cargar las películas desde TMDB.", error);
            allMovies = getFallbackMoviesByLanguage();
            modeNotice.hidden = false;
            showErrorState();
        } finally {
            hideSpinner();
        }

        refreshOpenModalMovie();
        applyFilters();
    }

    function refreshOpenModalMovie() {
        if (!activeModalMovie || !movieModal.open) {
            return;
        }

        const updatedMovie = allMovies.find((movie) => movie.id === activeModalMovie.id);

        if (updatedMovie) {
            activeModalMovie = updatedMovie;
            updateMovieModal(updatedMovie);
        }
    }

    async function fetchJson(url) {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`Error HTTP ${response.status}`);
        }

        return response.json();
    }

    function buildUrl(baseUrl) {
        const url = new URL(baseUrl);
        url.searchParams.set("language", currentLanguage);
        url.searchParams.set("api_key", TMDB_API_KEY);

        if (baseUrl === MOVIES_URL) {
            url.searchParams.set("page", "1");
        }

        return url.toString();
    }

    // ==================================================
    // FILTROS Y BÚSQUEDA
    // ==================================================

    filterBar.addEventListener("click", (event) => {
        const selectedButton = event.target.closest(".filter-chip");

        if (!selectedButton) {
            return;
        }

        selectedFilterKey = selectedButton.dataset.filterKey;
        setActiveFilter(selectedButton);
        applyFilters();
    });

    searchInput.addEventListener("input", () => {
        searchTerm = searchInput.value.trim().toLowerCase();
        applyFilters();
    });

    languageToggle.addEventListener("click", toggleLanguage);

    async function toggleLanguage() {
        currentLanguage = currentLanguage === "es-ES" ? "en-US" : "es-ES";
        selectedFilterKey = "all";
        searchTerm = "";
        searchInput.value = "";
        updateInterfaceLanguage();

        await loadMovies(LANGUAGE_SWITCH_DELAY);
    }

    function applyFilters() {
        const filteredMovies = allMovies.filter((movie) => {
            const filterGenreKey = filterGenreKeys[selectedFilterKey];
            const matchesGenre = filterGenreKey === null || movie.genre_keys.includes(filterGenreKey);
            const matchesSearch = movie.title.toLowerCase().includes(searchTerm);
            return matchesGenre && matchesSearch;
        });

        renderMovies(filteredMovies);
    }

    function setActiveFilter(activeButton) {
        const buttons = filterBar.querySelectorAll(".filter-chip");

        buttons.forEach((button) => {
            button.classList.toggle("active", button === activeButton);
        });
    }

    function createGenreMap(genres) {
        const genreMap = new Map();

        genres.forEach((genre) => {
            genreMap.set(genre.id, {
                name: normalizeGenreName(genre.name),
                key: genreIdToFilterKey.get(genre.id) || null
            });
        });

        return genreMap;
    }

    function normalizeGenreName(genreName) {
        if (currentLanguage === "es-ES" && genreName === "Suspense") {
            return "Suspenso";
        }

        return genreName;
    }

    function normalizeMovie(movie, genreMap) {
        const genreData = movie.genre_ids
            .map((genreId) => genreMap.get(genreId))
            .filter(Boolean);
        const genreNames = genreData.map((genre) => genre.name);
        const genreKeys = genreData
            .map((genre) => genre.key)
            .filter(Boolean);

        return {
            id: movie.id,
            title: movie.title,
            poster_path: movie.poster_path,
            release_date: movie.release_date,
            genre_ids: movie.genre_ids,
            genre_names: genreNames,
            genre_keys: genreKeys,
            overview: movie.overview || t("noOverview"),
            vote_average: movie.vote_average,
            vote_count: movie.vote_count
        };
    }

    function getFallbackMoviesByLanguage() {
        return fallbackMovies.map((movie) => ({
            id: movie.id,
            title: movie.title[currentLanguage],
            poster_path: movie.poster_path,
            release_date: movie.release_date,
            genre_names: movie.genres[currentLanguage],
            genre_keys: movie.genres["en-US"].map(getFilterKeyFromEnglishGenre).filter(Boolean),
            overview: movie.overview[currentLanguage],
            vote_average: movie.vote_average,
            vote_count: movie.vote_count
        }));
    }

    function getFilterKeyFromEnglishGenre(genreName) {
        const genreLookup = {
            Action: "action",
            Adventure: "adventure",
            Animation: "animation",
            "Science Fiction": "scienceFiction",
            Comedy: "comedy",
            Drama: "drama",
            Thriller: "thriller"
        };

        return genreLookup[genreName] || null;
    }

    // ==================================================
    // MODAL
    // ==================================================

    function openMovieModal(movie) {
        activeModalMovie = movie;
        updateMovieModal(movie);
        movieModal.showModal();
    }

    function updateMovieModal(movie) {
        modalPoster.replaceChildren(createPosterContent(movie));
        modalGenre.textContent = `${t("genres")}: ${getGenreText(movie)}`;
        modalTitle.textContent = movie.title;
        modalMeta.textContent = `${t("releaseYear")}: ${getMovieYear(movie.release_date)} · ${t("rating")}: ${getFormattedRating(movie.vote_average)}`;
        modalOverview.textContent = `${t("overview")}: ${movie.overview || t("noOverview")}`;
        modalVotes.textContent = `${formatVoteCount(movie.vote_count)} ${t("votes")}`;
    }

    function closeMovieModal() {
        activeModalMovie = null;
        movieModal.close();
    }

    closeModal.addEventListener("click", closeMovieModal);
    modalCloseAction.addEventListener("click", closeMovieModal);

    movieModal.addEventListener("click", (event) => {
        if (event.target === movieModal) {
            closeMovieModal();
        }
    });

    // ==================================================
    // INICIALIZACIÓN
    // ==================================================

    function showSpinner() {
        statusArea.replaceChildren(loader);
        loader.hidden = false;
        movieGrid.replaceChildren();
    }

    function hideSpinner() {
        loader.hidden = true;
        loader.remove();
    }

    function showEmptyState(message) {
        const emptyState = document.createElement("div");
        emptyState.classList.add("empty-state");

        const text = document.createElement("p");
        text.textContent = message;

        emptyState.appendChild(text);
        statusArea.replaceChildren(emptyState);
    }

    function showErrorState() {
        const errorState = document.createElement("div");
        errorState.classList.add("error-state");

        const text = document.createElement("p");
        text.textContent = t("errorMessage");

        const retryButton = document.createElement("button");
        retryButton.classList.add("retry-button");
        retryButton.type = "button";
        retryButton.textContent = t("retry");
        retryButton.addEventListener("click", () => loadMovies());

        errorState.append(text, retryButton);
        statusArea.replaceChildren(errorState);
    }

    function clearStatus() {
        statusArea.replaceChildren();
    }

    function updateFavoritesCounter() {
        favoritesCount.textContent = favoritesManager.getCount();
    }

    function updateFavoriteButton(button, movie) {
        const isFavorite = favoritesManager.isFavorite(movie.id);
        button.classList.toggle("is-favorite", isFavorite);
        button.textContent = isFavorite ? "♥" : "♡";
        button.setAttribute(
            "aria-label",
            getFavoriteAriaLabel(movie, isFavorite)
        );
    }

    function getFavoriteAriaLabel(movie, isFavorite) {
        if (currentLanguage === "es-ES") {
            return isFavorite ? `Quitar ${movie.title} de favoritos` : `Agregar ${movie.title} a favoritos`;
        }

        return isFavorite ? `Remove ${movie.title} from favorites` : `Add ${movie.title} to favorites`;
    }

    function createPosterContent(movie) {
        if (movie.poster_path !== null) {
            const image = document.createElement("img");
            image.src = IMAGE_BASE_URL + movie.poster_path;
            image.alt = `${t("posterAlt")} ${movie.title}`;
            return image;
        }

        const placeholder = document.createElement("div");
        placeholder.classList.add("poster-placeholder");
        placeholder.textContent = t("posterUnavailable");
        return placeholder;
    }

    function getMainGenre(movie) {
        return movie.genre_names[0] || t("noGenre");
    }

    function getGenreText(movie) {
        return movie.genre_names.length > 0 ? movie.genre_names.join(" · ") : t("noGenre");
    }

    function getMovieYear(releaseDate) {
        return releaseDate ? releaseDate.slice(0, 4) : t("noDate");
    }

    function getFormattedRating(value) {
        return Number.isFinite(value) ? `★ ${value.toFixed(1)}` : `★ ${t("notAvailable")}`;
    }

    function formatVoteCount(value) {
        return Number.isFinite(value) ? value.toLocaleString(currentLanguage) : t("notAvailable");
    }

    updateInterfaceLanguage();
    loadMovies().catch((error) => {
        console.error("Error inesperado al iniciar CINEPULSE.", error);
        hideSpinner();
        showErrorState();
    });
})();
