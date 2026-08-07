# CineAsync Resiliente

## Descripción

CineAsync Resiliente es una plataforma cinematográfica construida con HTML5,
CSS3, módulos ES y TypeScript estricto. El proyecto evolucionó desde una versión
funcional en JavaScript hacia una arquitectura por capas con DTOs, mappers y
entidades limpias, conservando el catálogo de películas, filtros por género,
servicios concurrentes, fallbacks visuales, caché privado por clausuras y
protección contra estados de carrera.

La aplicación está preparada para continuar funcionando cuando fallan servicios
secundarios como Reseñas o Anuncios. El Catálogo es el servicio crítico.

## Tecnologías utilizadas

- HTML5 semántico.
- CSS3 responsive.
- TypeScript con configuración estricta.
- ECMAScript Modules con `import` y `export`.
- Promesas, `async` / `await` y `setTimeout`.
- `Promise.allSettled`.
- DTOs para respuestas crudas de servicios.
- Mappers puros para saneamiento y adaptación.
- Entidades tipadas para estado y renderizado.
- Manipulación segura del DOM con validación de elementos requeridos.

## Configuración TypeScript

El archivo `tsconfig.json` usa una configuración estricta para navegador:

- `strict: true`
- `noImplicitAny: true`
- `noEmitOnError: true`
- `noUncheckedIndexedAccess: true`
- `exactOptionalPropertyTypes: true`
- `rootDir: ./src`
- `outDir: ./dist`

No se usan `any`, `@ts-ignore`, `@ts-nocheck` ni reglas estrictas desactivadas.

## Arquitectura por capas

El flujo principal es:

```text
Servicio -> DTO -> Mapper -> Entidad -> UI
```

Los servicios retornan DTOs potencialmente inseguros:

- `MovieDto`
- `ReviewDto`
- `AdDto`

Los mappers convierten esos DTOs a entidades limpias:

- `Movie`
- `Review`
- `PromotionalAd`

Los mappers son funciones puras: no modifican los objetos originales, no acceden
al DOM y no dependen de variables globales. Además limpian espacios, validan
números, evitan `NaN`, limitan calificaciones entre 0 y 5, validan IDs positivos
y proporcionan textos seguros cuando faltan datos.

## Promise.allSettled

La carga principal se coordina desde `src/core/orchestrator.ts` usando
`Promise.allSettled` para ejecutar en paralelo:

- `fetchMovieCatalog()`
- `fetchUserReviews()`
- `fetchPromotionalAds()`

Cada resultado se maneja por separado como `fulfilled` o `rejected`. Si fallan
Reseñas o Anuncios, el catálogo continúa visible y los filtros siguen
funcionando. Si falla el Catálogo, la interfaz muestra un error claro y no
intenta renderizar películas inexistentes.

El orquestador conserva los mensajes de consola, `console.table`,
`console.error` y la medición de tiempo.

## Caché mediante clausuras

El archivo `src/cache/movie-filter.cache.ts` exporta `createMovieFilterCache()`.
Dentro de esa función existe un `Record<string, Movie[]>` privado que no se
expone en `window`, no es global y no se exporta.

La primera consulta de un género espera una promesa simulada de 700 a 1000 ms y
guarda el resultado. La segunda consulta del mismo género retorna desde el caché
privado sin repetir la espera.

## Protección contra estados de carrera

`src/main.ts` usa identificadores incrementales:

- `reloadRequestId` para la recarga general de servicios.
- `filterRequestId` para filtros por género.

Cuando una respuesta antigua llega después de una interacción más reciente, se
ignora y se registra en consola:

```text
[CARRERA] Respuesta obsoleta ignorada
```

Esto evita que una respuesta atrasada sobrescriba el DOM con datos obsoletos.

## Estructura de carpetas

```text
/
├── index.html
├── README.md
├── GUIÓN-SCREENCAST.md
├── package.json
├── package-lock.json
├── tsconfig.json
├── css/
│   └── styles.css
├── src/
│   ├── main.ts
│   ├── cache/
│   │   └── movie-filter.cache.ts
│   ├── core/
│   │   └── cinema.orchestrator.ts
│   ├── data/
│   │   └── movies.ts
│   ├── dtos/
│   │   ├── movie.dto.ts
│   │   ├── review.dto.ts
│   │   └── ad.dto.ts
│   ├── entities/
│   │   ├── movie.entity.ts
│   │   ├── review.entity.ts
│   │   └── ad.entity.ts
│   ├── mappers/
│   │   ├── movie.mapper.ts
│   │   ├── review.mapper.ts
│   │   ├── ad.mapper.ts
│   │   └── sanitize.ts
│   ├── services/
│   │   ├── movie.service.ts
│   │   ├── review.service.ts
│   │   └── ad.service.ts
│   ├── ui/
│   │   └── render.ts
│   └── utils/
│       └── async.ts
└── dist/
    └── archivos JavaScript generados por TypeScript
```

La carpeta `dist/` se mantiene porque `index.html` carga
`./dist/main.js` durante la demostración.

## Comandos

Instalar dependencias:

```bash
npm install
```

Verificar TypeScript sin emitir archivos:

```bash
npm run check
```

Compilar a `dist/`:

```bash
npm run build
```

Validar directamente con el compilador:

```bash
npx tsc
```

## Ejecución con Live Server

1. Abrir la carpeta del proyecto en Visual Studio Code.
2. Instalar la extensión Live Server si no está instalada.
3. Ejecutar `npm install`.
4. Ejecutar `npm run build`.
5. Hacer clic derecho sobre `index.html`.
6. Seleccionar `Open with Live Server`.
7. Abrir DevTools para observar la consola.

Los módulos ESM no deben ejecutarse abriendo `index.html` directamente con
`file://`, porque el navegador puede bloquear las importaciones entre archivos.

## Ejecución alternativa con Python

Desde la raíz del proyecto:

```bash
python -m http.server 5500
```

Luego abrir:

```text
http://localhost:5500
```

## Forzar un fallo

1. Abrir la aplicación en el navegador.
2. Marcar `Forzar fallo de Reseñas` o `Forzar fallo de Anuncios`.
3. Presionar `Recargar servicios`.
4. Verificar que el estado del servicio cambie a fallido.
5. Confirmar que el catálogo sigue visible.
6. Revisar en consola el `console.error` con el error simulado HTTP 503.

Si fallan Reseñas, las tarjetas muestran `Sin reseñas`. Si falla Anuncios, la
sección promocional se oculta.

## Comprobar el caché

1. Cargar la aplicación.
2. Hacer clic en un género, por ejemplo `Acción`.
3. La interfaz muestra `Resultado obtenido mediante promesa`.
4. La consola muestra:

```text
[PROMESA] Simulando consulta asíncrona para: Acción
```

5. Hacer clic en otro género.
6. Volver a hacer clic en `Acción`.
7. La interfaz muestra `Resultado obtenido desde el cache privado`.
8. La consola muestra:

```text
[CACHÉ] Resultado reutilizado para: Acción
```

## Procedimiento para demostrar cero errores

Ejecutar desde la raíz del proyecto:

```bash
node -v
npm -v
npm install
npm run check
npm run build
npx tsc
```

Los comandos `npm run check`, `npm run build` y `npx tsc` deben finalizar sin
errores de TypeScript. Después, confirmar que `index.html` contiene:

```html
<script type="module" src="./dist/main.js"></script>
```

## Tarea 4: Repositorio genérico de datos

La Tarea 4 agrega una arquitectura de repositorio genérico para administrar
contenidos cinematográficos con una sola clase reutilizable:

```ts
export class DataCatalogManager<T extends { id: string | number }>
```

El repositorio se encuentra en `src/repositories/data-catalog.manager.ts` y usa
un `Map<T["id"], T>` privado. La política definida para `add` es reemplazar de
forma explícita el registro completo cuando llega otro elemento con el mismo
`id`.

La misma clase se instancia para:

- `DataCatalogManager<Movie>`
- `DataCatalogManager<Series>`
- `DataCatalogManager<Documentary>`

No se agregaron repositorios especializados por entidad.

## Utility Types empleados

Los tipos reutilizables están en `src/types/catalog.types.ts`:

```ts
export type CatalogUpdate<T extends { id: string | number }> =
  Partial<Omit<T, "id">>;

export type CatalogIdentity<T extends { id: string | number }> =
  Pick<T, "id">;

export type CatalogProjection<T, K extends keyof T> =
  Pick<T, K>;
```

Uso concreto:

- `Partial<T>` modela payloads incompletos como `MovieApiPayload`,
  `SeriesApiPayload` y `DocumentaryApiPayload`.
- `Omit<T, "id">` evita que `update` modifique identificadores.
- `Pick<T, K>` permite proyecciones tipadas mediante `select`.
- `Partial<Omit<T, "id">>` define actualizaciones parciales seguras en
  `CatalogUpdate<T>`.

## Movie, Series y Documentary

Las entidades de catálogo comparten el contrato base `CatalogContent`:

```ts
export interface CatalogContent {
  id: string | number;
  title: string;
  genre: string;
  year: number;
}
```

`Movie`, `Series` y `Documentary` extienden ese contrato y son administradas por
`DataCatalogManager<T>`.

## Flujo DTO a UI

El flujo actualizado es:

```text
DTO parcial o payload crudo
        ↓
Mapper y saneamiento
        ↓
Entidad completa
        ↓
DataCatalogManager<T>
        ↓
Estado de aplicación
        ↓
Renderizado de interfaz
```

`src/main.ts` conserva el caché privado, filtros por género, protección contra
estados de carrera, fallbacks y carga concurrente previa. Después de obtener las
películas saneadas desde el orquestador, crea el `CatalogRegistry` y usa
`registry.movies.getAll()` para alimentar la interfaz.

## Estructura nueva de carpetas y archivos

```text
src/
├── core/
│   └── catalog.registry.ts
├── data/
│   ├── documentaries.ts
│   └── series.ts
├── dtos/
│   ├── documentary.dto.ts
│   └── series.dto.ts
├── entities/
│   ├── catalog-content.entity.ts
│   ├── documentary.entity.ts
│   └── series.entity.ts
├── mappers/
│   ├── documentary.mapper.ts
│   └── series.mapper.ts
├── repositories/
│   └── data-catalog.manager.ts
└── types/
    └── catalog.types.ts

docs/
└── reporte-tecnico-tarea-4.md
```

## Comandos de validación de Tarea 4

En PowerShell, desde la raíz del proyecto:

```powershell
npm run check
npm run build
npx.cmd tsc
$LASTEXITCODE
```

Si aparece el problema de comillas en `PATH`, limpiar solamente la sesión actual:

```powershell
$env:Path = $env:Path.Replace('"', '')
```

Después repetir los comandos.

## Fuente para PDF

`docs/reporte-tecnico-tarea-4.md` es la fuente técnica preparada para convertir
posteriormente a PDF. Incluye portada textual, matriz `interface` frente a
`type`, matriz de utility types, diagrama Mermaid, diagrama ASCII, explicación
de payloads corruptos y el marcador para insertar la captura real de
`npx.cmd tsc` con código de salida `0`.
