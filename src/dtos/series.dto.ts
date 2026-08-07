export interface SeriesDto {
  id: unknown;
  title: unknown;
  genre: unknown;
  year: unknown;
  seasons: unknown;
  episodes: unknown;
  status: unknown;
  description: unknown;
}

export type SeriesApiPayload = Partial<SeriesDto>;
