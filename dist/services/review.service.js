import { delay, shouldFail } from "../utils/async.js";
const userReviews = [
    { movieId: 1, rating: 4.7 },
    { movieId: 2, rating: 4.4 },
    { movieId: 3, rating: 4.6 },
    { movieId: 4, rating: 4.8 },
    { movieId: 5, rating: 4.1 },
    { movieId: 6, rating: 4.5 },
    { movieId: 7, rating: 4.2 },
    { movieId: 8, rating: 4.9 }
];
export async function fetchUserReviews(options = {}) {
    await delay(1200);
    if (options.forceFailure === true || shouldFail(0.18)) {
        throw new Error("Reseñas: fallo simulado de infraestructura HTTP 503");
    }
    return userReviews.map((review) => ({ ...review }));
}
//# sourceMappingURL=review.service.js.map