
import { useCallback, useEffect, useState } from "react";
import { obtenerObraPorIdExterno, esCancelacion } from "../data/api.js";

// Formatos de URL admitidos: wd-Q..., ol-OL...W y tvmaze-123.
const ID_VALIDO = /^(wd-Q\d+|ol-OL\d+W|tvmaze-\d+)$/;

export function useWorkDetail(id) {
  const valido = ID_VALIDO.test(id ?? "");
  // Contador que permite repetir la petición cuando el usuario pulsa "Try again".
  const [intento, setIntento] = useState(0);

  // Identifica cada petición combinando el ID de la obra y el número de intento.
  // Así podemos distinguir la respuesta actual de una respuesta anterior.
  const clave = `${id ?? ""}:${intento}`;

  // Guardamos juntos la clave de la petición y su resultado.
  // La clave permite saber si los datos guardados corresponden al ID actual.
  const [resultado, setResultado] = useState({
    clave: null,
    data: null,
    error: null,
  });

  useEffect(() => {
    // Si no hay identificador, no realizamos ninguna petición.
    // El estado correspondiente se gestiona en el return.
    if (!valido) return;

    // Permite cancelar la petición si cambia el ID o se desmonta el componente.
    const control = new AbortController();

    async function cargarObra() {
      try {
        // La función de api.js reconoce el prefijo del ID y consulta
        // la API correspondiente (Wikidata, Open Library o TVmaze).
        const obra = await obtenerObraPorIdExterno(id, {
          signal: control.signal,
        });

        // Si la petición se ha cancelado, no guardamos su resultado.
        // Evita que una respuesta antigua sobrescriba los datos actuales.
        if (control.signal.aborted) return;

        // Guardamos la obra y la clave de la petición que la ha obtenido.
        setResultado({
          clave,
          data: obra,
          error: null,
        });
      } catch (error) {
        // Una cancelación no es un error que debamos mostrar al usuario.
        if (control.signal.aborted || esCancelacion(error)) return;

        // Si ocurre un error real, guardamos el error para que WorkPage
        // pueda mostrarlo y ofrecer la opción de reintentar.
        setResultado({
          clave,
          data: null,
          error,
        });
      }
    }

    cargarObra();

    // Se ejecuta al cambiar el ID o al desmontar el componente.
    // Cancela la petición anterior para evitar trabajo innecesario.
    return () => control.abort();
  }, [id, valido, clave]);

  // Incrementar el contador genera una nueva clave y provoca otra petición.
  // useCallback mantiene estable la función entre renders.
  const retry = useCallback(() => {
    setIntento((actual) => actual + 1);
  }, []);

  // Sin un ID válido no hay nada que consultar: no encontrada.
  if (!valido) {
    return {
      data: null,
      loading: false,
      error: null,
      notFound: true,
      retry,
    };
  }

  // Si la clave guardada no coincide con la actual, todavía no tenemos
  // una respuesta para esta petición: mostramos el estado de carga.
  if (resultado.clave !== clave) {
    return {
      data: null,
      loading: true,
      error: null,
      notFound: false,
      retry,
    };
  }

  // La petición terminó con un error: lo devolvemos para que la pantalla
  // pueda mostrar el mensaje y permitir un nuevo intento.
  if (resultado.error) {
    return {
      data: null,
      loading: false,
      error: resultado.error,
      notFound: false,
      retry,
    };
  }

  // Una respuesta null significa que la API no encontró una obra con ese ID.
  if (!resultado.data) {
    return {
      data: null,
      loading: false,
      error: null,
      notFound: true,
      retry,
    };
  }

  // Si todo ha ido bien, devolvemos la obra y señalamos que ya no carga.
  return {
    data: resultado.data,
    loading: false,
    error: null,
    notFound: false,
    retry,
  };
}
