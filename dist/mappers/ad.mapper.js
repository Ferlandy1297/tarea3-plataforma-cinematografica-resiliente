import { sanitizeText } from "./sanitize.js";
export function mapAdDtoToEntity(dto) {
    return {
        title: sanitizeText(dto.title, "Promocion no disponible"),
        description: sanitizeText(dto.description, "No hay descripcion de promocion."),
        code: sanitizeText(dto.code, "SIN-CODIGO")
    };
}
//# sourceMappingURL=ad.mapper.js.map