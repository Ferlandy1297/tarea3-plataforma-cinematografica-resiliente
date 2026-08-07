# Portada

Universidad: ______________________________

Curso: ______________________________

Estudiante: ______________________________

Carne: ______________________________

Catedratico: ______________________________

Fecha: ______________________________

# Arquitectura del Repositorio Generico de Datos y Matriz de Tipado

## Introduccion

La Tarea 4 extiende la plataforma cinematografica asincrona resiliente con una capa generica de repositorio en memoria. La aplicacion conserva los servicios concurrentes, `Promise.allSettled`, DTO, mappers, entidades limpias, cache privado, filtros por genero, fallbacks y proteccion contra estados de carrera heredados del laboratorio anterior.

El nuevo diseno agrega una clase reutilizable capaz de administrar peliculas, series y documentales sin duplicar repositorios por entidad. Tambien formaliza una matriz de tipado con `Partial<T>`, `Pick<T, K>` y `Omit<T, K>`.

## Objetivo general

Extender la plataforma cinematografica mediante una arquitectura de repositorio generico y una matriz de tipado estricta que permita manejar entidades heterogeneas con una sola clase reusable.

## Objetivos especificos

- Crear `DataCatalogManager<T extends { id: string | number }>` como repositorio generico.
- Administrar `Movie`, `Series` y `Documentary` mediante la misma clase.
- Usar `Partial<T>`, `Pick<T, K>` y `Omit<T, K>` en contratos reales del codigo.
- Procesar payloads externos incompletos, nulos o corruptos mediante mappers puros.
- Mantener compilacion TypeScript estricta sin errores.

## DataCatalogManager<T>

`DataCatalogManager<T>` esta implementado en `src/repositories/data-catalog.manager.ts`. Usa un `Map<T["id"], T>` privado para almacenar registros por identificador y expone operaciones de lectura, busqueda, reemplazo, eliminacion, actualizacion parcial y proyeccion.

Firma principal:

```ts
export class DataCatalogManager<T extends { id: string | number }>
```

Metodos principales:

- `constructor(initialItems?: readonly T[])`
- `get size(): number`
- `getAll(): T[]`
- `getById(id: T["id"]): T | undefined`
- `add(item: T): T`
- `addMany(items: readonly T[]): T[]`
- `replaceAll(items: readonly T[]): void`
- `remove(id: T["id"]): boolean`
- `filter(predicate: (item: Readonly<T>) => boolean): T[]`
- `findBy<K extends keyof T>(field: K, value: T[K]): T[]`
- `update(id: T["id"], changes: CatalogUpdate<T>): T | undefined`
- `select<K extends keyof T>(keys: readonly K[]): Array<CatalogProjection<T, K>>`

La politica de `add` ante un `id` existente es reemplazar explicitamente el registro completo. Esta regla es uniforme para peliculas, series y documentales.

## Restriccion generica

La restriccion `T extends { id: string | number }` exige que toda entidad administrada tenga un identificador valido. Esto permite que el repositorio construya `Map<T["id"], T>` sin conocer de antemano si la entidad usa `number` o `string | number`.

En el proyecto:

- `Movie` usa `id: number`.
- `Series` usa `id: string | number`.
- `Documentary` usa `id: string | number`.

## Una sola clase para tres entidades

`src/core/catalog.registry.ts` crea tres instancias tipadas:

```ts
movies: new DataCatalogManager<Movie>(movies)
series: new DataCatalogManager<Series>(mapSeriesDtosToEntities(seriesPayloadData))
documentaries: new DataCatalogManager<Documentary>(mapDocumentaryDtosToEntities(documentaryPayloadData))
```

No existen repositorios especializados como `MovieRepository`, `SeriesRepository` o `DocumentaryRepository`. La diferencia de comportamiento se obtiene por el tipo generico `T`, no por duplicacion de clases.

## Cuadro comparativo: interface frente a type

| Criterio | interface | type | Aplicacion concreta en el proyecto | Justificacion tecnica |
|---|---|---|---|---|
| Extension | Permite `extends` entre contratos de objetos. | Puede componer con intersecciones, pero no expresa contratos extensibles igual de claro. | `Movie`, `Series` y `Documentary` extienden `CatalogContent`. | Las entidades son contratos abiertos y extensibles. |
| Declaracion fusionable | Puede fusionarse si se declara mas de una vez. | No permite fusion declarativa. | DTO y entidades se mantienen como interfaces. | Facilita evolucion de contratos de objeto sin cambiar su naturaleza. |
| Uniones | No define uniones literales directamente. | Define uniones con claridad. | `SeriesStatus = "ongoing" | "completed" | "cancelled"`. | El estado de serie es un conjunto cerrado de valores. |
| Utility Types | Puede ser entrada de utility types. | Expresa el resultado derivado. | `CatalogUpdate<T>`, `CatalogIdentity<T>`, `CatalogProjection<T, K>`. | Las transformaciones de tipos son alias derivados. |
| Contratos DTO | Adecuada para estructuras externas de objeto. | Menos apropiado si el contrato debe extenderse. | `MovieDto`, `SeriesDto`, `DocumentaryDto`. | Los DTO representan objetos externos con campos `unknown`. |
| Entidades | Adecuada para contratos del dominio. | Util en alias compuestos. | `CatalogContent`, `Movie`, `Series`, `Documentary`. | El dominio necesita contratos legibles y extensibles. |
| Actualizaciones parciales | No evita por si sola modificar `id`. | Combina `Partial` y `Omit`. | `CatalogUpdate<T> = Partial<Omit<T, "id">>`. | La actualizacion acepta campos parciales excepto el identificador. |
| Proyecciones | No modela seleccion dinamica de llaves. | Usa `Pick<T, K>`. | `CatalogProjection<T, K> = Pick<T, K>`. | `select` devuelve objetos con solo las llaves solicitadas. |

## Matriz de Utility Types

| Utility Type | Archivo donde se usa | Problema que resuelve | Ejemplo del proyecto |
|---|---|---|---|
| `Partial<T>` | `src/dtos/movie.dto.ts`, `src/dtos/series.dto.ts`, `src/dtos/documentary.dto.ts` | Representa payloads externos incompletos. | `export type MovieApiPayload = Partial<MovieDto>;` |
| `Pick<T, K>` | `src/types/catalog.types.ts`, `src/repositories/data-catalog.manager.ts` | Modela identidades y proyecciones tipadas. | `CatalogProjection<T, K> = Pick<T, K>` |
| `Omit<T, K>` | `src/types/catalog.types.ts`, `src/repositories/data-catalog.manager.ts` | Excluye campos que no deben actualizarse. | `Omit<T, "id">` |
| `Partial<Omit<T, "id">>` | `src/types/catalog.types.ts` | Permite cambios parciales sin modificar el identificador. | `CatalogUpdate<T>` usado por `update`. |

## Flujo conceptual

```mermaid
flowchart TD
  A[API o payload crudo] --> B[DTO parcial]
  B --> C[Mapper y saneamiento]
  C --> D[Entidad completa]
  D --> E[DataCatalogManager<T>]
  E --> F[Estado de aplicacion]
  F --> G[Renderizado de interfaz]
```

Version textual:

```text
API o payload crudo
        |
        v
DTO parcial
        |
        v
Mapper y saneamiento
        |
        v
Entidad completa
        |
        v
DataCatalogManager<T>
        |
        v
Estado de aplicacion
        |
        v
Renderizado de interfaz
```

## Payloads corruptos y valores por defecto

Los archivos `src/data/series.ts` y `src/data/documentaries.ts` contienen payloads validos y corruptos intencionales. Los DTO usan `unknown`, por lo que valores como `null`, textos vacios, numeros invalidos o estados no permitidos deben validarse antes de usarse.

Los mappers convierten `null` o `undefined` en objetos vacios seguros, saneando texto, numeros e identificadores. Si un campo falla, aplican valores por defecto como `Serie sin titulo`, `Documental sin titulo`, `Sin genero`, `Documental`, `Duracion no disponible` o el anio actual.

## Evidencia de uso polimorfico

En `src/main.ts` se ejecutan operaciones sobre tres entidades distintas usando la misma API:

```ts
const completedSeries: Series[] = registry.series.findBy("status", "completed");
const scienceDocumentaries: Documentary[] = registry.documentaries.findBy("genre", "Ciencia");
const recentMovies: Movie[] = registry.movies.filter((movie) => movie.year >= 2023);
```

Tambien se ejecuta una actualizacion parcial:

```ts
registry.series.update(firstSeries.id, {
  status: "completed"
});
```

Y una proyeccion tipada:

```ts
const movieSummaries = registry.movies.select(["id", "title", "genre"] as const);
```

## Evidencia de compilacion estricta

Comandos esperados:

```powershell
npm run check
npm run build
npx.cmd tsc
$LASTEXITCODE
```

Marcador para el reporte final:

[INSERTAR AQUI CAPTURA REAL DE npx.cmd tsc CON EXIT CODE 0]

No se inventa captura en este documento. La imagen debe agregarse posteriormente a partir de una ejecucion real.

## Conclusiones tecnicas

La Tarea 4 demuestra que una sola clase generica puede administrar varios tipos de contenido sin perder seguridad de tipos. La restriccion por `id` habilita almacenamiento uniforme, mientras que `Partial`, `Pick` y `Omit` resuelven problemas concretos de payloads incompletos, proyecciones y actualizaciones parciales.

El diseno mantiene la arquitectura previa del laboratorio: servicios concurrentes, fallbacks, cache privado y renderizado estable. El repositorio se integra como una capa de administracion de datos sin reemplazar la UI ni eliminar funcionalidades anteriores.

## Referencias internas

- `src/repositories/data-catalog.manager.ts`
- `src/types/catalog.types.ts`
- `src/entities/catalog-content.entity.ts`
- `src/entities/movie.entity.ts`
- `src/entities/series.entity.ts`
- `src/entities/documentary.entity.ts`
- `src/dtos/movie.dto.ts`
- `src/dtos/series.dto.ts`
- `src/dtos/documentary.dto.ts`
- `src/mappers/movie.mapper.ts`
- `src/mappers/series.mapper.ts`
- `src/mappers/documentary.mapper.ts`
- `src/core/catalog.registry.ts`
- `src/main.ts`
- `docs/reporte-tecnico-tarea-4.md`
