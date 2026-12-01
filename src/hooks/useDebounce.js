// src/hooks/useDebounce.js
//
// Devuelve el valor con retraso: solo se actualiza cuando el valor lleva
// "ms" milisegundos sin cambiar. Sirve para no lanzar una búsqueda por cada
// tecla: si el usuario escribe "dune" rápido, se busca una vez, no cuatro.

import { useEffect, useState } from "react";

export function useDebounce(valor, ms = 400) {
  const [retrasado, setRetrasado] = useState(valor);

  useEffect(() => {
    const temporizador = setTimeout(() => setRetrasado(valor), ms);
    // Si el valor cambia antes de tiempo, se cancela el temporizador anterior.
    return () => clearTimeout(temporizador);
  }, [valor, ms]);

  return retrasado;
}