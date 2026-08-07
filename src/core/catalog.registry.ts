import { documentaryPayloads } from "../data/documentaries.js";
import { seriesPayloads } from "../data/series.js";
import type { DocumentaryApiPayload } from "../dtos/documentary.dto.js";
import type { SeriesApiPayload } from "../dtos/series.dto.js";
import type { Documentary } from "../entities/documentary.entity.js";
import type { Movie } from "../entities/movie.entity.js";
import type { Series } from "../entities/series.entity.js";
import { mapDocumentaryDtosToEntities } from "../mappers/documentary.mapper.js";
import { mapSeriesDtosToEntities } from "../mappers/series.mapper.js";
import { DataCatalogManager } from "../repositories/data-catalog.manager.js";

export interface CatalogRegistry {
  movies: DataCatalogManager<Movie>;
  series: DataCatalogManager<Series>;
  documentaries: DataCatalogManager<Documentary>;
}

export function createCatalogRegistry(
  movies: readonly Movie[],
  seriesPayloadData: readonly SeriesApiPayload[] = seriesPayloads,
  documentaryPayloadData: readonly DocumentaryApiPayload[] = documentaryPayloads
): CatalogRegistry {
  return {
    movies: new DataCatalogManager<Movie>(movies),
    series: new DataCatalogManager<Series>(mapSeriesDtosToEntities(seriesPayloadData)),
    documentaries: new DataCatalogManager<Documentary>(
      mapDocumentaryDtosToEntities(documentaryPayloadData)
    )
  };
}
