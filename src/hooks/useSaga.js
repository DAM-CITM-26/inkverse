
// src/hooks/useSaga.js
//
// Obtiene un universo (saga) entero desde la API: datos de la saga,
// todas sus obras y sus rutas de consumo secuenciales.
//
// Se puede pedir de dos formas:
//   useSaga({ autor: "Suzanne Collins", saga: "The Hunger Games" })  // Home
//   useSaga({ id: "Q..." })                                          // /universe/:id
//
// Devuelve { data, loading, error, notFound, retry }.
//
// data incluye:
//   - obras: todas las obras de la saga.
//   - rutas.secuencias: secuencias con relaciones verificadas.
//   - rutas.sinPosicion: obras sin posición secuencial confirmada.
//   - rutas.ciclos: relaciones que forman ciclos.

import { useCallback, useEffect, useState } from "react";

import {
  obtenerSaga,
  obtenerSagaPorNombre,
  obtenerDatosSecuenciaSaga,
  esCancelacion,
} from "../data/api.js";

import { construirRutaSecuencial } from "../utils/universos.js";
import { ID_WIKIDATA } from "../constants/index.js";

function normalizarNombre(nombre) {
  return nombre
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toLowerCase();
}

// Caché simple: la saga se guarda con su clave de búsqueda y también con su
// ID. Así, al pulsar la tarjeta de Home, la página del universo ya la tiene
// y no repite las peticiones.
const cache = new Map();


export function useSaga({ id, autor, saga } = {}) {
  const esIdWikidata = id ? ID_WIKIDATA.test(id) : false;

  const valida = id
    ? esIdWikidata || Boolean(id.trim())
    : Boolean(autor && saga);

  const clave = id
    ? esIdWikidata
      ? `id:${id}`
      : `slug:${normalizarNombre(id)}`
    : `nombre:${autor}|${saga}`.toLowerCase();

  const [intento, setIntento] = useState(0);
  const [resultado, setResultado] = useState({
    clave: null,
    data: null,
    error: null,
  });

  const claveIntento = `${clave}:${intento}`;

  useEffect(() => {
    if (!valida || cache.has(clave)) return;

    const control = new AbortController();

    async function cargar() {
      try {
        // 1. Obtener la saga por ID o por nombre.
        let datos;

        if (id && esIdWikidata) {
          datos = await obtenerSaga(id, {
            signal: control.signal,
          });
        } else if (id) {
          // Buscar el universo por su nombre.
          datos = await obtenerSagaPorNombre(
            null,
            id,
            { signal: control.signal }
          );
        } else {
          datos = await obtenerSagaPorNombre(
            autor,
            saga,
            { signal: control.signal }
          );
        }

        if (!datos) {
          setResultado({
            clave: claveIntento,
            data: null,
            error: null,
          });
          return;
        }

        // 2. Obtener las relaciones secuenciales.
        const datosSecuencia = await obtenerDatosSecuenciaSaga(
          datos.id,
          { signal: control.signal }
        );

        // 3. Construir las rutas.
        const rutas = construirRutaSecuencial(
          datos.obras,
          datosSecuencia
        );

        // 4. Combinar los datos.
        const sagaCompleta = {
          ...datos,
          rutas,
        };

        // 5. Guardar con todas las claves.
        cache.set(clave, sagaCompleta);
        cache.set(`id:${datos.id}`, sagaCompleta);

        setResultado({
          clave: claveIntento,
          data: sagaCompleta,
          error: null,
        });
      } catch (error) {
        if (esCancelacion(error)) return;

        setResultado({
          clave: claveIntento,
          data: null,
          error,
        });
      }
    }

    cargar();

    return () => control.abort();
  }, [
    valida,
    clave,
    claveIntento,
    id,
    autor,
    saga,
    esIdWikidata,
  ]);

  const retry = useCallback(() => {
    cache.delete(clave);
    setIntento((n) => n + 1);
  }, [clave]);

  if (!valida) {
    return {
      data: null,
      loading: false,
      error: null,
      notFound: true,
      retry,
    };
  }

  if (cache.has(clave)) {
    return {
      data: cache.get(clave),
      loading: false,
      error: null,
      notFound: false,
      retry,
    };
  }

  if (resultado.clave === claveIntento) {
    return {
      data: resultado.data,
      loading: false,
      error: resultado.error,
      notFound: !resultado.error && !resultado.data,
      retry,
    };
  }

  return {
    data: null,
    loading: true,
    error: null,
    notFound: false,
    retry,
  };
}
