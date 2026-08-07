import { documentaryPayloads } from "../data/documentaries.js";
import { seriesPayloads } from "../data/series.js";
import { mapDocumentaryDtosToEntities } from "../mappers/documentary.mapper.js";
import { mapSeriesDtosToEntities } from "../mappers/series.mapper.js";
import { DataCatalogManager } from "../repositories/data-catalog.manager.js";
export function createCatalogRegistry(movies, seriesPayloadData = seriesPayloads, documentaryPayloadData = documentaryPayloads) {
    return {
        movies: new DataCatalogManager(movies),
        series: new DataCatalogManager(mapSeriesDtosToEntities(seriesPayloadData)),
        documentaries: new DataCatalogManager(mapDocumentaryDtosToEntities(documentaryPayloadData))
    };
}
//# sourceMappingURL=catalog.registry.js.map