// src/hooks/useSearch.js
//
// Búsqueda contra la API mientras el usuario escribe.
//
// - Usa el término con debounce: no busca en cada tecla, sino cuando el
//   usuario deja de escribir durante "delay" ms.
// - No busca si el campo está vacío.
// - Si el término cambia, cancela la petición anterior.
// - Guarda los resultados en una caché simple para no repetir búsquedas.
//
// Uso:
//   const [termino, setTermino] = useState("");
//   const { results, loading, error, empty, retry } = useSearch(termino);
//   const { results } = useSearch(termino, { formato: "Libro" });
//
// formato: "all" (los tres a la vez), "Libro", "Película" o "Serie".

import { useCallback, useEffect, useState } from "react";
import { buscarObras, esCancelacion } from "../data/api.js";
import { useDebounce } from "./useDebounce.js";
import { normalizarTexto } from "../utils/normalizarTexto.js";

const FORMATOS = ["Libro", "Película", "Serie"];

// Caché simple en memoria: "formato:texto" -> resultados.
const cache = new Map();

// Con formato "all" se busca en las tres APIs en paralelo.
// allSettled espera a todas aunque alguna falle: si al menos una responde,
// se muestran sus resultados; solo es error si fallan todas.
async function buscarEnApi(texto, formato, signal) {
  if (formato !== "all") {
    return { results: await buscarObras(texto, formato, { signal }), completa: true };
  }

  const respuestas = await Promise.allSettled(
    FORMATOS.map((f) => buscarObras(texto, f, { signal }))
  );
  // allSettled no lanza al cancelar: hay que comprobarlo a mano.
  if (signal.aborted) throw new DOMException("Búsqueda cancelada", "AbortError");

  const correctas = respuestas.filter((r) => r.status === "fulfilled");
  if (correctas.length === 0) throw respuestas[0].reason;

  return {
    results: correctas.flatMap((r) => r.value).filter(Boolean),
    completa: correctas.length === respuestas.length,
  };
}

export function useSearch(termino, { formato = "all", delay = 400 } = {}) {
  const textoActual = (termino ?? "").trim();
  const texto = useDebounce(textoActual, delay);

  const [intento, setIntento] = useState(0);
  const [resultado, setResultado] = useState({ clave: null, results: [], error: null });

  const claveCache = `${formato}:${normalizarTexto(texto)}`;
  const clave = `${claveCache}:${intento}`;

  useEffect(() => {
    // Campo vacío o búsqueda ya hecha: no se pide nada.
    if (!texto || cache.has(claveCache)) return;

    const control = new AbortController();

    async function buscar() {
      try {
        const { results, completa } = await buscarEnApi(texto, formato, control.signal);
        // Si alguna API falló, no se guarda: así se reintenta la próxima vez.
        if (completa) cache.set(claveCache, results);
        setResultado({ clave, results, error: null });
      } catch (error) {
        if (esCancelacion(error)) return;
        setResultado({ clave, results: [], error });
      }
    }

    buscar();

    // Si el término cambia (o se desmonta), se cancela la búsqueda anterior.
    return () => control.abort();
  }, [clave, claveCache, texto, formato]);

  const retry = useCallback(() => {
    cache.delete(claveCache);
    setIntento((n) => n + 1);
  }, [claveCache]);

  // Mientras el usuario sigue escribiendo, el texto con debounce aún no se
  // ha actualizado: se considera que está cargando.
  const escribiendo = textoActual !== texto;

  let estado;
  if (!textoActual) {
    estado = { results: [], loading: false, error: null };
  } else if (escribiendo) {
    estado = { results: [], loading: true, error: null };
  } else if (cache.has(claveCache)) {
    estado = { results: cache.get(claveCache), loading: false, error: null };
  } else if (resultado.clave === clave) {
    estado = { results: resultado.results, loading: false, error: resultado.error };
  } else {
    estado = { results: [], loading: true, error: null };
  }

  return {
    ...estado,
    // Búsqueda terminada, sin error y sin resultados.
    empty: Boolean(textoActual) && !estado.loading && !estado.error && estado.results.length === 0,
    retry,
  };
}
