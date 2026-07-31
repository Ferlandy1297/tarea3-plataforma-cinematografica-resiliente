# CineAsync Resiliente

## Descripción

CineAsync Resiliente es una plataforma cinematográfica construida con HTML5,
CSS3 y JavaScript moderno. La aplicación muestra un catálogo de películas,
calificaciones de usuarios, filtros por género y un anuncio promocional. La
carga se realiza con servicios backend simulados y una arquitectura modular
basada en ECMAScript Modules.

La aplicación está preparada para continuar funcionando cuando fallan servicios
secundarios como Reseñas o Anuncios. El Catálogo es el servicio crítico.

## Tecnologías utilizadas

- HTML5 semántico.
- CSS3 responsive.
- JavaScript moderno.
- ECMAScript Modules con `import` y `export`.
- Promesas, `async` / `await` y `setTimeout`.
- `Promise.allSettled`.
- Manipulación segura del DOM con `createElement`, `textContent`,
  `append`, `replaceChildren` y `DocumentFragment`.

## Promise.allSettled

La carga principal se coordina desde `js/core/orchestrator.js` usando:

```javascript
const results = await Promise.allSettled([
  fetchMovieCatalog(),
  fetchUserReviews(),
  fetchPromotionalAds()
]);
```

`Promise.allSettled` permite esperar los tres servicios concurrentes sin
detener toda la carga cuando uno falla. Cada resultado se revisa por separado
con `result.status === "fulfilled"` o `result.status === "rejected"`.

Por eso, si fallan Reseñas o Anuncios, el catálogo continúa visible y los
filtros siguen funcionando. Si falla el Catálogo, la interfaz muestra un error
claro y no intenta renderizar películas inexistentes.

## Caché mediante clausuras

El archivo `js/cache/movieFilterCache.js` exporta la función constructora:

```javascript
createMovieFilterCache()
```

Dentro de esa funcion existe una variable privada:

```javascript
const cache = {};
```

Esa variable no está en `window`, no es global y no se exporta. Solo puede ser
usada por el método asíncrono `filterByGenre(movies, genre)`, gracias a la
clausura.

La primera consulta de un genero espera una promesa simulada de 700 a 1000 ms y
guarda el resultado. La segunda consulta del mismo genero retorna desde el cache
privado sin repetir la espera.

## Proteccion contra estados de carrera

`js/main.js` usa identificadores incrementales:

- `reloadRequestId` para la recarga general de servicios.
- `filterRequestId` para filtros por genero.

Cuando una respuesta antigua llega despues de una interaccion mas reciente, se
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
├── css/
│   └── styles.css
└── js/
    ├── main.js
    ├── data/
    │   └── movies.js
    ├── services/
    │   ├── movieService.js
    │   ├── reviewService.js
    │   └── adService.js
    ├── core/
    │   └── orchestrator.js
    ├── cache/
    │   └── movieFilterCache.js
    ├── ui/
    │   └── render.js
    └── utils/
        └── async.js
```

## Ejecucion con Live Server

1. Abrir la carpeta del proyecto en Visual Studio Code.
2. Instalar la extension Live Server si no esta instalada.
3. Hacer clic derecho sobre `index.html`.
4. Seleccionar `Open with Live Server`.
5. Abrir DevTools para observar la consola.

Los modulos ESM no deben ejecutarse abriendo `index.html` directamente con
`file://`, porque el navegador puede bloquear las importaciones entre archivos.

## Ejecucion alternativa con Python

Desde la raiz del proyecto:

```bash
python -m http.server 5500
```

Luego abrir:

```text
http://localhost:5500
```

## Forzar un fallo

1. Abrir la aplicacion en el navegador.
2. Marcar `Forzar fallo de Reseñas` o `Forzar fallo de Anuncios`.
3. Presionar `Recargar servicios`.
4. Verificar que el estado del servicio cambie a fallido.
5. Confirmar que el catálogo sigue visible.
6. Revisar en consola el `console.error` con el error simulado HTTP 503.

Si fallan Reseñas, las tarjetas muestran `Sin reseñas`. Si falla Anuncios, la
seccion promocional se oculta.

## Comprobar el cache

1. Cargar la aplicacion.
2. Hacer clic en un género, por ejemplo `Acción`.
3. La interfaz muestra `Resultado obtenido mediante promesa`.
4. La consola muestra:

```text
[PROMESA] Simulando consulta asíncrona para: Acción
```

5. Hacer clic en otro genero.
6. Volver a hacer clic en `Acción`.
7. La interfaz muestra `Resultado obtenido desde el cache privado`.
8. La consola muestra:

```text
[CACHÉ] Resultado reutilizado para: Acción
```

## Comprobar Promise.allSettled

Abrir `js/core/orchestrator.js` y ubicar la funcion `loadCinemaServices`.
Alli se ejecutan simultaneamente:

- `fetchMovieCatalog()`
- `fetchUserReviews()`
- `fetchPromotionalAds()`

La consola muestra un grupo de carga, el tiempo total y una tabla con el estado
`fulfilled` o `rejected` de cada servicio.

## Comandos sugeridos para subir a GitHub

```bash
git init
git add .
git commit -m "Implementa plataforma cinematográfica asíncrona resiliente"
git branch -M main
git remote add origin https://github.com/USUARIO/NOMBRE-REPOSITORIO.git
git push -u origin main
```

Si el repositorio ya existe localmente, usar:

```bash
git status
git add .
git commit -m "Implementa arquitectura ESM y servicios resilientes"
git push
```
