// src/hooks/useSaga.js
//
// Obtiene un universo (saga) entero desde la API: datos de la saga y todas
// sus obras (libros y películas), sin usar los JSON locales.
//
// Se puede pedir de dos formas:
//   useSaga({ autor: "Suzanne Collins", saga: "The Hunger Games" })  // Home
//   useSaga({ id: "Q..." })                                          // /universe/:id
//
// Devuelve { data, loading, error, notFound, retry }.

import { useCallback, useEffect, useState } from "react";
import { obtenerSaga, obtenerSagaPorNombre, esCancelacion } from "../data/api.js";

const ID_WIKIDATA = /^Q\d+$/;

// Caché simple: la saga se guarda con su clave de búsqueda y también con su
// ID. Así, al pulsar la tarjeta de Home, la página del universo ya la tiene
// y no repite la petición.
const cache = new Map();

export function useSaga({ id, autor, saga } = {}) {
  // Un id tiene que tener forma de ID de Wikidata; un nombre necesita autor y saga.
  const valida = id ? ID_WIKIDATA.test(id) : Boolean(autor && saga);
  const clave = id ? `id:${id}` : `nombre:${autor}|${saga}`.toLowerCase();

  const [intento, setIntento] = useState(0);
  const [resultado, setResultado] = useState({ clave: null, data: null, error: null });
  const claveIntento = `${clave}:${intento}`;

  useEffect(() => {
    if (!valida || cache.has(clave)) return;

    const control = new AbortController();

    // Función async creada dentro del efecto.
    async function cargar() {
      try {
        const datos = id
          ? await obtenerSaga(id, { signal: control.signal })
          : await obtenerSagaPorNombre(autor, saga, { signal: control.signal });

        if (datos) {
          cache.set(clave, datos);
          cache.set(`id:${datos.id}`, datos);
        }
        setResultado({ clave: claveIntento, data: datos, error: null });
      } catch (error) {
        if (esCancelacion(error)) return;
        setResultado({ clave: claveIntento, data: null, error });
      }
    }

    cargar();

    // Limpieza: cancela la petición al desmontar o al cambiar de saga.
    return () => control.abort();
  }, [valida, clave, claveIntento, id, autor, saga]);

  const retry = useCallback(() => {
    cache.delete(clave);
    setIntento((n) => n + 1);
  }, [clave]);

  if (!valida) {
    return { data: null, loading: false, error: null, notFound: true, retry };
  }
  if (cache.has(clave)) {
    return { data: cache.get(clave), loading: false, error: null, notFound: false, retry };
  }
  if (resultado.clave === claveIntento) {
    return {
      data: resultado.data,
      loading: false,
      error: resultado.error,
      // Sin error y sin datos: la API respondió, pero la saga no existe.
      notFound: !resultado.error && !resultado.data,
      retry,
    };
  }
  return { data: null, loading: true, error: null, notFound: false, retry };
}