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