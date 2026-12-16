// src/hooks/useWorks.js
//
// Obtiene una LISTA de obras desde la API a partir de sus IDs de Wikidata
// (Home, perfil...). No usa ningún JSON local: los datos del usuario
// (progreso, estado...) se combinan después con combinarConBiblioteca.
//
// - data: las obras que ya han llegado, en el mismo orden que los ids.
//   Los IDs que no son válidos o que Wikidata no tiene no aparecen.
// - loading: true mientras falta alguna obra por llegar.
// - error: el error de la última petición, si falló.
// - retry(): vuelve a pedir las que faltan.
//
// Uso:
//   const { data, loading, error, retry } = useWorks(["Q212965", "Q102448"]);

import { useCallback, useEffect, useState } from "react";
import { obtenerObras, esCancelacion } from "../data/api.js";
import { cacheObras } from "../utils/cacheObras.js";
import { ID_WIKIDATA } from "../constants/index.js";

export function useWorks(ids) {
  // Solo los IDs con forma de ID de Wikidata (un "RELLENAR_..." se ignora).
  const validos = ids.filter((id) => ID_WIKIDATA.test(id ?? ""));

  // Los arrays son nuevos en cada render (["Q1"] !== ["Q1"]), así que el
  // efecto depende de un texto con los ids ("Q1,Q2"), que sí se puede comparar.
  const clave = validos.join(",");

  const [intento, setIntento] = useState(0);
  const [resultado, setResultado] = useState({ clave: null, error: null });
  const claveIntento = `${clave}:${intento}`;

  useEffect(() => {
    // Obras que aún no están en caché.
    const pendientes = clave.split(",").filter((id) => id && !cacheObras.has(id));
    if (pendientes.length === 0) return;

    const control = new AbortController();

    // Función async creada dentro del efecto: una sola petición para todas.
    async function cargar() {
      try {
        const obras = await obtenerObras(pendientes, { signal: control.signal });
        for (const obra of obras) cacheObras.set(obra.id, obra);
        // Los IDs que Wikidata no devolvió se guardan como null para no
        // volver a pedirlos (no existen).
        for (const id of pendientes) {
          if (!cacheObras.has(id)) cacheObras.set(id, null);
        }
        setResultado({ clave: claveIntento, error: null });
      } catch (error) {
        if (esCancelacion(error)) return;
        setResultado({ clave: claveIntento, error });
      }
    }

    cargar();

    // Limpieza: cancela la petición al desmontar o si cambian los ids.
    return () => control.abort();
  }, [clave, claveIntento]);

  const retry = useCallback(() => setIntento((n) => n + 1), []);

  const data = validos.map((id) => cacheObras.get(id)).filter(Boolean);
  const faltan = validos.some((id) => !cacheObras.has(id));
  const terminado = resultado.clave === claveIntento;

  return {
    data,
    loading: faltan && !terminado,
    error: faltan && terminado ? resultado.error : null,
    retry,
  };
}
