// src/utils/resenas.prueba.js
//
// Pruebas de resenas.js: reseñas por obra, campos de spoiler en los datos
// reales y detección de reseñas con spoiler (sin falsos positivos).
//
// ¿CÓMO SE EJECUTA?
//   node src/utils/resenas.prueba.js

import assert from "node:assert/strict";
import {
  obtenerResenasDeObra,
  tieneSpoiler,
  filtrarResenasConSpoiler,
} from "./resenas.js";
import { readFileSync } from "node:fs";

// Reseñas reales del proyecto, para comprobar que los datos tienen los campos de spoiler.
const resenasReales = JSON.parse(
  readFileSync(new URL("../data/resenas.json", import.meta.url), "utf8")
);

// Dos obras locales, cada una con su ID de Wikidata.
const obras = [
  { id: 1, externalIds: { wikidata: "Q1" } },
  { id: 2, externalIds: { wikidata: "Q2" } },
  { id: 3, externalIds: { wikidata: "Q3" } },
];

// Reseñas mezcladas de varias obras.
const resenas = [
  { id: 10, obraId: 1, props: { username: "ana", rating: 5 } },
  { id: 11, obraId: 2, props: { username: "luis", rating: 3 } },
  { id: 12, obraId: 1, props: { username: "eva", rating: 4 } },
];

// La obra Q1 (id local 1) solo recibe sus dos reseñas, en orden.
assert.deepEqual(
  obtenerResenasDeObra(resenas, obras, "Q1").map((r) => r.id),
  [10, 12]
);

// La obra Q2 solo recibe la suya.
assert.deepEqual(
  obtenerResenasDeObra(resenas, obras, "Q2").map((r) => r.id),
  [11]
);

// Una obra local sin reseñas devuelve un array vacío.
assert.deepEqual(obtenerResenasDeObra(resenas, obras, "Q3"), []);

// Una obra que no está en obras.json también devuelve un array vacío.
assert.deepEqual(obtenerResenasDeObra(resenas, obras, "Q999"), []);

// Todas las reseñas reales tienen un campo booleano para marcar spoilers
// y un spoilerText de tipo string (aunque esté vacío).
for (const resena of resenasReales) {
  assert.equal(typeof resena.props.spoiler, "boolean", `Reseña ${resena.id} sin spoiler booleano`);
  assert.equal(typeof resena.props.spoilerText, "string", `Reseña ${resena.id} sin spoilerText`);
  if (!resena.props.spoiler) {
    assert.equal(resena.props.spoilerText, "", `Reseña ${resena.id} sin spoiler pero con spoilerText`);
  }
}

// --- Detección de spoilers ---

// Casos límite: solo spoiler === true cuenta como spoiler.
assert.equal(tieneSpoiler({ props: { spoiler: true } }), true);
assert.equal(tieneSpoiler({ props: { spoiler: false } }), false);
assert.equal(tieneSpoiler({ props: {} }), false);                    // sin campo
assert.equal(tieneSpoiler({ props: { spoiler: "true" } }), false);   // string, no booleano
assert.equal(tieneSpoiler({ props: { spoiler: "false" } }), false);  // string "truthy"
assert.equal(tieneSpoiler({}), false);                               // sin props
assert.equal(tieneSpoiler(undefined), false);

// Una reseña sin spoiler pero con spoilerText NO se clasifica como spoiler.
assert.equal(tieneSpoiler({ props: { spoiler: false, spoilerText: "algo" } }), false);

// Con los datos reales: las marcadas son 1, 3 y 6...
assert.deepEqual(filtrarResenasConSpoiler(resenasReales).map((r) => r.id), [1, 3, 6]);

// ...y ninguna de las demás se cuela como spoiler.
const sinSpoiler = resenasReales.filter((r) => !tieneSpoiler(r));
assert.deepEqual(sinSpoiler.map((r) => r.id), [2, 4, 5]);
for (const resena of sinSpoiler) {
  assert.equal(resena.props.spoiler, false, `Reseña ${resena.id} mal clasificada`);
}

// Una lista vacía devuelve una lista vacía.
assert.deepEqual(filtrarResenasConSpoiler([]), []);

console.log("✅ Todas las pruebas de resenas.js han pasado");