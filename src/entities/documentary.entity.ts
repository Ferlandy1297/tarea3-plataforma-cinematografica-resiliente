import type { CatalogContent } from "./catalog-content.entity.js";

export interface Documentary extends CatalogContent {
  id: string | number;
  duration: string;
  subject: string;
  narrator: string;
  description: string;
}
