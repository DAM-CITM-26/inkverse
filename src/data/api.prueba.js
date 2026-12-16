// src/data/api.prueba.js
//
// Pruebas de api.js SIN conexión: se sustituye fetch por una versión falsa
// que devuelve respuestas preparadas y apunta qué URLs se han pedido.
// Comprueba que se construyen bien las peticiones, que se lanza error si
// res.ok es false y que la cancelación funciona.
//
// Ejecutar: node src/data/api.prueba.js

import assert from "node:assert/strict";
import {
  buscarLibros,
  buscarSeries,
  obtenerDetalleObra,
  obtenerAdaptaciones,
  ErrorApi,
  esCancelacion,
} from "./api.js";

// fetch falso: responde con lo que diga "siguienteRespuesta".
const pedidas = [];
let siguienteRespuesta;
globalThis.fetch = async (url, { signal } = {}) => {
  if (signal?.aborted) throw new DOMException("Cancelada", "AbortError");
  pedidas.push(new URL(url));
  const { status = 200, cuerpo } = siguienteRespuesta;
  return { ok: status >= 200 && status < 300, status, json: async () => cuerpo };
};
const responder = (cuerpo, status = 200) => (siguienteRespuesta = { cuerpo, status });

// Búsqueda de libros: parámetros codificados y respuesta adaptada.
responder({ docs: [{ key: "/works/OL5735363W", title: "The Hunger Games", first_publish_year: 2008, cover_i: 1 }] });
const libros = await buscarLibros("los juegos del hambre");
assert.equal(pedidas.at(-1).searchParams.get("title"), "los juegos del hambre");
assert.equal(libros[0].externalIds.openLibrary, "OL5735363W");

// Búsqueda de series: TVmaze devuelve [{ score, show }].
responder([{ score: 1, show: { id: 82, name: "Game of Thrones", premiered: "2011-04-17" } }]);
assert.equal((await buscarSeries("thrones"))[0].year, 2011);

// Detalle con ID de Open Library: pide por key y gana el título local.
responder({ docs: [{ key: "/works/OL5735363W", title: "The Hunger Games", first_publish_year: 2008, cover_i: 1 }] });
const obra = { id: 1, title: "Los juegos del hambre", format: "Libro", year: 2008, externalIds: { openLibrary: "OL5735363W" } };
const detalle = await obtenerDetalleObra(obra);
assert.equal(pedidas.at(-1).searchParams.get("q"), "key:/works/OL5735363W");
assert.equal(detalle.title, "Los juegos del hambre");
assert.equal(detalle.cover, "https://covers.openlibrary.org/b/id/1-M.jpg");

// Detalle con ID de Wikidata: el ID va dentro de la consulta SPARQL.
const fila = (year) => ({ film: { value: "http://www.wikidata.org/entity/Q102448" }, filmLabel: { value: "Azkaban" }, year: { value: String(year) } });
responder({ results: { bindings: [fila(2022), fila(2004)] } });
const peli = await obtenerDetalleObra({ id: 9, title: "El prisionero de Azkaban", format: "Película", year: 2004, externalIds: { wikidata: "Q102448" } });
assert.match(pedidas.at(-1).searchParams.get("query"), /wd:Q102448/);
assert.equal(peli.title, "El prisionero de Azkaban");

// Sin ID: busca por título y elige el resultado con el mismo año.
responder({ docs: [
  { key: "/works/OL1W", title: "Dune Messiah", first_publish_year: 1969 },
  { key: "/works/OL2W", title: "Dune", first_publish_year: 1965 },
] });
const dune = await obtenerDetalleObra({ id: 11, title: "Dune", format: "Libro", year: 1965, externalIds: {} });
assert.equal(dune.externalIds.openLibrary, "OL2W");

// Adaptaciones: ordenadas por año, las de sin año al final.
responder({ results: { bindings: [
  { film: { value: "http://www.wikidata.org/entity/Q2" }, filmLabel: { value: "B" }, year: { value: "2013" } },
  { film: { value: "http://www.wikidata.org/entity/Q3" }, filmLabel: { value: "C" } },
  { film: { value: "http://www.wikidata.org/entity/Q1" }, filmLabel: { value: "A" }, year: { value: "2012" } },
] } });
const adaptaciones = await obtenerAdaptaciones("Suzanne Collins");
assert.deepEqual(adaptaciones.map((p) => p.title), ["A", "B", "C"]);
assert.match(pedidas.at(-1).searchParams.get("query"), /"Suzanne Collins"@en/);

// res.ok false -> ErrorApi con el código HTTP.
responder(null, 503);
await assert.rejects(buscarLibros("dune"), (e) => e instanceof ErrorApi && e.status === 503);

// Cancelación: se propaga como AbortError, no como ErrorApi.
const control = new AbortController();
control.abort();
await assert.rejects(buscarLibros("dune", { signal: control.signal }), (e) => esCancelacion(e));

console.log("✅ Todas las pruebas de api.js pasan");

// ---------------------------------------------------------------------------
// Obras por ID de Wikidata (+ portadas de Wikipedia)
// ---------------------------------------------------------------------------
{
  const { obtenerObras, obtenerObra } = await import("./api.js");
  const ent = (id) => ({ value: `http://www.wikidata.org/entity/${id}` });
  const txt = (valor) => ({ value: String(valor) });
  const respuestas = {
    wikidata: { results: { bindings: [
      { obra: ent("Q212965"), obraLabel: txt("Los juegos del hambre"), formato: txt("Película"), year: txt(2012),
        autorLabel: txt("Suzanne Collins"), saga: ent("Q11679"), sagaLabel: txt("Los juegos del hambre"),
        articuloEn: txt("The Hunger Games (film)"), generoLabel: txt("ciencia ficción") },
      { obra: ent("Q212965"), obraLabel: txt("Los juegos del hambre"), formato: txt("Película"), year: txt(2012),
        autorLabel: txt("Suzanne Collins"), generoLabel: txt("distopía") },
    ] } },
    wikipedia: { query: { pages: [{ title: "The Hunger Games (film)", thumbnail: { source: "https://upload.wikimedia.org/poster.jpg" },
      extract: "The Hunger Games is a 2012 dystopian film." }] } },
  };
  globalThis.fetch = async (url) => {
    const u = new URL(url);
    pedidas.push(u);
    const cuerpo = u.hostname === "query.wikidata.org" ? respuestas.wikidata : respuestas.wikipedia;
    return { ok: true, status: 200, json: async () => cuerpo };
  };

  // Los IDs que no tienen forma de ID de Wikidata no llegan a la consulta.
  const obras = await obtenerObras(["Q212965", "RELLENAR_LIBRO", "Q212965"]);
  const consulta = pedidas.at(-2).searchParams.get("query");
  assert.match(consulta, /VALUES \?obra \{ wd:Q212965 \}/);
  assert.equal(obras.length, 1);
  assert.equal(obras[0].format, "Película");
  assert.equal(obras[0].author, "Suzanne Collins");
  assert.deepEqual(obras[0].saga, { id: "Q11679", title: "Los juegos del hambre" });
  assert.equal(obras[0].cover, "https://upload.wikimedia.org/poster.jpg");
  // Géneros (de Wikidata) y descripción (de Wikipedia).
  assert.match(consulta, /wdt:P136/);
  assert.deepEqual(obras[0].genres, ["ciencia ficción", "distopía"]);
  assert.equal(obras[0].description, "The Hunger Games is a 2012 dystopian film.");
  // La petición a Wikipedia pide la introducción en texto plano.
  const peticionWikipedia = pedidas.at(-1).searchParams;
  assert.equal(peticionWikipedia.get("prop"), "pageimages|extracts");
  assert.equal(peticionWikipedia.get("exintro"), "1");
  assert.equal(peticionWikipedia.get("explaintext"), "1");

  // Sin IDs válidos no se hace ninguna petición.
  const antes = pedidas.length;
  assert.deepEqual(await obtenerObras(["RELLENAR"]), []);
  assert.equal(await obtenerObra("nada"), null);
  assert.equal(pedidas.length, antes);
}
console.log("✅ Obras por ID de Wikidata");

// ---------------------------------------------------------------------------
// Libro de Open Library por ID: la descripción se pide aparte
// ---------------------------------------------------------------------------
{
  const { obtenerObraPorIdExterno } = await import("./api.js");
  const buscador = { docs: [{ key: "/works/OL5735363W", title: "The Hunger Games", first_publish_year: 2008, subject: ["Dystopias"] }] };
  let descripcion = { description: { type: "/type/text", value: "A dystopian novel.\r\n----------\r\nContains: credits" } };
  globalThis.fetch = async (url) => {
    const u = new URL(url);
    pedidas.push(u);
    const cuerpo = u.pathname.startsWith("/works/") ? descripcion : buscador;
    return { ok: true, status: 200, json: async () => cuerpo };
  };

  const libro = await obtenerObraPorIdExterno("ol-OL5735363W");
  assert.equal(pedidas.at(-1).pathname, "/works/OL5735363W.json");
  // Se guarda solo el texto, sin la línea de guiones ni lo que sigue.
  assert.equal(libro.description, "A dystopian novel.");
  assert.deepEqual(libro.genres, ["Dystopias"]);

  // La descripción también puede llegar como texto simple.
  descripcion = { description: "Just text." };
  assert.equal((await obtenerObraPorIdExterno("ol-OL5735363W")).description, "Just text.");

  // Si Open Library no da descripción o falla, el libro sigue funcionando.
  descripcion = {};
  assert.equal((await obtenerObraPorIdExterno("ol-OL5735363W")).description, null);
  globalThis.fetch = async (url) => {
    if (new URL(url).pathname.startsWith("/works/")) return { ok: false, status: 500, json: async () => null };
    return { ok: true, status: 200, json: async () => buscador };
  };
  assert.equal((await obtenerObraPorIdExterno("ol-OL5735363W")).description, null);
}
console.log("✅ Descripción de libros de Open Library");