// src/data/api.js
//
// Único punto de la app que habla con APIs externas. Ningún componente ni
// hook hace fetch directamente: todos llaman a las funciones de este archivo.
//
// Cada función:
//   - hace UNA petición (o una por formato),
//   - comprueba res.ok y lanza ErrorApi si la API responde con error,
//   - acepta { signal } para poder cancelarla con un AbortController,
//   - devuelve los datos YA ADAPTADOS a la forma de obras.json
//     (ver src/utils/adaptadores.js y docs/mapeo-apis.md).

import {
  adaptarBusquedaOpenLibrary,
  adaptarPeliculasWikidata,
  adaptarSerieTvmaze,
  enriquecerObra,
} from "../utils/adaptadores.js";

const OPEN_LIBRARY = "https://openlibrary.org/search.json";
const WIKIDATA = "https://query.wikidata.org/sparql";
const TVMAZE = "https://api.tvmaze.com";

// Campos que pedimos a Open Library: solo los que usa el adaptador.
const CAMPOS_OL = "key,title,first_publish_year,cover_i";

// Mismo patrón que en adaptadores.js: "Q" seguida de dígitos.
const ID_WIKIDATA = /^Q\d+$/;
const ID_OPEN_LIBRARY = /^OL\d+W$/;

// ---------------------------------------------------------------------------
// Errores
// ---------------------------------------------------------------------------

// Error propio para distinguir los fallos de la API de otros errores.
// status: código HTTP (404, 500...) o null si no llegó a haber respuesta
// (sin conexión, CORS...).
export class ErrorApi extends Error {
  constructor(mensaje, { status = null, url = null, cause } = {}) {
    super(mensaje, { cause });
    this.name = "ErrorApi";
    this.status = status;
    this.url = url;
  }
}

// true si el error viene de cancelar la petición con AbortController.
// Los hooks lo usarán para no mostrar un error cuando el usuario solo ha
// seguido escribiendo o ha cambiado de página.
export const esCancelacion = (error) => error?.name === "AbortError";

// ---------------------------------------------------------------------------
// Petición base: todas las funciones pasan por aquí
// ---------------------------------------------------------------------------

async function pedirJSON(url, { signal, headers } = {}) {
  let res;
  try {
    res = await fetch(url, { signal, headers });
  } catch (error) {
    // La cancelación no es un fallo: se deja pasar tal cual.
    if (esCancelacion(error)) throw error;
    // Sin respuesta (sin red, CORS, DNS...).
    throw new ErrorApi("No se ha podido conectar con la API", { url, cause: error });
  }

  // fetch NO lanza error con 404 o 500: hay que mirar res.ok a mano.
  if (!res.ok) {
    throw new ErrorApi(`La API respondió ${res.status}`, { status: res.status, url });
  }
  return res.json();
}

// Construye una URL con sus parámetros codificados (espacios, tildes, &...).
function crearUrl(base, parametros) {
  const url = new URL(base);
  for (const [clave, valor] of Object.entries(parametros)) {
    url.searchParams.set(clave, valor);
  }
  return url.toString();
}

// ---------------------------------------------------------------------------
// Wikidata: consultas SPARQL
// ---------------------------------------------------------------------------

// Parte común de las consultas de películas: año de estreno y etiqueta en
// español (o inglés si no hay). Devuelve las columnas film, filmLabel y year,
// que son las que espera adaptarPeliculasWikidata.
const SPARQL_FECHA_Y_ETIQUETA = `
  OPTIONAL { ?film wdt:P577 ?fecha . BIND(YEAR(?fecha) AS ?year) }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "es,en". }`;

// JSON.stringify convierte un texto en un literal entre comillas con las
// comillas y barras escapadas, que SPARQL también entiende. Así un título con
// comillas no rompe la consulta.
const literalSparql = (texto) => JSON.stringify(String(texto));

function pedirSparql(consulta, { signal } = {}) {
  const url = crearUrl(WIKIDATA, { query: consulta, format: "json" });
  return pedirJSON(url, {
    signal,
    headers: { Accept: "application/sparql-results+json" },
  });
}

// ===========================================================================
// 1. BÚSQUEDA
// ===========================================================================

// Libros por título en Open Library.
export async function buscarLibros(texto, { signal, limite = 10 } = {}) {
  const url = crearUrl(OPEN_LIBRARY, { title: texto, fields: CAMPOS_OL, limit: limite });
  return adaptarBusquedaOpenLibrary(await pedirJSON(url, { signal }));
}

// Películas por título en Wikidata.
// Usa el buscador de Wikidata (EntitySearch) dentro de SPARQL y se queda solo
// con los resultados que son películas (P31 = Q11424).
export async function buscarPeliculas(texto, { signal, limite = 10 } = {}) {
  const consulta = `
SELECT ?film ?filmLabel ?year WHERE {
  SERVICE wikibase:mwapi {
    bd:serviceParam wikibase:endpoint "www.wikidata.org";
                    wikibase:api "EntitySearch";
                    mwapi:search ${literalSparql(texto)};
                    mwapi:language "es".
    ?film wikibase:apiOutputItem mwapi:item.
  }
  ?film wdt:P31 wd:Q11424 .
  ${SPARQL_FECHA_Y_ETIQUETA}
}
LIMIT ${Number(limite) * 5}`; // cada película puede ocupar varias filas (una por fecha)
  const peliculas = adaptarPeliculasWikidata(await pedirSparql(consulta, { signal }));
  return peliculas.slice(0, limite);
}

// Series por título en TVmaze.
// La respuesta es [{ score, show }]; nos quedamos con "show".
export async function buscarSeries(texto, { signal } = {}) {
  const url = crearUrl(`${TVMAZE}/search/shows`, { q: texto });
  const resultados = await pedirJSON(url, { signal });
  return (resultados ?? []).map((r) => adaptarSerieTvmaze(r.show));
}

// Búsqueda por formato: elige la API según el formato de la obra.
const BUSCADORES = {
  Libro: buscarLibros,
  Película: buscarPeliculas,
  Serie: buscarSeries,
};

export function buscarObras(texto, formato, opciones) {
  const buscar = BUSCADORES[formato];
  if (!buscar) {
    return Promise.reject(new ErrorApi(`Formato sin API: ${formato}`));
  }
  return buscar(texto, opciones);
}

// ===========================================================================
// 2. DETALLE DE OBRA
// ===========================================================================

// Detalle de UNA obra local en su API.
// - Si la obra tiene ID externo (externalIds), se pide esa obra exacta.
// - Si no, se busca por título y se toma el resultado cuyo año coincide con
//   el local; si ninguno coincide, el primero.
// Devuelve la obra ENRIQUECIDA (gana lo local). Si la API no la encuentra,
// devuelve la obra tal cual.
export async function obtenerDetalleObra(obra, opciones = {}) {
  const remoto =
    (await pedirPorId(obra, opciones)) ??
    elegirResultado(await buscarObras(obra.title, obra.format, opciones), obra);
  return enriquecerObra(obra, remoto);
}

// Pide la obra por su ID externo. Devuelve null si la obra no tiene ID
// para su formato (y entonces obtenerDetalleObra busca por título).
async function pedirPorId(obra, { signal } = {}) {
  const ids = obra.externalIds ?? {};

  if (obra.format === "Libro" && ID_OPEN_LIBRARY.test(ids.openLibrary ?? "")) {
    // search.json filtrando por la clave de la obra: devuelve la misma forma
    // que una búsqueda normal, así sirve el mismo adaptador.
    const url = crearUrl(OPEN_LIBRARY, {
      q: `key:/works/${ids.openLibrary}`,
      fields: CAMPOS_OL,
    });
    return adaptarBusquedaOpenLibrary(await pedirJSON(url, { signal }))[0] ?? null;
  }

  if (obra.format === "Película" && ID_WIKIDATA.test(ids.wikidata ?? "")) {
    // El ID se valida con la expresión regular antes de meterlo en la
    // consulta, así no se puede colar texto en el SPARQL.
    const consulta = `
SELECT ?film ?filmLabel ?year WHERE {
  VALUES ?film { wd:${ids.wikidata} }
  ${SPARQL_FECHA_Y_ETIQUETA}
}`;
    return adaptarPeliculasWikidata(await pedirSparql(consulta, { signal }))[0] ?? null;
  }

  if (obra.format === "Serie" && Number.isInteger(ids.tvmaze)) {
    const serie = await pedirJSON(`${TVMAZE}/shows/${ids.tvmaze}`, { signal });
    return adaptarSerieTvmaze(serie);
  }

  return null;
}

// De una lista de resultados, el que tiene el mismo año que la obra local.
function elegirResultado(resultados, obra) {
  if (!resultados?.length) return null;
  return resultados.find((r) => r?.year === obra.year) ?? resultados[0];
}

// ===========================================================================
// 3. UNIVERSO / ADAPTACIONES
// ===========================================================================

// Películas basadas en obras de un autor (por ejemplo, el "author" de
// universos.json). Busca en Wikidata:
//   autor (por nombre) -> obras escritas por él (P50)
//   -> películas basadas en esas obras (P144).
// El nombre se busca como etiqueta o como alias en inglés, para que
// "J.K. Rowling" encuentre a "J. K. Rowling".
export async function obtenerAdaptaciones(autor, { signal } = {}) {
  const consulta = `
SELECT ?film ?filmLabel ?year WHERE {
  ?autor rdfs:label|skos:altLabel ${literalSparql(autor)}@en .
  ?libro wdt:P50 ?autor .
  ?film wdt:P144 ?libro ;
        wdt:P31 wd:Q11424 .
  ${SPARQL_FECHA_Y_ETIQUETA}
}`;
  const peliculas = adaptarPeliculasWikidata(await pedirSparql(consulta, { signal }));
  // Ordenadas por año; las que no tienen año, al final.
  return peliculas.sort((a, b) => {
    if (a.year === b.year) return 0;
    if (a.year === null) return 1;
    if (b.year === null) return -1;
    return a.year - b.year;
  });
}