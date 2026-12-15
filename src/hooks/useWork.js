// src/hooks/useWork.js
//
// Obtiene UNA obra por su ID de Wikidata y expone sus estados.
// No usa ningún JSON local.
//
// - ID sin forma de ID de Wikidata, u obra que Wikidata no tiene
//   -> notFound: true.
// - Si la obra ya se cargó antes (en Home, en un universo...), se devuelve
//   al momento desde la caché compartida, sin nueva petición.
//
// Uso:
//   const { id } = useParams();
//   const { data, loading, error, notFound, retry } = useWork(id);

import { useCallback, useEffect, useState } from "react";
import { obtenerObra, esCancelacion } from "../data/api.js";
import { cacheObras } from "../utils/cacheObras.js";

const ID_WIKIDATA = /^Q\d+$/;

export function useWork(id) {
  const valida = ID_WIKIDATA.test(id ?? "");

  // Cada vez que se llama a retry, "intento" sube y el efecto se repite.
  const [intento, setIntento] = useState(0);

  // Resultado de la última petición terminada. "clave" dice a qué id e
  // intento corresponde; si no coincide con la actual, se está cargando.
  const [resultado, setResultado] = useState({ clave: null, error: null });
  const clave = `${id}:${intento}`;

  useEffect(() => {
    if (!valida || cacheObras.has(id)) return;

    // Permite cancelar la petición en la limpieza del efecto.
    const control = new AbortController();

    // Función async creada DENTRO del efecto (el efecto en sí no puede
    // ser async, porque tiene que devolver la función de limpieza).
    async function cargar() {
      try {
        const obra = await obtenerObra(id, { signal: control.signal });
        cacheObras.set(id, obra); // null si Wikidata no la tiene
        setResultado({ clave, error: null });
      } catch (error) {
        // Cancelada: el componente ya no la necesita, no es un error.
        if (esCancelacion(error)) return;
        setResultado({ clave, error });
      }
    }

    cargar();

    // Limpieza: al desmontar o al cambiar de id/intento, se cancela la
    // petición anterior para que su respuesta no pise a la nueva.
    return () => control.abort();
  }, [id, valida, clave]);

  // Reintentar: se borra la caché de esta obra y se fuerza otra petición.
  const retry = useCallback(() => {
    cacheObras.delete(id);
    setIntento((n) => n + 1);
  }, [id]);

  if (!valida) {
    return { data: null, loading: false, error: null, notFound: true, retry };
  }
  if (cacheObras.has(id)) {
    const obra = cacheObras.get(id);
    return { data: obra, loading: false, error: null, notFound: obra === null, retry };
  }
  if (resultado.clave === clave) {
    return { data: null, loading: false, error: resultado.error, notFound: false, retry };
  }
  return { data: null, loading: true, error: null, notFound: false, retry };
}