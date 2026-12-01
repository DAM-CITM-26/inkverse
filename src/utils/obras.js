/**
 * Busca una obra por su ID.
 * Devuelve la obra completa o undefined si no existe.
 */
export function buscarObraPorID(obras, id) {
  return obras.find((obra) => obra.id === id)
}

/**
 * Devuelve las obras (o entradas de la biblioteca) que el usuario tiene
 * empezadas: solo las que tienen un progreso entre 1 y 99.
 */
export function obtenerObrasEnCurso(obras) {
  return obras.filter(
    (obra) => obra.progress > 0 && obra.progress < 100
  )
}