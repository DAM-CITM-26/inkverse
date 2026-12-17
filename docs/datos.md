
# Modelo de datos

Inkverse combina datos locales de ejemplo en `src/data/` con resultados obtenidos de Wikidata, Open Library y TVmaze mediante `src/data/api.js`. Los datos personales de My Library se guardan en el navegador; no se envían a esas APIs.

| Conjunto | Fichero | Qué contiene |
|---|---|---|
| `UNIVERSOS` | `src/data/universos.json` | Sagas o mundos que agrupan varias obras |
| `OBRAS` | `src/data/obras.json` | Libros, películas y series |
| `CONTINUAR` | `src/data/continuar.json` | Obras empezadas y su progreso |
| `RESENAS` | `src/data/resenas.json` | Opiniones de usuarios sobre las obras |
| `LIBRARY` | `src/data/library.json` | Estado de cada obra en la biblioteca de la persona |

Los conjuntos que alimentan directamente los componentes pueden utilizar una estructura común con `id`, `type` y `props`. Esto permite identificar qué componente se debe mostrar y qué propiedades necesita.

## Cómo se relacionan

```text
UNIVERSOS ──(obras / universoId)── OBRAS
                                      ├──(obraId)── CONTINUAR
                                      └──(obraId)── RESENAS

OBRAS EXTERNAS ──(obraId)── LIBRARY
```

- Un universo tiene varias obras. La relación está en los dos sentidos: `UNIVERSOS.obras` lista los `id` de sus obras y cada obra guarda su `universoId`. Los dos tienen que coincidir.
- `CONTINUAR.obraId` y `RESENAS.obraId` apuntan a `OBRAS.id`.
- `id` identifica cada elemento dentro de su conjunto de datos.
- `type` indica qué componente debe renderizarse.
- `props` agrupa las propiedades que recibe ese componente.

## UNIVERSOS

**Fichero:** `src/data/universos.json` · **Qué representa:** una saga o mundo (Harry Potter, Dune…) que reúne sus libros, películas y series.

| Propiedad | Tipo | Ejemplo | Qué es |
|---|---|---|---|
| `id` | número | `2` | Identificador único |
| `name` | texto | `Harry Potter` | Nombre del universo |
| `title`| texto | `Harry Potter` | Título del universo en su idioma original |
| `author`| texto | `J.K. Rowling` | Nombre del autor del universo |
| `description` | texto | `"El mundo mágico en papel, en el cine y en la escena."` | Frase que lo presenta |
| `color` | texto (hex) | `"#4B3A8C"` | Color propio del universo |
| `cover` | texto | `/images/universes/harry-potter.jpg` | Ruta al archivo de la carátula del universo |
| `obras` | lista de números | `[7, 8, 9, 10]` | `id` de las obras de este universo (`OBRAS.id`) |
| `genres`| lista de strings | [`Fantasy`, `Adventure`, `Magic`] | Géneros que incluye este universo |
| `featured`| bool | true | Si el universo aparece como destacado o no |
| `isFavorite` | bool | false | Si está añadido a favoritos o no |

`obras` es un array de `id` de obras que pertenecen a este universo.

**Ejemplo:**

```json
{
  "id": 1,
  "name": "Los juegos del hambre",
  "title": "The Hunger Games",
  "author": "Suzanne Collins",
  "description": "Panem, los distritos y los Juegos: los libros y su salto al cine.",
  "color": "#7A2E2E",
  "cover": "/images/universes/hunger-games.jpg",
  "obras": [1, 2, 3, 4, 5, 6],
  "genres": ["Dystopian", "Sci-fi", "Action"],
  "featured": true,
  "isFavorite": false
}
```

**Lo usan:** UniverseCard

## OBRAS

**Fichero:** `src/data/obras.json` · **Qué representa:** cada libro, película o serie.

| Propiedad | Tipo | Ejemplo | Qué es |
|---|---|---|---|
| `id` | número | `5` | Identificador único |
| `title` | texto | `"En llamas"` | Título de la obra |
| `format` | texto | `"Película"` | Uno de: `"Libro"`, `"Película"`, `"Serie"` |
| `year` | número | `2013` | Año de publicación o estreno |
| `universoId` | número | `1` | Universo al que pertenece (`UNIVERSOS.id`) |
| `fidelity` | número o `null` | `88` | En adaptaciones, mide el nivel de fidelidad respecto a la obra original (0-100). Es `null` en la obra original del universo, o para aquellas obras que no son adaptaciones |
| `progress`| número | `60` | Porcentaje de visualizado de la obra |

**Ejemplo:**

```json
{
  "id": 11,
  "title": "Dune",
  "format": "Libro",
  "year": 1965,
  "universoId": 3,
  "fidelity": null,
  "progress": 15
}
```

**Lo usan:** UniversePage, FormatChip, StatusCard, WorkCard y otros componentes que muestran información de las obras.

## CONTINUAR

**Fichero:** `src/data/continuar.json` · **Qué representa:** las obras que la persona tiene empezadas y el porcentaje de progreso de cada una.

Cada elemento utiliza la estructura `id`, `type` y `props`, además de `obraId` para relacionarlo con la obra original.

| Propiedad | Tipo | Ejemplo | Qué es |
|---|---|---|---|
| `id` | número | `1` | Identificador único del elemento |
| `type` | texto | `"StatusCard"` | Tipo de componente que se debe renderizar |
| `obraId` | número | `2` | Obra empezada (`OBRAS.id`) |
| `props` | objeto | `{...}` | Propiedades que recibe StatusCard |
| `props.title` | texto | `"En llamas"` | Título que se muestra |
| `props.format` | texto | `"Libro"` | Formato mostrado: `"Libro"`, `"Película"` o `"Serie"` |
| `props.progress` | número | `60` | Porcentaje avanzado, de 0 a 100 |

**Ejemplo:**

```json
{
  "id": 1,
  "type": "StatusCard",
  "obraId": 2,
  "props": {
    "title": "En llamas",
    "format": "Libro",
    "progress": 60
  }
}
```

**Lo usan:** SectionHeading y StatusCard. StatusCard recibe las propiedades mediante `props`.

## RESENAS

**Fichero:** `src/data/resenas.json` · **Qué representa:** una opinión de un usuario sobre una obra.

Cada reseña utiliza la estructura `id`, `type`, `obraId` y `props`.

| Propiedad | Tipo | Ejemplo | Qué es |
|---|---|---|---|
| `id` | número | `1` | Identificador único de la reseña |
| `type` | texto | `"review"` | Tipo de componente que se debe renderizar |
| `obraId` | número | `5` | Obra reseñada (`OBRAS.id`) |
| `props` | objeto | `{...}` | Propiedades que recibe ReviewCard |
| `props.username` | texto | `"panem_fan"` | Nombre de usuario de quien escribe |
| `props.rating` | número | `4` | Valoración de la obra, del 1 al 5 |
| `props.text` | texto | `"La fotografía es preciosa…"` | Contenido de la reseña, se muestra siempre |
| `props.userImage` | texto o no definido | `"/images/pfp/mia-pfp.jpg"` | Ruta de la foto de perfil. Si no se indica, se utiliza la imagen predeterminada |
| `props.spoiler` | booleano | `false` | Indica si la reseña contiene spoilers |
| `props.spoilerText` | texto | `""` | Texto que se muestra al revelar el spoiler |

**Ejemplo:**

```json
{
  "id": 1,
    "type": "review",
    "obraId": 5,
    "props": {
      "username": "lunareader",
      "rating": 5,
      "text": "La arena giratoria está igual que en el libro, y el final del vasallaje te deja sin aire.",
      "userImage": "/images/pfp/lunareader-pfp.jpg",
      "spoiler": true,
      "spoilerText": "El desenlace del vasallaje y sus consecuencias son realmente impactantes."
    }
}
```

`userImage` es opcional. Si no se proporciona, ReviewCard utiliza `/images/user-pfp.svg` como imagen predeterminada.

Si `spoiler` es false, `spoilerText` simplemente estará vacío

**Lo usan:** SectionHeading y ReviewCard.

## LIBRARY

**Fichero:** `src/data/library.json` · **Qué representa:** la biblioteca de la persona: qué obras ha añadido y en qué estado está cada una (quiere verla, en curso, terminada…).
 
**Procedencia:** local. La API no ofrece este dato porque pertenece al usuario, no a la obra.
 
Es una lista de objetos planos, con una entrada por obra. No usa la estructura `id`, `type` y `props`.
 
| Propiedad | Tipo | Ejemplo | Qué es |
|-----------|------|---------|--------|
| `obraId` | texto | `"Q102448"` | Identificador externo único en la biblioteca |
| `progress` | número | `30` | Porcentaje avanzado (0-100). Se ajusta solo al cambiar el estado (ver «Estado y progreso») |
| `fidelity` | número o null | `71` | Fidelidad de la obra si está disponible |
| `obra` | objeto opcional | | Copia en memoria con `id` igual a `obraId` |
| `status` | texto | `"In progress"` | Estado de la obra en la biblioteca. Uno de: `"Want"`, `"In progress"`, `"Finished"`, `"Paused"`, `"Dropped"` |
 
**Valores de `status`**
 
| Valor | Significado |
|-------|-------------|
| `Want` | La persona quiere verla o leerla, pero no la ha empezado |
| `In progress` | La está viendo o leyendo |
| `Finished` | La ha terminado |
| `Paused` | La ha dejado a medias, con intención de retomarla |
| `Dropped` | La ha abandonado |
 
`All` no es un estado. No se guarda en ninguna entrada: es solo el valor del filtro de `StatusTabs` que significa «todas las obras de la biblioteca».
 
**Ejemplo:**
 
```json
{
  "obraId": "Q102448",
  "status": "In progress",
  "progress": 30,
  "fidelity": 71
}
```
 
**Cómo se interpreta**
 
- Al iniciar `LibraryProvider`, `useLibraryState` lee la clave `inkverse:library` de `localStorage`. El valor esperado es un array en formato JSON. Un array vacío (`[]`) conserva la biblioteca vacía.
- Si la clave no existe, el JSON no se puede leer o su valor no es un array, se utiliza `library.json` como biblioteca inicial.
- Se conserva la primera entrada de cada `obraId`. Para evitar duplicados, la lógica también reconoce IDs externos equivalentes de Wikidata, Open Library y TVmaze.
- Cuando cambia la biblioteca, se guarda el array completo en `inkverse:library`, incluidas las copias de las obras. Al eliminar la última obra se guarda `[]`. Si falla la escritura, los cambios siguen disponibles en el contexto durante la sesión.
- Para Wikidata, `WorkPage` transforma `wd-Q102448` en `Q102448`. Open Library y TVmaze conservan sus prefijos, por ejemplo `ol-OL123W` y `tvmaze-123`. Los números de `obras.json` pertenecen al catálogo local.
- El primer estado elegido en la ficha añade la obra. Si se omite el estado al llamar a `changeWorkState`, se usa `Want`. Solo se aceptan IDs de obra de tipo texto y estados incluidos en `libraryStatuses`. Para un ID existente se actualiza el estado y su progreso se ajusta según la tabla «Estado y progreso».
- El botón «Remove from library» del selector quita la obra de la biblioteca (`deleteWork`), aunque esté guardada con otro de sus ids.
- **Continue Reading** (Home) muestra las entradas con estado `In progress` (`obtenerObrasEnCurso`). Las pausadas, abandonadas, terminadas o pendientes no aparecen, aunque tengan progreso guardado.
- `combinarConBiblioteca` busca la obra entre los resultados de Wikidata y, si falta, utiliza la copia guardada. Así se muestran también los libros de Open Library y las series de TVmaze.
- Un estado sin ninguna entrada (por ejemplo, ninguna obra en `Dropped`) es válido. El filtro devuelve una lista vacía y el contador, `0`.
- Los valores de `status` se escriben igual en los datos, en `StatusTabs` y en las funciones de `src/utils/`. Si no coinciden, el filtro no encuentra nada y no da error.

**Estado y progreso**

El selector de estado mantiene coherentes el estado y el progreso (`progresoAlCambiarEstado`):

| Al cambiar a | El progreso pasa a |
|--------------|--------------------|
| `Want` | `0` |
| `In progress` | Se conserva (`0` si la obra estaba `Finished`) |
| `Paused` / `Dropped` | Se conserva (`0` si la obra estaba `Finished`) |
| `Finished` | `100` |

`describirEstado` genera la frase que `WorkPage` muestra bajo el selector, adaptada al formato: los libros se «leen» y las películas y series se «ven».

El selector (`StatusSelect`) ofrece los cinco estados de `libraryStatuses` mediante un elemento `<select>` nativo. `All` pertenece únicamente a las pestañas de filtro de My Library y no se guarda como estado. En la ficha, si la obra no está guardada se muestra `Select status`; al elegir un estado se añade a la biblioteca. Si ya está guardada, aparece seleccionado su estado actual y se ofrece `Remove from library`.

**My Library** (`LibraryPage`)

- Muestra el total de obras guardadas, independiente del filtro activo, y las pestañas `All`, `Want`, `In progress`, `Finished`, `Paused` y `Dropped` con sus contadores.
- La pestaña seleccionada filtra las entradas por estado. La vista `All` incluye el estado de cada obra en la cuadrícula; las otras vistas muestran solo las obras que coinciden con el estado seleccionado.
- `FidelityToggle` activa un filtro adicional: se conservan las obras originales (fidelidad `null` o no numérica) y las obras con fidelidad de al menos 75. Los filtros de estado y fidelidad se pueden combinar.
- Las obras de Wikidata se solicitan mediante `useWorks`; las copias guardadas permiten mostrar también obras de Open Library y TVmaze. Las entradas cuya obra todavía no está disponible se omiten de la cuadrícula.
- Si no hay obras guardadas se muestra `Your library is empty` con un enlace a Discovery. La carga muestra un indicador y los errores ofrecen una acción para reintentar.

**Funciones de `src/utils/` que la usan**
 
- `filtrarBibliotecaPorEstado(library, status)`: devuelve las entradas con ese estado, o todas con `"All"`.
- `contarObraPorEstado(library, status)`: devuelve cuántas entradas hay con ese estado, o el total con `"All"`.
- `aplicarEstado(library, obraId, status, obra)`: devuelve la biblioteca con la obra añadida o con su estado y progreso cambiados.
- `quitarObra(library, obraId, obra)`: devuelve la biblioteca sin esa obra.
- `progresoAlCambiarEstado(status, progresoActual)` y `describirEstado(status, format, progress)`: reglas y texto del selector.
 
**Lo usan** `WorkPage` para guardar y consultar el estado, `LibraryPage` para filtrar y mostrar las obras y `ProfilePage` para la actividad reciente.
