import type { ReviewDto } from "../dtos/review.dto.js";
import type { Review } from "../entities/review.entity.js";
import { clampNumber, sanitizePositiveId } from "./sanitize.js";

export function mapReviewDtoToEntity(dto: ReviewDto): Review {
  return {
    movieId: sanitizePositiveId(dto.movieId, 1),
    rating: clampNumber(dto.rating, 0, 5, 0)
  };
}

export function mapReviewDtosToEntities(dtos: readonly ReviewDto[]): Review[] {
  return dtos.map((dto: ReviewDto) => mapReviewDtoToEntity(dto));
}
