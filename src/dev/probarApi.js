// src/dev/probarApi.js
//
// SOLO PARA DESARROLLO. Se carga desde main.jsx únicamente con npm run dev
// (import.meta.env.DEV); no entra en el build de producción.
//
// Al abrir la app, llama a cada función de api.js y muestra en la consola
// del navegador (F12 -> Consola) lo que devuelve cada API, ya adaptado.
//
// Además deja las funciones en window.api para probarlas a mano desde la
// consola, por ejemplo:
//   await api.buscarLibros("dune")
//   await api.obtenerAdaptaciones("J.K. Rowling")

import * as api from "../data/api.js";
import obras from "../data/obras.json";
import universos from "../data/universos.json";

window.api = api;

// Ejecuta una prueba, mide lo que tarda y muestra el resultado (o el error)
// en un grupo plegable de la consola.
async function probar(titulo, peticion) {
  const inicio = performance.now();
  try {
    const datos = await peticion();
    const ms = Math.round(performance.now() - inicio);
    console.groupCollapsed(`✅ ${titulo} (${ms} ms)`);
    // console.table muestra los arrays de objetos como una tabla.
    if (Array.isArray(datos)) console.table(datos.map(resumir));
    console.log(datos); // el objeto completo, para desplegarlo
    console.groupEnd();
  } catch (error) {
    console.groupCollapsed(`❌ ${titulo}`);
    console.error(error);
    if (error instanceof api.ErrorApi) console.log("status:", error.status, "url:", error.url);
    console.groupEnd();
  }
}

// Aplana externalIds para que se vean como columnas en la tabla.
const resumir = (obra) =>
  obra && { ...obra, externalIds: JSON.stringify(obra.externalIds) };

async function probarTodo() {
  console.log("%c🔎 Probando la API de Inkverse", "font-weight: bold; font-size: 14px");

  // 1. Búsquedas
  await probar('buscarLibros("los juegos del hambre")', () => api.buscarLibros("los juegos del hambre"));
  await probar('buscarPeliculas("juegos del hambre")', () => api.buscarPeliculas("juegos del hambre"));
  await probar('buscarSeries("game of thrones")', () => api.buscarSeries("game of thrones"));

  // 2. Detalle de cada obra de obras.json (con ID o buscando por título)
  await probar("obtenerDetalleObra → todas las obras de obras.json", async () => {
    const resultados = await Promise.allSettled(obras.map((o) => api.obtenerDetalleObra(o)));
    return resultados.map((r, i) =>
      r.status === "fulfilled" ? r.value : { ...obras[i], error: r.reason.message }
    );
  });

  // 3. Adaptaciones del autor de cada universo
  for (const universo of universos) {
    await probar(`obtenerAdaptaciones("${universo.author}")`, () =>
      api.obtenerAdaptaciones(universo.author)
    );
  }

  console.log("%cFin. Prueba a mano: await api.buscarLibros(\"dune\")", "color: gray");
}

probarTodo();