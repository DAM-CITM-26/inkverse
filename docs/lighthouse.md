# Revisión Lighthouse (Sprint 3)

**Fecha:** 17 de diciembre de 2026
**Herramienta:** Lighthouse 13.6.0 desde Chrome DevTools, modo *Navigation*, dispositivo *Mobile*.
**Categorías:** Accesibilidad y Rendimiento.
**Informes completos:** carpeta [`lighthouse/`](lighthouse/), con un HTML por página que se abre en el navegador.

> **Importante:** las auditorías se hicieron sobre el **servidor de desarrollo** (`http://localhost:5173/inkverse/`, `npm run dev`), no sobre la versión desplegada, y con una extensión de Chrome activa.
> - Los resultados de **Accesibilidad** son válidos: dependen del HTML y del CSS, que son los mismos en desarrollo y en producción.
> - Los resultados de **Rendimiento** **no son representativos**. En desarrollo, Vite sirve el JavaScript sin minificar (~12 MB por página) y la extensión añade scripts propios. Para medir el rendimiento real hay que repetir la auditoría sobre https://dam-citm-26.github.io/inkverse/ en una ventana de incógnito.

## Resumen de puntuaciones

| Página | Ruta | Accesibilidad | Rendimiento* | Informe |
|---|---|---|---|---|
| Home | `/#/` | 96 | 88 | [HomePage.html](lighthouse/HomePage.html) |
| Discover | `/#/discover` | 100 | 64 | [Discover.html](lighthouse/Discover.html) |
| My Library | `/#/library` | 98 | 73 | [Library.html](lighthouse/Library.html) |
| My Universes | `/#/universes` | 95 | 99 | [Universes.html](lighthouse/Universes.html) |
| Universe | `/#/universe/Q6095696` (Dune) | 93 | 74 | [UniversePage.html](lighthouse/UniversePage.html) |
| Work | `/#/work/wd-Q190192` (Dune) | 96 | 74 | [WorkPage.html](lighthouse/WorkPage.html) |
| Profile | `/#/profile` | 100 | 73 | [Profile.html](lighthouse/Profile.html) |

\* Medido en el servidor de desarrollo (ver la nota de arriba).

## Accesibilidad

Problemas ordenados por impacto.

### 1. Contraste de color insuficiente

| Dónde | Elemento | Contraste | Mínimo | Origen |
|---|---|---|---|---|
| Home (y cualquier reseña con spoilers) | Texto del aviso anti-spoiler (`<strong>`) | **2.72:1** (#F4E8D1 sobre #DD6E2D, 12px negrita) | 4.5:1 | `src/components/molecules/ReviewCard.module.css` (`.spoiler` y `.spoilerHeading`) |
| Work | Pestañas «Details» y «Cast» (`span.work-page__tab`) | **1.42:1** (#27122F sobre #52205F, 12px) | 4.5:1 | `src/pages/WorkPage.css:198` (`.work-page__tab`) y `src/pages/WorkPage.jsx:254-255` |

### 2. Imágenes sin texto alternativo

| Dónde | Elemento | Causa | Origen |
|---|---|---|---|
| Universe (Dune) | 2 portadas (`img`) de películas | `work.title` llega como `null` desde la API, así que `alt={work.title}` no se pinta | `src/components/molecules/WorkCard.jsx:26-30` |

Por la misma causa, esas tarjetas tienen el nombre accesible «Ver detalles de null» (ver el punto 3).

### 3. El nombre accesible no coincide con el texto visible (`label-content-name-mismatch`)

Los enlaces de tarjeta tienen un `aria-label` que sustituye al texto visible: el nombre accesible no incluye el texto que se ve (por ejemplo, el número de la tarjeta). Además, el texto está en español («Ver detalles de…») cuando la interfaz debe estar en inglés.

| Dónde | aria-label actual | Origen |
|---|---|---|
| Discover y Universe | `Ver detalles de ${work.title}` (13 en Universe, 3 en Discover) | `src/components/molecules/WorkCard.jsx:57` |
| Home y Discover | `Open ${title}` | `src/components/molecules/StatusCard.jsx:10`, `src/components/molecules/WorkResultCard.jsx:35` |
| Discover y My Universes | `Open ${title} universe` | `src/components/molecules/UniverseCard.jsx:16`, `src/components/molecules/FeaturedUniverse.jsx:47` |

### 4. Estructura de la página

| Dónde | Problema | Origen |
|---|---|---|
| My Library | La página no tiene un elemento `<main>` (`landmark-one-main`) | `src/pages/LibraryPage.jsx:40` (`<div className="library-page">`) |
| My Universes | La página no tiene un elemento `<main>` | `src/pages/MyUniversesPage.jsx:11` (`<div className={styles.page}>`) |
| My Universes | Orden de encabezados incorrecto: se salta de `h1` a `h3` (`heading-order`) | `src/components/molecules/UniverseCard.jsx:27` (`<h3 className="card__title">`) |

Discover y Profile no tienen ningún problema de accesibilidad (100).

## Rendimiento

> Estos datos son del servidor de desarrollo y sirven solo como orientación.

| Métrica | Home | Discover | Library | Universes | Universe | Work | Profile |
|---|---|---|---|---|---|---|---|
| FCP | 1.4 s | 1.4 s | 1.4 s | 1.4 s | 1.4 s | 1.4 s | 1.4 s |
| LCP | 1.4 s | 69.3 s | 66.5 s | 1.4 s | 66.7 s | 65.5 s | 65.3 s |
| TBT | 50 ms | 380 ms | 110 ms | 100 ms | 90 ms | 90 ms | 130 ms |
| CLS | 0.086 | 0.034 | 0 | 0 | 0 | 0 | 0.016 |
| Speed Index | 10.8 s | 3.7 s | 3.3 s | 1.4 s | 1.7 s | 2.2 s | 2.8 s |

Problemas detectados:

1. **JavaScript sin minificar y no usado** (~8.9 MB y ~1 MB): es propio del modo desarrollo. En `npm run build` Vite minifica el código, así que hay que comprobarlo en la versión desplegada.
2. **Fuentes de Google que bloquean el renderizado** (ahorro estimado de 540-660 ms en todas las páginas): `fonts.googleapis.com/css2?family=DM+Serif+Display&family=Google+Sans+Flex`.
3. **Imágenes de portada grandes** (ahorro estimado de 63-513 KiB por página): las portadas de Wikipedia se cargan a tamaño original (`thumbnail_unscaled`) para mostrarlas pequeñas.
4. **Caché de las imágenes externas** (ahorro estimado de 67-674 KiB): las portadas de `upload.wikimedia.org` tienen una caché corta. Depende de Wikimedia, no de nosotros.
5. **LCP muy alto (~65 s) en las páginas que cargan datos de la API**: hay que confirmarlo en producción antes de sacar conclusiones.

## Qué arreglaremos en `s3-corregir-problemas-accesibilidad`

- [ ] **Contraste del aviso anti-spoiler:** oscurecer el fondo naranja o usar texto oscuro para llegar a 4.5:1 (`ReviewCard.module.css`).
- [ ] **Contraste de las pestañas de WorkPage:** cambiar el color del texto de `.work-page__tab` (`WorkPage.css:198`).
- [ ] **Texto alternativo:** que `WorkCard` no deje la imagen sin `alt` ni el enlace con «null» cuando falta el título.
- [ ] **Nombres accesibles:** revisar los `aria-label` de WorkCard, StatusCard, WorkResultCard, UniverseCard y FeaturedUniverse para que incluyan el texto visible (o quitarlos si el texto ya es suficiente), y pasarlos a inglés.
- [ ] **Estructura:** usar `<main>` en LibraryPage y MyUniversesPage, y corregir el orden de encabezados de My Universes.
- [ ] **Navegación con teclado:** comprobar manualmente con Tab que todos los controles se ven al recibir el foco (Lighthouse no lo puntúa).
- [ ] **Volver a ejecutar Lighthouse** y añadir los nuevos resultados a este documento.

### Pendiente para el equipo (rendimiento)

- Repetir la auditoría de Rendimiento sobre la versión desplegada (https://dam-citm-26.github.io/inkverse/), en incógnito.
- Valorar si cargar las fuentes de otra forma (por ejemplo, con `preconnect`) para reducir el bloqueo del renderizado.
- Valorar pedir a la API miniaturas más pequeñas en lugar de `thumbnail_unscaled`.
