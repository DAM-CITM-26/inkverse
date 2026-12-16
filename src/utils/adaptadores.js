// src/utils/adaptadores.js
//
// ¿QUÉ ES ESTE ARCHIVO?
// ---------------------
// Cada API externa (Open Library, Wikidata, TVmaze) devuelve los datos con
// su propia forma: nombres de campos distintos, fechas en formatos distintos,
// portadas en sitios distintos... Este archivo contiene "adaptadores": funciones
// que traducen la respuesta de cada API a UNA forma común, la misma que usan
// las obras de obras.json:
//
//   {
//     title:       string | null,   // título de la obra
//     year:        number | null,   // año (como número, no como texto)
//     format:      "Libro" | "Película" | "Serie",
//     cover:       string | null,   // URL de la portada
//     externalIds: { ... }          // IDs de la obra en cada API
//   }
//
// Así el resto de la aplicación no necesita saber de qué API viene cada dato.
//
// REGLAS QUE CUMPLEN TODAS LAS FUNCIONES
// --------------------------------------
// 1. Son funciones PURAS: no modifican lo que reciben ni hacen peticiones de
//    red. Solo transforman datos. Por eso son fáciles de probar
//    (ver adaptadores.prueba.js).
// 2. Si falta un dato, devuelven null. Nunca undefined (que suele indicar un
//    error) ni un valor inventado (por ejemplo, un año 0).

// Expresión regular que reconoce un identificador de Wikidata: una "Q"
// seguida de uno o más dígitos, y nada más (^ = inicio, $ = final).
// Ejemplos que encajan: "Q212965", "Q60834962". No encaja: "Los juegos del hambre".
import { ID_WIKIDATA } from '../constants/index.js';

// Convierte un valor (normalmente un texto como "2008") a número entero.
// - parseInt(valor, 10): interpreta el texto en base 10. El 10 se pone siempre
//   para evitar sorpresas con textos que empiezan por "0".
// - Si no se puede convertir (undefined, null, "abc"...), parseInt devuelve
//   NaN ("Not a Number"). En ese caso devolvemos null para cumplir la regla 2.
// Nota: parseInt lee hasta donde puede, así que "2011-04-17" daría 2011.
const aNumero = (valor) => {
  const n = parseInt(valor, 10);
  return Number.isNaN(n) ? null : n;
};

// ===========================================================================
// OPEN LIBRARY (libros)
// ===========================================================================

// Adapta UN resultado (un "doc") de la búsqueda de Open Library (search.json).
// Campos que usamos de la API:
//   doc.key                -> "/works/OL5735363W"  (ruta de la obra)
//   doc.title              -> título
//   doc.first_publish_year -> año de la primera edición
//   doc.cover_i            -> número de la imagen de portada
export function adaptarLibroOpenLibrary(doc) {
  // Si no hay resultado, no hay obra.
  if (!doc) return null;

  // El ID de Open Library viene dentro de una ruta ("/works/OL5735363W").
  // Quitamos "/works/" para quedarnos solo con "OL5735363W".
  // - "?." (encadenamiento opcional): si doc.key no existe, no da error,
  //   simplemente devuelve undefined.
  // - "??" (fusión de nulos): si lo de la izquierda es null o undefined,
  //   usa lo de la derecha (aquí, null).
  const olid = doc.key?.replace("/works/", "") ?? null;

  return {
    title: doc.title ?? null,
    year: aNumero(doc.first_publish_year),
    format: "Libro",
    cover: doc.cover_i
      ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
      : null,
    author: doc.author_name?.[0] ?? null,
    authors: doc.author_name ?? [],
    genres: doc.subject?.slice(0, 5) ?? [],
    // Si conocemos el ID lo guardamos; si no, un objeto vacío.
    externalIds: olid ? { openLibrary: olid } : {},
  };
}

// Adapta la respuesta COMPLETA de una búsqueda de Open Library.
// La API devuelve { docs: [ ...resultados ] }; aplicamos el adaptador anterior
// a cada uno con .map(). Si la respuesta no trae "docs", usamos una lista
// vacía para que .map() no falle y el resultado sea [].
export function adaptarBusquedaOpenLibrary(respuesta) {
  return (respuesta?.docs ?? []).map(adaptarLibroOpenLibrary);
}

// ===========================================================================
// WIKIDATA (películas)
// ===========================================================================

// Adapta la respuesta COMPLETA de una consulta SPARQL a Wikidata.
//
// Forma de la respuesta:
//   { results: { bindings: [ fila, fila, ... ] } }
// y cada fila es:
//   {
//     film:      { value: "http://www.wikidata.org/entity/Q212965" },
//     filmLabel: { value: "Los juegos del hambre" },
//     year:      { value: "2012" }
//   }
//
// Particularidades de Wikidata que hay que resolver:
// 1. FILAS REPETIDAS: una película con varias fechas de estreno (una por
//    país, reestrenos...) aparece en varias filas. Hay que juntarlas en una
//    sola obra.
// 2. AÑO: de todas las fechas nos quedamos con la MÁS ANTIGUA (el estreno
//    original, no un reestreno).
// 3. SIN TÍTULO: si una película no tiene título en el idioma pedido,
//    Wikidata pone como etiqueta su propio ID ("Q60834962"). Eso no es un
//    título real, así que lo dejamos en null.

export function adaptarPeliculasWikidata(respuesta) {
  const filas = respuesta?.results?.bindings ?? [];

  // Un Map funciona como un diccionario: guarda cada película por su ID.
  // Si una película ya está, la actualizamos en vez de añadirla otra vez.
  // Además, un Map recuerda el orden en que se añadieron las claves, así que
  // el resultado mantiene el orden original de las filas.
  const porId = new Map();

  for (const fila of filas) {
    // El ID es la última parte de la URL:
    // "http://www.wikidata.org/entity/Q212965" -> split("/") -> [..., "Q212965"]
    // -> .pop() devuelve el último elemento -> "Q212965".
    const id = fila.film?.value?.split("/").pop();
    // Una fila sin ID no se puede identificar: la saltamos.
    if (!id) continue;

    const year = aNumero(fila.year?.value);
    const etiqueta = fila.filmLabel?.value;
    // Solo usamos la etiqueta como título si existe y NO tiene forma de ID.
    const title = etiqueta && !ID_WIKIDATA.test(etiqueta) ? etiqueta : null;

    // Wikidata puede devolver el director y el género de la película.
    // Se guardan en campos comunes para que WorkPage no tenga que conocer
    // la estructura original de la respuesta SPARQL.
    const director = fila.directorLabel?.value ?? null;
    const genero = fila.genreLabel?.value ?? null;

    const previa = porId.get(id);
    if (!previa) {
      // Primera vez que vemos esta película: la creamos.
      porId.set(id, {
        title,
        year,
        format: "Película",
        cover: null, // Esta consulta de Wikidata no da portadas.
        director,
        directors: director ? [director] : [],
        genres: genero ? [genero] : [],
        externalIds: { wikidata: id },
      });
    } else {
      // Película repetida: solo cambiamos el año si el nuevo es válido y
      // además la guardada no tenía año o el nuevo es más antiguo.
      // Se modifica el objeto que está dentro del Map, que es nuestro
      // (lo creamos arriba), así que la función sigue siendo pura.
      if (year !== null && (previa.year === null || year < previa.year)) {
        previa.year = year;
      }

      // Añadimos directores y géneros sin repetirlos.
      if (director && !previa.directors.includes(director)) {
        previa.directors.push(director);
      }

      if (genero && !previa.genres.includes(genero)) {
        previa.genres.push(genero);
      }

      // Si todavía no teníamos director, usamos el primero que encontremos.
      previa.director ??= director;
    }
  }

  // Convertimos los valores del Map en un array normal:
  // [...porId.values()] "extiende" el iterador dentro de [ ].
  return [...porId.values()];
}


// ===========================================================================
// TVMAZE (series)
// ===========================================================================

// Adapta UNA serie de la API de TVmaze.
// Campos que usamos de la API:
//   serie.id              -> ID numérico en TVmaze (p. ej. 82)
//   serie.name            -> título
//   serie.premiered       -> fecha de estreno "AAAA-MM-DD"
//   serie.image.medium    -> URL de la portada mediana
//   serie.externals.imdb  -> ID en IMDb (p. ej. "tt0944947")
export function adaptarSerieTvmaze(serie) {
  if (!serie) return null;
  return {
    title: serie.name ?? null,
    // De "2011-04-17" tomamos los 4 primeros caracteres ("2011") y los
    // pasamos a número. Si no hay fecha, slice no se ejecuta (gracias a "?.")
    // y aNumero(undefined) devuelve null.
    year: aNumero(serie.premiered?.slice(0, 4)),
    format: "Serie",
    // TVmaze sí da la URL completa de la portada.
    cover: serie.image?.medium ?? null,
    // TVmaze también proporciona los géneros y un resumen de la serie.
    // El resumen llega con etiquetas HTML, así que las eliminamos antes
    // de guardar el texto.
    genres: serie.genres ?? [],
    description: serie.summary?.replace(/<[^>]*>/g, "").trim() ?? null,
    // A diferencia de Open Library, aquí siempre se crean las dos claves,
    // aunque alguna valga null.
    externalIds: {
      tvmaze: serie.id ?? null,
      imdb: serie.externals?.imdb ?? null,
    },
  };
}

// ===========================================================================
// COMBINAR DATOS LOCALES Y REMOTOS
// ===========================================================================

// Combina una obra local (de obras.json) con los datos adaptados de una API.
//
// REGLA: GANA LO LOCAL. Los datos de la API solo rellenan los huecos.
// Ejemplo: si en local el título es "Los juegos del hambre" y la API dice
// "The Hunger Games", se queda el título en español.
//
// No modifica "obra": devuelve un objeto NUEVO.
export function enriquecerObra(obra, remoto) {
  // Si la API no devolvió nada, la obra queda tal cual.
  if (!remoto) return obra;

  return {
    // Copia todos los campos de la obra local (id, format y cualquier otro).
    ...obra,
    // Para cada campo: el valor local si existe; si es null o undefined,
    // el remoto.
    title: obra.title ?? remoto.title,
    year: obra.year ?? remoto.year,
    // En cover se añade "?? null" al final para que, si no hay portada en
    // ninguno de los dos, el resultado sea null y no undefined.
    cover: obra.cover ?? remoto.cover ?? null,
    // Se juntan los IDs de los dos lados. Al poner los locales DESPUÉS,
    // si una misma clave está en los dos, gana el valor local.
    externalIds: { ...remoto.externalIds, ...obra.externalIds },
  };
}

// ===========================================================================
// WIKIDATA (obras y sagas por ID)
// ===========================================================================

// ID de Wikidata a partir de su URL: ".../entity/Q212965" -> "Q212965".
const idWikidata = (campo) => campo?.value?.split("/").pop() ?? null;

// Texto de una etiqueta, o null si Wikidata puso el ID porque no hay nombre.
const textoWikidata = (campo) =>
  campo?.value && !ID_WIKIDATA.test(campo.value) ? campo.value : null;

// Orden por año; las obras sin año, al final.
const porAño = (a, b) => {
  if (a.year === b.year) return 0;
  if (a.year === null) return 1;
  if (b.year === null) return -1;
  return a.year - b.year;
};

// Agrupa las filas de Wikidata por obra. Una misma obra aparece en varias
// filas (una por fecha de publicación, por género...): se queda una sola,
// con el año más antiguo. Devuelve las obras ordenadas por año:
//   [{ id, title, year, format, cover, author, authors, genres, description, saga, externalIds }]
// cover y description quedan en null: las añade api.js desde Wikipedia.

function agruparObrasWikidata(filas) {
  const obras = new Map();

  for (const fila of filas) {
    const id = idWikidata(fila.obra);
    if (!id) continue;

    const year = aNumero(fila.year?.value);
    const autor = textoWikidata(fila.autorLabel);
    const genero = textoWikidata(fila.generoLabel);
    const basedOnId = idWikidata(fila.libro);
    const previa = obras.get(id);

    if (!previa) {
      const articulo = fila.articuloEn?.value;
      const sagaId = idWikidata(fila.saga);

      obras.set(id, {
        id,
        title: textoWikidata(fila.obraLabel),
        year,
        format: fila.formato?.value ?? null,
        basedOnId,
        cover: null,
        author: autor,
        authors: autor ? [autor] : [],
        genres: genero ? [genero] : [],
        description: null, // la añade api.js desde Wikipedia
        saga: sagaId
          ? {
              id: sagaId,
              title: textoWikidata(fila.sagaLabel),
            }
          : null,
        externalIds: articulo
          ? {
              wikidata: id,
              wikipediaEn: articulo,
            }
          : {
              wikidata: id,
            },
      });
    } else {
      if (year !== null && (previa.year === null || year < previa.year)) {
        previa.year = year;
      }

      if (autor && !previa.authors.includes(autor)) {
        previa.authors.push(autor);
      }

      if (genero && !previa.genres.includes(genero)) {
        previa.genres.push(genero);
      }

      if (basedOnId) {
        previa.basedOnId = basedOnId;
      }
    }
  }

  return [...obras.values()].sort(porAño);
}

// Adapta la respuesta de la consulta de obras por ID (ver obtenerObras en
// api.js). Devuelve la lista de obras, ordenada por año.
export function adaptarObrasWikidata(respuesta) {
  return agruparObrasWikidata(respuesta?.results?.bindings ?? []);
}

// Adapta la respuesta de las consultas de una saga (ver obtenerSaga en api.js).
//
// Devuelve:
//   {
//     id:     "Q...",   // ID de la saga en Wikidata (se usa en la URL)
//     title:  string | null,
//     author: string | null,
//     genres: string[],
//     obras:  [{ id, title, year, format, cover, author, saga, externalIds }]
//   }
// o null si la consulta no encontró nada.
export function adaptarSagaWikidata(respuesta) {
  const filas = respuesta?.results?.bindings ?? [];

  // Si hay filas de más de una saga, nos quedamos con la que tiene más
  // (la que tiene más obras).
  const filasPorSaga = new Map();
  for (const fila of filas) {
    const id = idWikidata(fila.saga);
    if (id) filasPorSaga.set(id, (filasPorSaga.get(id) ?? 0) + 1);
  }
  const sagaId = [...filasPorSaga.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  if (!sagaId) return null;
  const filasSaga = filas.filter((fila) => idWikidata(fila.saga) === sagaId);

  const generos = new Set();
  const autores = new Map(); // nombre -> nº de filas (por si hay coautores)
  for (const fila of filasSaga) {
    const genero = textoWikidata(fila.generoLabel);
    if (genero) generos.add(genero);
    const autor = textoWikidata(fila.autorLabel);
    if (autor) autores.set(autor, (autores.get(autor) ?? 0) + 1);
  }

  return {
    id: sagaId,
    title: textoWikidata(filasSaga[0].sagaLabel),
    author: [...autores.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null,
    genres: [...generos],
    obras: agruparObrasWikidata(filasSaga),
  };
}
