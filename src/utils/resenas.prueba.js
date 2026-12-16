// src/utils/resenas.prueba.js
//
// Pruebas de obtenerResenasDeObra: comprueba que una obra solo recibe
// sus propias reseñas y que una obra sin reseñas devuelve [].
//
// ¿CÓMO SE EJECUTA?
//   node src/utils/resenas.prueba.js

import assert from "node:assert/strict";
import { obtenerResenasDeObra } from "./resenas.js";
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

console.log("✅ Todas las pruebas de resenas.js han pasado");