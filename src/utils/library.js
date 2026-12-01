import { buscarObraPorID } from "./obras"
/**
 * Convierte las entradas de la biblioteca en las obras completas.
 * Las entradas cuya obra no existe se descartan.
 */
export function obtenerObrasDeEntradas(entradas, obras) {
  return entradas
    .map((entrada) => buscarObraPorID(obras, entrada.obraId))
    .filter((obra) => obra !== undefined)
}

/* Filtra la biblioteca según el estado (Want, In progress, Paused, Finished, Dropped, All) */
export function filtrarBibliotecaPorEstado(library, status)
{
    if (status === "All") return library;
    return library.filter((item) => item.status === status);
}

/* Contar el número de obras que se muestra por cada estado */
export function contarObraPorEstado(library, status)
{
    return filtrarBibliotecaPorEstado(library, status).length;
}

/**
 * Devuelve las obras originales o con fidelidad igual o superior al mínimo.
 */
const FIDELIDAD_MINIMA = 75
export function filtrarPorFidelidad(obras, minima = FIDELIDAD_MINIMA) {
  return obras.filter(
    (obra) => typeof obra.fidelity !== "number" || obra.fidelity >= minima
  )
}