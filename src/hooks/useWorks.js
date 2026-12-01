// src/hooks/useWorks.js
//
// Como useWork, pero para una LISTA de obras (Home, página de universo...).
// Recibe los ids y devuelve las obras enriquecidas con la API.
//
// - data: siempre tiene las obras. Mientras carga, o si la API falla con
//   alguna, esa obra sale con sus datos locales (respaldo de los JSON).
// - loading: true mientras hay obras pendientes de la API.
// - error: el primer error si alguna obra falló (las demás se muestran igual).
// - retry(): vuelve a pedir solo las que fallaron.
//
// Uso:
//   const { data, loading, error, retry } = useWorks([1, 2, 4]);

import { useCallback, useEffect, useState } from "react";
import obrasLocales from "../data/obras.json";
import universosLocales from "../data/universos.json";
import { obtenerDetalleObra } from "../data/api.js";
import { buscarObraPorID } from "../utils/obras.js";
import { obtenerAutorDeObra } from "../utils/universos.js";
import { cacheObras } from "./cacheObras.js";

export function useWorks(ids) {
  // Los arrays son nuevos en cada render ([1,2] !== [1,2]), así que el
  // efecto depende de un texto con los ids ("1,2"), que sí se puede comparar.
  const clave = ids.join(",");

  const [intento, setIntento] = useState(0);
  const [resultado, setResultado] = useState({ clave: null, error: null });
  const claveIntento = `${clave}:${intento}`;

  useEffect(() => {
    // Obras que aún no están en caché (y que existen en obras.json).
    const pendientes = clave
      .split(",")
      .filter(Boolean)
      .map(Number)
      .filter((id) => !cacheObras.has(id))
      .map((id) => buscarObraPorID(obrasLocales, id))
      .filter(Boolean);

    if (pendientes.length === 0) return;

    const control = new AbortController();

    async function cargar() {
      // allSettled espera a todas aunque alguna falle.
      // A cada obra se le pasa el autor de su universo, para que api.js
      // pueda buscarla bien cuando no tiene ID externo.
      const respuestas = await Promise.allSettled(
        pendientes.map((obra) =>
          obtenerDetalleObra(obra, {
            signal: control.signal,
            autor: obtenerAutorDeObra(universosLocales, obra),
          })
        )
      );
      // Si se canceló mientras tanto, no se toca el estado.
      if (control.signal.aborted) return;

      respuestas.forEach((r, i) => {
        if (r.status === "fulfilled") cacheObras.set(pendientes[i].id, r.value);
      });
      const fallo = respuestas.find((r) => r.status === "rejected");
      setResultado({ clave: claveIntento, error: fallo ? fallo.reason : null });
    }

    cargar();
    return () => control.abort();
  }, [clave, claveIntento]);

  const retry = useCallback(() => setIntento((n) => n + 1), []);

  // Para cada id: la versión de la API si ya está; si no, la local.
  const data = ids
    .map((id) => cacheObras.get(id) ?? buscarObraPorID(obrasLocales, id))
    .filter(Boolean);
  const faltan = ids.some((id) => !cacheObras.has(id) && buscarObraPorID(obrasLocales, id));
  const terminado = resultado.clave === claveIntento;

  return {
    data,
    loading: faltan && !terminado,
    error: terminado ? resultado.error : null,
    retry,
  };
}