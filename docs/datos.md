
# Modelo de datos

La aplicación trabaja con datos de ejemplo (dummy) escritos en `src/data/`, sin API ni servidor. Los datos están separados en ficheros JSON para facilitar su futura conexión con una API.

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
 
- Al iniciar `LibraryProvider`, `useLibraryState` lee la clave `inkverse_library` de `localStorage`. El valor esperado es un array en formato JSON. Un array vacío (`[]`) conserva la biblioteca vacía.
- Si la clave no existe, la lectura falla, el JSON es inválido, el valor no es un array o un array no vacío no contiene entradas válidas, se utiliza `library.json`.
- Se conserva la primera entrada válida de cada `obraId`, en orden. Open Library y TVmaze requieren una copia de la obra con título e identificador externo. Para Wikidata la copia es opcional.
- Al montar el proveedor, el efecto de `useLibraryState` recuerda el JSON inicial sin escribir en `localStorage`. Así se respetan los datos originales incluso si la lectura descartó entradas o React repite el efecto en `StrictMode`.
- Cuando cambia el contenido, se guarda la lista completa en `inkverse_library`, incluidas las copias de las obras. Al eliminar la última obra se guarda `[]`. Si falla la escritura, los cambios siguen disponibles en el contexto durante la sesión y se muestra un aviso en la consola.
- Para Wikidata, `WorkPage` transforma `wd-Q102448` en `Q102448`. Open Library y TVmaze conservan sus prefijos, por ejemplo `ol-OL123W` y `tvmaze-123`. Los números de `obras.json` pertenecen al catálogo local.
- El primer estado elegido en la ficha añade la obra. Si se omite el estado al llamar a `changeWorkState`, se usa `Want`. Para un ID existente se actualiza el estado y su progreso se ajusta según la tabla «Estado y progreso».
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

**Funciones de `src/utils/` que la usan**
 
- `filtrarBibliotecaPorEstado(library, status)`: devuelve las entradas con ese estado, o todas con `"All"`.
- `contarObraPorEstado(library, status)`: devuelve cuántas entradas hay con ese estado, o el total con `"All"`.
- `aplicarEstado(library, obraId, status, obra)`: devuelve la biblioteca con la obra añadida o con su estado y progreso cambiados.
- `quitarObra(library, obraId, obra)`: devuelve la biblioteca sin esa obra.
- `progresoAlCambiarEstado(status, progresoActual)` y `describirEstado(status, format, progress)`: reglas y texto del selector.
 
**Lo usan** `WorkPage` para guardar y consultar el estado, `LibraryPage` para filtrar y mostrar las obras y `ProfilePage` para la actividad reciente.
