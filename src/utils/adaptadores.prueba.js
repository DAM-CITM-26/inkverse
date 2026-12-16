// src/utils/adaptadores.prueba.js
//
// ¿QUÉ ES ESTE ARCHIVO?
// ---------------------
// Pruebas automáticas de adaptadores.js. Comprueba que cada adaptador
// transforma bien respuestas reales de las APIs.
//
// ¿CÓMO SE EJECUTA?
//   node src/utils/adaptadores.prueba.js
// (El proyecto tiene que usar módulos ES, es decir, "type": "module" en
// package.json, porque el archivo usa import.)
//
// ¿CÓMO FUNCIONA?
// No usa ningún framework de pruebas, solo el módulo "assert" que viene con
// Node. Cada assert comprueba una condición:
//   - Si se cumple, no pasa nada y el programa sigue.
//   - Si NO se cumple, lanza un error que dice qué valor se esperaba y cuál
//     se obtuvo, y el programa se detiene ahí.
// Por eso, si se llega a la última línea y aparece el mensaje "✅", todas
// las comprobaciones han pasado.

// "assert/strict" compara con igualdad estricta (===), así que 2008 y "2008"
// se consideran distintos. Es lo que queremos: el año debe ser un número.
//   assert.equal(a, b)     -> a y b son iguales (valores simples).
//   assert.deepEqual(a, b) -> a y b tienen el mismo contenido (objetos/arrays).
import assert from "node:assert/strict";
import {
  adaptarLibroOpenLibrary,
  adaptarPeliculasWikidata,
  adaptarSerieTvmaze,
  adaptarObrasWikidata,
  enriquecerObra,
} from "./adaptadores.js";

// ---------------------------------------------------------------------------
// OPEN LIBRARY
// (resultado real de la búsqueda "the hunger games")
// ---------------------------------------------------------------------------
// Se le pasa un "doc" tal como lo devuelve la API. Incluye author_name, que el
// adaptador no usa: así se comprueba que los campos sobrantes no molestan.
const libro = adaptarLibroOpenLibrary({
  author_name: ["Suzanne Collins"],
  cover_i: 12646537,
  first_publish_year: 2008,
  key: "/works/OL5735363W",
  title: "The Hunger Games",
});
// El año es el número 2008.
assert.equal(libro.year, 2008);
// La URL de la portada se construye a partir de cover_i.
assert.equal(libro.cover, "https://covers.openlibrary.org/b/id/12646537-M.jpg");
// El ID se extrae de la ruta "/works/OL5735363W" quitando "/works/".
assert.deepEqual(libro.externalIds, { openLibrary: "OL5735363W" });

// ---------------------------------------------------------------------------
// WIKIDATA
// (filas reales; el título de Azkaban lo he completado yo porque la consola
// lo cortaba)
// ---------------------------------------------------------------------------
// Función auxiliar para no repetir la estructura de cada fila SPARQL.
// Construye { film: {value}, filmLabel: {value}, year: {value} } igual que la
// API. El año se pasa a texto con String() porque Wikidata lo envía como texto.
const fila = (id, etiqueta, year) => ({
  film: { value: `http://www.wikidata.org/entity/${id}` },
  filmLabel: { value: etiqueta },
  year: { value: String(year) },
});

// Cinco filas pensadas para probar los tres casos especiales:
const peliculas = adaptarPeliculasWikidata({
  results: {
    bindings: [
      // Caso 1: fila idéntica repetida -> debe quedar una sola película.
      fila("Q212965", "Los juegos del hambre", 2012),
      fila("Q212965", "Los juegos del hambre", 2012),
      // Caso 2: misma película con dos años, el más reciente primero
      // -> debe quedarse 2004 (el más antiguo), aunque llegue después.
      fila("Q102448", "Harry Potter y el prisionero de Azkaban", 2022),
      fila("Q102448", "Harry Potter y el prisionero de Azkaban", 2004),
      // Caso 3: la etiqueta es el propio ID (no tiene título)
      // -> title debe ser null.
      fila("Q60834962", "Q60834962", 2021),
    ],
  },
});
// 5 filas pero 3 películas distintas: los duplicados se han unido.
assert.equal(peliculas.length, 3);
// .find() busca en el array la película con ese ID de Wikidata.
assert.equal(peliculas.find((p) => p.externalIds.wikidata === "Q102448").year, 2004);
assert.equal(peliculas.find((p) => p.externalIds.wikidata === "Q60834962").title, null);

// ---------------------------------------------------------------------------
// TVMAZE
// (Game of Thrones, datos reales)
// ---------------------------------------------------------------------------
const serie = adaptarSerieTvmaze({
  id: 82,
  name: "Game of Thrones",
  premiered: "2011-04-17",
  image: { medium: "https://static.tvmaze.com/uploads/images/medium_portrait/498/1245274.jpg" },
  externals: { imdb: "tt0944947" },
});
// De la fecha completa "2011-04-17" solo se queda el año, como número.
assert.equal(serie.year, 2011);
// El ID de IMDb se copia desde externals.
assert.equal(serie.externalIds.imdb, "tt0944947");

// ---------------------------------------------------------------------------
// VALORES POR DEFECTO Y REGLA "GANA LO LOCAL"
// ---------------------------------------------------------------------------
// Un doc vacío no rompe nada: la portada que falta es null, no undefined.
assert.equal(adaptarLibroOpenLibrary({}).cover, null);
// Sin doc no hay obra.
assert.equal(adaptarLibroOpenLibrary(null), null);

// Obra local con título en español y sin portada.
const obra = { id: 1, title: "Los juegos del hambre", year: 2008, externalIds: {} };
// Se combina con el libro de Open Library de arriba (título en inglés y con portada).
const resultado = enriquecerObra(obra, libro);
// El título local se mantiene: no se sustituye por "The Hunger Games".
assert.equal(resultado.title, "Los juegos del hambre"); // no pasa a inglés
// La portada no existía en local, así que se toma la de la API.
assert.equal(resultado.cover, libro.cover);
// La obra original sigue igual: enriquecerObra devolvió un objeto nuevo.
assert.equal(obra.cover, undefined); // no modifica el original (función pura)

// ---------------------------------------------------------------------------
// OBRAS DE WIKIDATA POR ID: géneros y descripción
// ---------------------------------------------------------------------------
// Una obra con varios géneros llega en varias filas: se junta en una sola,
// sin repetir géneros y sin guardar etiquetas que son solo un ID ("Q123").
const entidad = (id) => ({ value: `http://www.wikidata.org/entity/${id}` });
const filaObra = (genero, year) => ({
  obra: entidad("Q212965"),
  obraLabel: { value: "Los juegos del hambre" },
  formato: { value: "Libro" },
  year: { value: String(year) },
  ...(genero ? { generoLabel: { value: genero } } : {}),
});
const [obraWd] = adaptarObrasWikidata({
  results: { bindings: [
    filaObra("ciencia ficción", 2008),
    filaObra("distopía", 2008),
    filaObra("ciencia ficción", 2009), // repetido: no se añade otra vez
    filaObra("Q123", 2008),            // sin nombre real: se ignora
    filaObra(null, 2008),              // fila sin género
  ] },
});
assert.deepEqual(obraWd.genres, ["ciencia ficción", "distopía"]);
// La descripción empieza en null (regla 2); api.js la rellena desde Wikipedia.
assert.equal(obraWd.description, null);
// Una obra sin ningún género tiene lista vacía, no undefined.
assert.deepEqual(adaptarObrasWikidata({ results: { bindings: [filaObra(null, 2008)] } })[0].genres, []);

// Si se llega aquí, ningún assert ha fallado.
console.log("✅ Todas las pruebas pasan");