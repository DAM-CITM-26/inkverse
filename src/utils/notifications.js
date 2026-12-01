/**
 * Devuelve una lista nueva con la opción indicada activada o desactivada.
 */
export function cambiarOpcion(opciones, id, enabled) {
  return opciones.map((opcion) =>
    opcion.id === id ? { ...opcion, enabled } : opcion
  )
}