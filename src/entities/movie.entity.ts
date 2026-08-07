import type { CatalogContent } from "./catalog-content.entity.js";

export interface Movie extends CatalogContent {
  id: number;
  title: string;
  genre: string;
  year: number;
  duration: string;
  director: string;
  description: string;
}
