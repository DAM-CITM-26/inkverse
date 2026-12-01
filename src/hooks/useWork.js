// src/hooks/useWork.js
//
// Obtiene UNA obra por su ID y expone sus estados.
//
// 1. Busca la obra en obras.json (la lista de obras de la app).
//    Si no existe -> notFound: true y no se pide nada a la API.
// 2. Pide a la API sus datos (portada, año, IDs) con obtenerDetalleObra.
// 3. Mientras carga, o si la API falla, data es la obra local: la página
//    siempre tiene algo que mostrar (los JSON hacen de respaldo).
//
// Uso:
//   const { id } = useParams();
//   const { data, loading, error, notFound, retry } = useWork(id);

import { useCallback, useEffect, useState } from "react";
import obrasLocales from "../data/obras.json";
import { obtenerDetalleObra, esCancelacion } from "../data/api.js";
import { buscarObraPorID } from "../utils/obras.js";
import universosLocales from "../data/universos.json";
import { obtenerAutorDeObra } from "../utils/universos.js";

import { cacheObras as cache } from "./cacheObras.js";

export function useWork(id, obras = obrasLocales) {
  // Los IDs que llegan de la URL (useParams) son texto: "4", no 4.
  // obras.json usa números, así que se convierte antes de buscar.
  const idNumero = Number(id);
  const obraLocal = buscarObraPorID(obras, idNumero);

  // Cada vez que se llama a retry, "intento" sube y el efecto se repite.
  const [intento, setIntento] = useState(0);

  // Resultado de la última petición terminada. "clave" dice a qué id e
  // intento corresponde; si no coincide con la actual, se está cargando.
  const [resultado, setResultado] = useState({ clave: null, data: null, error: null });
  const clave = `${idNumero}:${intento}`;

  useEffect(() => {
    // Sin obra local no hay nada que pedir; con caché, no hace falta.
    if (!obraLocal || cache.has(idNumero)) return;

    // Permite cancelar la petición en la limpieza del efecto.
    const control = new AbortController();

    // Función async creada DENTRO del efecto (el efecto en sí no puede
    // ser async, porque tiene que devolver la función de limpieza).
    async function cargar() {
      try {
        const obra = await obtenerDetalleObra(obraLocal, {
          signal: control.signal,
          autor: obtenerAutorDeObra(universosLocales, obraLocal),
        });
        cache.set(idNumero, obra);
        setResultado({ clave, data: obra, error: null });
      } catch (error) {
        // Cancelada: el componente ya no la necesita, no es un error.
        if (esCancelacion(error)) return;
        setResultado({ clave, data: null, error });
      }
    }

    cargar();

    // Limpieza: al desmontar o al cambiar de id/intento, se cancela la
    // petición anterior para que su respuesta no pise a la nueva.
    return () => control.abort();
  }, [clave, idNumero, obraLocal]); // todo lo que usa el efecto y puede cambiar

  // Reintentar: se borra la caché de esta obra y se fuerza otra petición.
  const retry = useCallback(() => {
    cache.delete(idNumero);
    setIntento((n) => n + 1);
  }, [idNumero]);

  // Estados que ve el componente, calculados a partir de lo anterior.
  if (!obraLocal) {
    return { data: null, loading: false, error: null, notFound: true, retry };
  }
  if (cache.has(idNumero)) {
    return { data: cache.get(idNumero), loading: false, error: null, notFound: false, retry };
  }
  if (resultado.clave === clave) {
    return {
      data: resultado.data ?? obraLocal, // si la API falló, la obra local
      loading: false,
      error: resultado.error,
      notFound: false,
      retry,
    };
  }
  return { data: obraLocal, loading: true, error: null, notFound: false, retry };
}