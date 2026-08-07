import type { CatalogContent } from "./catalog-content.entity.js";

export type SeriesStatus = "ongoing" | "completed" | "cancelled";

export interface Series extends CatalogContent {
  id: string | number;
  seasons: number;
  episodes: number;
  status: SeriesStatus;
  description: string;
}
