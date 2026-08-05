import { clampNumber, sanitizePositiveId } from "./sanitize.js";
export function mapReviewDtoToEntity(dto) {
    return {
        movieId: sanitizePositiveId(dto.movieId, 1),
        rating: clampNumber(dto.rating, 0, 5, 0)
    };
}
export function mapReviewDtosToEntities(dtos) {
    return dtos.map((dto) => mapReviewDtoToEntity(dto));
}
//# sourceMappingURL=review.mapper.js.map