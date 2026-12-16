/**
 * Devuelve las obras (o entradas de la biblioteca) que el usuario tiene
 * en curso: las que están en estado In progress, tengan o no progreso.
 */
export function obtenerObrasEnCurso(obras) {
  return obras.filter((obra) => obra.status === 'In progress')
}