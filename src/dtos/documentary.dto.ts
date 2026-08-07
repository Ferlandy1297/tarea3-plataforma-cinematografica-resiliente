export interface DocumentaryDto {
  id: unknown;
  title: unknown;
  genre: unknown;
  year: unknown;
  duration: unknown;
  subject: unknown;
  narrator: unknown;
  description: unknown;
}

export type DocumentaryApiPayload = Partial<DocumentaryDto>;
