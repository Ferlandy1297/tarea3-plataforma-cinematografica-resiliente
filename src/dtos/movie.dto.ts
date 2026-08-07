export interface MovieDto {
  id: unknown;
  title: unknown;
  genre: unknown;
  year: unknown;
  duration: unknown;
  director: unknown;
  description: unknown;
}

export type MovieApiPayload = Partial<MovieDto>;
