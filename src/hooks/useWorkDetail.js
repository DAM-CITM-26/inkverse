
import { useCallback, useEffect, useState } from "react";
import { obtenerObraPorIdExterno, esCancelacion } from "../data/api.js";

export function useWorkDetail(id) {
  const [intento, setIntento] = useState(0);

  const clave = `${id ?? ""}:${intento}`;

  const [resultado, setResultado] = useState({
    clave: null,
    data: null,
    error: null,
  });

  useEffect(() => {
    // Si no hay identificador, no realizamos ninguna petición.
    // El estado correspondiente se gestiona en el return.
    if (!id) return;

    const control = new AbortController();

    async function cargarObra() {
      try {
        const obra = await obtenerObraPorIdExterno(id, {
          signal: control.signal,
        });

        if (control.signal.aborted) return;

        setResultado({
          clave,
          data: obra,
          error: null,
        });
      } catch (error) {
        if (control.signal.aborted || esCancelacion(error)) return;

        setResultado({
          clave,
          data: null,
          error,
        });
      }
    }

    cargarObra();

    return () => control.abort();
  }, [id, clave]);

  const retry = useCallback(() => {
    setIntento((actual) => actual + 1);
  }, []);

  if (!id) {
    return {
      data: null,
      loading: false,
      error: null,
      notFound: true,
      retry,
    };
  }

  if (resultado.clave !== clave) {
    return {
      data: null,
      loading: true,
      error: null,
      notFound: false,
      retry,
    };
  }

  if (resultado.error) {
    return {
      data: null,
      loading: false,
      error: resultado.error,
      notFound: false,
      retry,
    };
  }

  if (!resultado.data) {
    return {
      data: null,
      loading: false,
      error: null,
      notFound: true,
      retry,
    };
  }

  return {
    data: resultado.data,
    loading: false,
    error: null,
    notFound: false,
    retry,
  };
}
