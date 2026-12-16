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
  adaptarSagaWikidata,
  adaptarObrasWikidata,
} from "../utils/adaptadores.js";
import { ID_WIKIDATA } from "../constants/index.js";

const OPEN_LIBRARY = "https://openlibrary.org/search.json";
const OPEN_LIBRARY_OBRAS = "https://openlibrary.org/works";
const WIKIDATA = "https://query.wikidata.org/sparql";
const TVMAZE = "https://api.tvmaze.com";

// Campos que pedimos a Open Library: solo los que usa el adaptador.
const CAMPOS_OL =
  "key,title,first_publish_year,cover_i,author_name,subject";

// Mismo patrón que en adaptadores.js: "Q" seguida de dígitos.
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

// En desarrollo (npm run dev) se registra cada petición real en la consola.
// En los tests de Node import.meta.env no existe, por eso el "?.".
const DEV = import.meta.env?.DEV ?? false;

async function pedirJSON(url, { signal, headers } = {}) {
  const inicio = performance.now();
  let res;
  try {
    res = await fetch(url, { signal, headers });
  } catch (error) {
    if (esCancelacion(error)) throw error;
    if (DEV) console.error(`🌐 ❌ Sin respuesta: ${decodeURIComponent(url)}`, error);
    throw new ErrorApi("No se ha podido conectar con la API", { url, cause: error });
  }

  if (!res.ok) {
    if (DEV) console.error(`🌐 ❌ ${res.status}: ${decodeURIComponent(url)}`);
    // 429: la API pide que esperemos (límite de peticiones). Retry-After dice
    // cuántos segundos; si no viene, se sugieren 60.
    if (res.status === 429) {
      const segundos = Number(res.headers?.get?.("Retry-After")) || 60;
      throw new ErrorApi(`Demasiadas peticiones; reintenta en ${segundos} s`, {
        status: 429,
        url,
      });
    }
    throw new ErrorApi(`La API respondió ${res.status}`, { status: res.status, url });
  }

  const datos = await res.json();
  if (DEV) {
    const ms = Math.round(performance.now() - inicio);
    console.groupCollapsed(`🌐 ${res.status} ${new URL(url).hostname} (${ms} ms)`);
    console.log(decodeURIComponent(url)); // la URL legible, para abrirla en el navegador
    console.log(datos);                   // la respuesta tal cual llega de la API
    console.groupEnd();
  }
  return datos;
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

// Wikidata puede tardar hasta 60 s antes de rendirse. Cortamos a los 30 s
// para que la app muestre el error (con Retry) en vez de cargar sin fin.
const LIMITE_SPARQL_MS = 30000;

function pedirSparql(consulta, { signal } = {}) {
  const url = crearUrl(WIKIDATA, { query: consulta, format: "json" });
  const limite = AbortSignal.timeout(LIMITE_SPARQL_MS);
  return pedirJSON(url, {
    // AbortSignal.any se cancela con la primera de las dos señales:
    // la del componente (al desmontar) o la del límite de tiempo.
    signal: signal ? AbortSignal.any([signal, limite]) : limite,
    headers: { Accept: "application/sparql-results+json" },
  });
}

// ===========================================================================
// 1. BÚSQUEDA
// ===========================================================================

// Libros por título en Open Library.
export async function buscarLibros(texto, { signal, limite = 10, autor } = {}) {
  const parametros = { title: texto, fields: CAMPOS_OL, limit: limite };
  if (autor) parametros.author = autor; // evita libros de otros autores con el mismo título
  const url = crearUrl(OPEN_LIBRARY, parametros);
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

// opciones.autor: autor del universo de la obra (lo pasan los hooks).
export async function obtenerDetalleObra(obra, opciones = {}) {
  const remoto = (await pedirPorId(obra, opciones)) ?? (await buscarSinId(obra, opciones));
  return enriquecerObra(obra, remoto);
}


/**
 * Recupera una obra directamente mediante el identificador externo
 * que aparece en la URL de WorkPage.
 *
 * Formatos admitidos:
 * - wd-Q212965       -> Wikidata
 * - ol-OL5735363W    -> Open Library
 * - tvmaze-82        -> TVmaze
 *
 * Devuelve una obra adaptada a la estructura común de Inkverse
 * o null si la API no encuentra resultados.
 */

export async function obtenerObraPorIdExterno(idExterno, opciones = {}) {
  // La URL debe contener un identificador de texto con un prefijo conocido.
  // Sin él no podemos saber qué API debe utilizarse.
  if (typeof idExterno !== "string") {
    throw new ErrorApi("El identificador de la obra no es válido");
  }

  // "wd-" identifica las obras de Wikidata.
  // El adaptador recupera su formato real, sin asumir que todas son películas.
  if (idExterno.startsWith("wd-")) {
    const id = idExterno.slice(3);

    if (!ID_WIKIDATA.test(id)) {
      throw new ErrorApi("El identificador de Wikidata no es válido");
    }

    return obtenerObra(id, opciones);
  }

  // "ol-" identifica los libros de Open Library.
  if (idExterno.startsWith("ol-")) {
    const id = idExterno.slice(3);

    if (!ID_OPEN_LIBRARY.test(id)) {
      throw new ErrorApi("El identificador de Open Library no es válido");
    }

    const obra = {
      format: "Libro",
      externalIds: { openLibrary: id },
    };

    const libro = await pedirPorId(obra, opciones);
    if (!libro) return null;

    // La búsqueda de Open Library no incluye la descripción: se pide aparte.
    const description = await pedirDescripcionOpenLibrary(id, opciones);
    return { ...libro, description };
  }

  // "tvmaze-" identifica las series de TVmaze.
  if (idExterno.startsWith("tvmaze-")) {
    const id = idExterno.slice(7);

    // TVmaze utiliza IDs numéricos.
    if (!/^\d+$/.test(id)) {
      throw new ErrorApi("El identificador de TVmaze no es válido");
    }

    const obra = {
      format: "Serie",
      externalIds: { tvmaze: Number(id) },
    };

    return pedirPorId(obra, opciones);
  }

  // Si el prefijo no pertenece a ninguna fuente compatible,
  // evitamos realizar una petición que no sabríamos interpretar.
  throw new ErrorApi("La fuente de datos de la obra no es compatible");
}

// Descripción de un libro de Open Library (/works/OL...W.json).
// La API la devuelve como texto o como { value: "texto" }. Muchas acaban con
// una línea de guiones y créditos ("----------"): solo se guarda lo anterior.
// Es opcional: si la petición falla, el libro se muestra sin descripción.
async function pedirDescripcionOpenLibrary(id, { signal } = {}) {
  try {
    const obra = await pedirJSON(`${OPEN_LIBRARY_OBRAS}/${id}.json`, { signal });
    const texto =
      typeof obra?.description === "string" ? obra.description : obra?.description?.value;
    return texto?.split(/\r?\n-{3,}/)[0].trim() || null;
  } catch (error) {
    if (esCancelacion(error)) throw error;
    return null;
  }
}

// Sin ID externo: se busca con la ayuda del autor.
async function buscarSinId(obra, { signal, autor } = {}) {
  if (obra.format === "Película" && autor) {
    return elegirResultado(await adaptacionesCompartidas(autor), obra);
  }
  if (obra.format === "Libro") {
    return elegirResultado(await buscarLibros(obra.title, { signal, autor }), obra);
  }
  return elegirResultado(await buscarObras(obra.title, obra.format, { signal }), obra);
}

// Las 4 películas de un universo piden las mismas adaptaciones: se hace una
// sola petición por autor y las demás esperan a esa misma promesa.
// Si falla, se borra para poder reintentar.
const adaptacionesPorAutor = new Map();
function adaptacionesCompartidas(autor) {
  if (!adaptacionesPorAutor.has(autor)) {
    const promesa = obtenerAdaptaciones(autor).catch((error) => {
      adaptacionesPorAutor.delete(autor);
      throw error;
    });
    adaptacionesPorAutor.set(autor, promesa);
  }
  return adaptacionesPorAutor.get(autor);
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
  SELECT ?film ?filmLabel ?year ?directorLabel ?genreLabel WHERE {
    VALUES ?film { wd:${ids.wikidata} }
    OPTIONAL { ?film wdt:P57 ?director . }
    OPTIONAL { ?film wdt:P136 ?genre . }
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

// Solo se acepta un resultado con el mismo año que la obra local.
// Si no hay ninguno, null: mejor sin portada que con la de otra obra.
function elegirResultado(resultados, obra) {
  return resultados?.find((r) => r?.year === obra.year) ?? null;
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

// ===========================================================================
// 4. SAGAS / UNIVERSOS (todo desde la API)
// ===========================================================================
//
// Un universo es una saga de Wikidata: los libros que forman parte de la
// serie (P179) y las películas basadas en esos libros (P144).
// Las portadas de libros y películas se piden después a Wikipedia.

const WIKIPEDIA_EN = "https://en.wikipedia.org/w/api.php";

// Partes comunes de las dos consultas: año, artículo de Wikipedia y etiquetas.
const SPARQL_OBRA_SAGA = `
  OPTIONAL { ?obra wdt:P577 ?fecha . BIND(YEAR(?fecha) AS ?year) }
  OPTIONAL {
    ?articulo schema:about ?obra ;
              schema:isPartOf <https://en.wikipedia.org/> ;
              schema:name ?articuloEn .
  }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "es,en". }`;

// Libros de la saga: los que son parte de la serie (P179).
const consultaLibrosSaga = (idSaga) => `
SELECT ?saga ?sagaLabel ?autorLabel ?obra ?obraLabel ?formato ?year ?generoLabel ?articuloEn WHERE {
  VALUES ?saga { wd:${idSaga} }
  ?obra wdt:P179 ?saga .
  OPTIONAL { ?obra wdt:P50 ?autor . }
  BIND(
    IF(EXISTS {
      ?obra wdt:P31/wdt:P279* wd:Q11424
    }, "Película",
    IF(EXISTS {
      ?obra wdt:P31/wdt:P279* wd:Q5398426
    }, "Serie",
    IF(
      EXISTS { ?obra wdt:P31/wdt:P279* wd:Q7777570 } ||
      EXISTS { ?obra wdt:P31/wdt:P279* wd:Q25379 },
      "Obra de teatro",
      IF(
        EXISTS { ?obra wdt:P31/wdt:P279* wd:Q7725634 },
        "Libro",
        "Otra obra"
      )
    ))) AS ?formato
  )
  OPTIONAL { ?obra wdt:P136 ?genero . }
  ${SPARQL_OBRA_SAGA}
}`;

// Películas de la saga: las basadas (P144) en alguno de sus libros.

const consultaPeliculasSaga = (idSaga) => `
SELECT DISTINCT ?saga ?sagaLabel ?autorLabel ?obra ?obraLabel ?libro ?formato ?year ?articuloEn WHERE {
  VALUES ?saga { wd:${idSaga} }

  ?libro wdt:P179 ?saga ;
         wdt:P50 ?autor .

  ?obra wdt:P144 ?libro ;
        wdt:P31 wd:Q11424 ;
        wdt:P179 ?coleccion .

  BIND("Película" AS ?formato)

  ${SPARQL_OBRA_SAGA}
}`;


// Secuencia de obras de una saga mediante P155 y P156.
// Recuperamos las relaciones entre obras que pertenecen al mismo universo.
const consultaSecuenciaSaga = (idSaga) => `
SELECT DISTINCT ?anterior ?siguiente WHERE {
  ?miembro wdt:P179 wd:${idSaga} .

  {
    ?miembro wdt:P156 ?siguiente .
    BIND(?miembro AS ?anterior)
  }
  UNION
  {
    ?siguiente wdt:P155 ?miembro .
    BIND(?miembro AS ?anterior)
  }
}`;


// TEMPORAL: permite comprobar qué relaciones devuelve Wikidata.


// Obtiene las obras y relaciones secuenciales de una saga.
// Devuelve las obras completas y las conexiones anterior -> siguiente.
export async function obtenerDatosSecuenciaSaga(idSaga, { signal } = {}) {
  if (!ID_WIKIDATA.test(idSaga ?? "")) {
    throw new ErrorApi(`ID de saga no válido: ${idSaga}`);
  }

  // 1. Consultar las relaciones de Wikidata.
  const respuesta = await pedirSparql(
    consultaSecuenciaSaga(idSaga),
    { signal }
  );

  const filas = respuesta?.results?.bindings ?? [];

  // Extrae el identificador Q de una URI de Wikidata.
  const extraerId = (uri) => uri?.split("/").pop();

  // 2. Convertir las filas en relaciones anterior -> siguiente.
  const relacionesUnicas = new Map();

  for (const fila of filas) {
    const anterior = extraerId(fila.anterior?.value);
    const siguiente = extraerId(fila.siguiente?.value);

    if (
      !ID_WIKIDATA.test(anterior ?? "") ||
      !ID_WIKIDATA.test(siguiente ?? "") ||
      anterior === siguiente
    ) {
      continue;
    }

    const clave = `${anterior}-${siguiente}`;

    relacionesUnicas.set(clave, { anterior, siguiente });
  }

  const relaciones = [...relacionesUnicas.values()];

  // 3. Obtener los IDs únicos de todas las obras relacionadas.
  const ids = [
    ...new Set(
      relaciones.flatMap(({ anterior, siguiente }) => [
        anterior,
        siguiente,
      ])
    ),
  ];

  // 4. Recuperar sus datos completos.
  const obras = await obtenerObras(ids, { signal });

  return { obras, relaciones };
}



// Busca la saga por el nombre del autor y el de la saga, en dos pasos:
// 1. Wikidata devuelve las sagas de los libros de ese autor (pocas filas).
//    El autor se busca como etiqueta o alias en inglés ("J.K. Rowling"
//    también encuentra "J. K. Rowling").
// 2. Aquí, en JavaScript, se elige la saga cuyo nombre en inglés contiene el
//    texto buscado ("hunger games" encuentra "The Hunger Games"). Si hay
//    varias, la que tiene más libros. Luego se piden sus obras por ID.
export async function obtenerSagaPorNombre(autor, saga, { signal } = {}) {
  const consulta = `
SELECT ?saga ?nombreSaga ?libro WHERE {
  ?autor rdfs:label|skos:altLabel ${literalSparql(autor)}@en .
  ?libro wdt:P50 ?autor ;
         wdt:P179 ?saga .
  ?saga rdfs:label ?nombreSaga .
  FILTER(LANG(?nombreSaga) = "en")
}`;
  const filas = (await pedirSparql(consulta, { signal }))?.results?.bindings ?? [];

  const buscado = String(saga).toLowerCase();
  const librosPorSaga = new Map(); // ID de la saga -> nº de libros
  for (const fila of filas) {
    if (!fila.nombreSaga?.value?.toLowerCase().includes(buscado)) continue;
    const id = fila.saga?.value?.split("/").pop();
    if (id) librosPorSaga.set(id, (librosPorSaga.get(id) ?? 0) + 1);
  }
  const idSaga = [...librosPorSaga.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  if (!idSaga) return null; // ese autor no tiene ninguna saga con ese nombre

  return obtenerSaga(idSaga, { signal });
}

// Pide la saga por su ID de Wikidata (el que va en la URL /universe/:id).
// Libros y películas van en dos consultas sencillas, en paralelo; juntas
// tienen la misma forma que espera adaptarSagaWikidata.
export async function obtenerSaga(idSaga, { signal } = {}) {
  if (!ID_WIKIDATA.test(idSaga ?? "")) {
    throw new ErrorApi(`ID de saga no válido: ${idSaga}`);
  }
  const [libros, peliculas] = await Promise.all([
    pedirSparql(consultaLibrosSaga(idSaga), { signal }),
    pedirSparql(consultaPeliculasSaga(idSaga), { signal }),
  ]);
  const filas = [
    ...(libros?.results?.bindings ?? []),
    ...(peliculas?.results?.bindings ?? []),
  ];

  const datos = adaptarSagaWikidata({ results: { bindings: filas } });
  if (!datos) return null; // no encontrada
  return { ...datos, obras: await añadirDatosWikipedia(datos.obras, { signal }) };
}

// Portadas y descripciones desde la Wikipedia en inglés (hasta 50 obras).
// De cada artículo se pide la imagen principal y el primer párrafo.
// - pilicense=any: incluye imágenes no libres, como las portadas y pósters
//   (Wikidata casi nunca las tiene porque tienen derechos de autor).
// - exintro + explaintext + exsentences: solo la introducción, en texto
//   plano y con un máximo de 4 frases.
// - exlimit: Wikipedia solo devuelve 20 extractos por petición, así que los
//   títulos se piden en lotes de 20.
// - origin=*: hace falta para que Wikipedia acepte la petición desde el navegador.
// Portada y descripción son opcionales: si Wikipedia falla, se devuelven las
// obras sin ellas.
const TITULOS_POR_PETICION = 20;

async function añadirDatosWikipedia(obras, { signal } = {}) {
  const titulos = [
    ...new Set(obras.map((obra) => obra.externalIds?.wikipediaEn).filter(Boolean)),
  ].slice(0, 50);
  if (titulos.length === 0) return obras;

  const lotes = [];
  for (let i = 0; i < titulos.length; i += TITULOS_POR_PETICION) {
    lotes.push(titulos.slice(i, i + TITULOS_POR_PETICION));
  }

  const respuestas = await Promise.all(
    lotes.map(async (lote) => {
      const url = crearUrl(WIKIPEDIA_EN, {
        action: "query",
        prop: "pageimages|extracts",
        piprop: "thumbnail",
        pithumbsize: 300,
        pilicense: "any",
        exintro: 1,
        explaintext: 1,
        exsentences: 4,
        exlimit: TITULOS_POR_PETICION,
        titles: lote.join("|"),
        format: "json",
        formatversion: 2,
        origin: "*",
      });
      try {
        return await pedirJSON(url, { signal });
      } catch (error) {
        if (esCancelacion(error)) throw error;
        return null; // ese lote se queda sin portada ni descripción
      }
    })
  );

  // Título del artículo -> URL de la imagen y -> texto de la introducción.
  const portadas = new Map();
  const descripciones = new Map();
  for (const respuesta of respuestas) {
    for (const pagina of respuesta?.query?.pages ?? []) {
      if (pagina.thumbnail?.source) portadas.set(pagina.title, pagina.thumbnail.source);
      if (pagina.extract?.trim()) descripciones.set(pagina.title, pagina.extract.trim());
    }
  }

  return obras.map((obra) => {
    const titulo = obra.externalIds?.wikipediaEn;
    return {
      ...obra,
      cover: portadas.get(titulo) ?? obra.cover,
      description: obra.description ?? descripciones.get(titulo) ?? null,
    };
  });
}

// ===========================================================================
// 5. OBRAS POR ID DE WIKIDATA
// ===========================================================================
//
// Los datos del usuario (biblioteca, progreso, favoritos) solo guardan el ID
// de Wikidata de cada obra. Todo lo demás (título, año, formato, autor,
// saga y portada) se pide aquí.

// Una sola consulta para todas las obras pedidas.
// - formato: "Película" si es una película (P31 = Q11424), "Serie" si es
//   una serie de televisión (Q5398426) y "Libro" en cualquier otro caso.
// - autor y saga: los del propio libro o, si es una película, los del libro
//   en el que se basa (P144).
const consultaObras = (ids) => `
SELECT ?obra ?obraLabel ?formato ?year ?articuloEn ?autorLabel ?generoLabel ?saga ?sagaLabel WHERE {
  VALUES ?obra { ${ids.map((id) => `wd:${id}`).join(" ")} }
  BIND(
    IF(EXISTS {
      ?obra wdt:P31/wdt:P279* wd:Q11424
    }, "Película",
    IF(EXISTS {
      ?obra wdt:P31/wdt:P279* wd:Q5398426
    }, "Serie",
    IF(
      EXISTS { ?obra wdt:P31/wdt:P279* wd:Q7777570 } ||
      EXISTS { ?obra wdt:P31/wdt:P279* wd:Q25379 },
      "Obra de teatro",
      IF(
        EXISTS { ?obra wdt:P31/wdt:P279* wd:Q7725634 },
        "Libro",
        "Otra obra"
      )
    ))) AS ?formato
  )
  OPTIONAL { ?obra wdt:P136 ?genero . }
  ${SPARQL_OBRA_SAGA}
}`;

// Pide varias obras por su ID de Wikidata. Los IDs que no tienen forma de ID
// se ignoran (así un "RELLENAR_..." en el JSON no rompe la consulta).
// Devuelve las obras con portada, ordenadas por año.
export async function obtenerObras(ids, { signal } = {}) {
  const validos = [...new Set(ids)].filter((id) => ID_WIKIDATA.test(id ?? ""));
  if (validos.length === 0) return [];
  const obras = adaptarObrasWikidata(await pedirSparql(consultaObras(validos), { signal }));
  return añadirDatosWikipedia(obras, { signal });
}

// Una sola obra por su ID. Devuelve null si no existe.
export async function obtenerObra(id, opciones) {
  const [obra] = await obtenerObras([id], opciones);
  return obra ?? null;
}

