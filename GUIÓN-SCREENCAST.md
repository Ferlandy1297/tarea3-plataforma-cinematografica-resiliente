# Guion tecnico para screencast

Duracion maxima sugerida: 5 minutos.

## 0:00 a 0:25 - Presentacion del proyecto

Abrir `index.html` con Live Server.

Acción:

- Mostrar la pagina principal.
- Señalar el encabezado, catálogo, filtros, estado de servicios, anuncio y
  controles de fallos.

Explicacion oral:

"Esta es CineAsync Resiliente, una plataforma cinematográfica hecha con HTML,
CSS y JavaScript moderno. La aplicación carga un catálogo crítico, reseñas y
anuncios como servicios backend simulados. Si un servicio secundario falla, el
catálogo continúa operativo."

Consola esperada:

- Grupo `Carga concurrente de servicios`.
- Tiempo total de servicios.
- Tabla con estados `fulfilled` o `rejected`.

## 0:25 a 1:10 - Estructura ESM

Abrir `js/main.js`.

Codigo a senalar:

- Imports desde `./cache/movie-filter.cache.js`.
- Imports desde `./core/cinema.orchestrator.js`.
- Imports desde `./ui/render.js`.

Abrir tambien `index.html`.

Codigo a senalar:

```html
<script type="module" src="./js/main.js"></script>
```

Explicacion oral:

"La aplicacion usa ECMAScript Modules oficiales. No se usa CommonJS, `require`
ni `module.exports`. Cada archivo tiene una responsabilidad: datos, servicios,
orquestacion, cache, renderizado y controlador principal."

## 1:10 a 2:00 - Promise.allSettled

Abrir `dist/core/cinema.orchestrator.js`.

Codigo a senalar:

- Funcion `loadCinemaServices`.
- Llamada a `Promise.allSettled`.
- Revision de `result.status`.
- `console.table` con el estado de cada servicio.

Acción:

- Recargar la pagina.
- Ver consola.

Explicacion oral:

"Los tres servicios se ejecutan en paralelo. Uso `Promise.allSettled` porque
necesito conocer el resultado individual de cada promesa. Si Reseñas o Anuncios
fallan, no se rompe la carga completa. El Catálogo se procesa como servicio
critico."

Consola esperada:

- `Iniciando carga con Promise.allSettled`.
- `Tiempo total de servicios`.
- Tabla con `catálogo`, `reseñas` y `anuncios`.

## 2:00 a 2:50 - Fallo forzado de Reseñas o Anuncios

Abrir la interfaz.

Acción:

- Marcar `Forzar fallo de Reseñas`.
- Presionar `Recargar servicios`.
- Mostrar que las tarjetas siguen visibles.
- Señalar que ahora dicen `Sin reseñas`.
- Desmarcar Reseñas, marcar `Forzar fallo de Anuncios`.
- Presionar `Recargar servicios`.
- Mostrar que el anuncio se oculta y el catálogo sigue funcionando.

Archivo a senalar:

- `dist/services/review.service.js`.
- `dist/services/ad.service.js`.

Codigo a senalar:

- `forceFailure`.
- `shouldFail`.
- `throw new Error(...)`.

Consola esperada:

- `console.error` con `Reseñas: fallo simulado de infraestructura HTTP 503`.
- O `Anuncios: fallo simulado de infraestructura HTTP 503`.

Explicacion oral:

"Los fallos secundarios estan controlados. La aplicacion registra el detalle
tecnico en consola y usa fallbacks en la interfaz sin lanzar excepciones no
controladas."

## 2:50 a 3:50 - Caché mediante clausuras

Abrir `dist/cache/movie-filter.cache.js`.

Codigo a senalar:

- Función `createMovieFilterCache`.
- Variable privada `const cache = {};`.
- Método asíncrono `filterByGenre`.
- Normalizacion con `genre.trim().toLowerCase()`.

Acción:

- En la interfaz hacer clic en `Acción`.
- Esperar el resultado.
- Hacer clic en `Drama`.
- Volver a hacer clic en `Acción`.

Consola esperada:

Primera vez:

```text
[PROMESA] Simulando consulta asíncrona para: Acción
```

Segunda vez:

```text
[CACHÉ] Resultado reutilizado para: Acción
```

Interfaz esperada:

- Primero muestra `Resultado obtenido mediante promesa`.
- Luego muestra `Resultado obtenido desde el cache privado`.

Explicacion oral:

"El cache esta encapsulado por una clausura. No es una variable global ni una
propiedad publica. La primera busqueda simula una consulta lenta y la segunda
retorna inmediatamente desde el objeto privado."

## 3:50 a 4:30 - Proteccion contra estados de carrera

Abrir `js/main.js`.

Codigo a senalar:

- `reloadRequestId`.
- `filterRequestId`.
- Comparaciones entre `requestId` y el identificador actual.
- Mensaje `[CARRERA] Respuesta obsoleta ignorada`.

Accion:

- Hacer clic rapidamente en varios filtros antes de que termine la espera de la
  primera consulta.
- Observar que solo queda renderizado el ultimo filtro seleccionado.

Consola esperada:

```text
[CARRERA] Respuesta obsoleta ignorada en filtro
```

Explicacion oral:

"Esta proteccion evita que una promesa antigua modifique el DOM despues de una
interacción más reciente. Se aplica tanto a filtros asíncronos como a la recarga
general de servicios."

## 4:30 a 4:55 - Conclusion

Acción:

- Volver a la interfaz.
- Mostrar catálogo, filtros, estados y anuncio.

Explicacion oral:

"La entrega cumple una arquitectura modular ESM, servicios concurrentes con
`Promise.allSettled`, fallbacks para servicios secundarios, caché asíncrono por
clausura y proteccion contra estados de carrera. La aplicacion puede ejecutarse
con Live Server o con `python -m http.server 5500`."
