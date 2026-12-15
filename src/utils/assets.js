/**
 * Adapta las rutas de las imágenes locales
 * a la ruta base de Vite.
 */
export function obtenerRutaImagen(ruta) {
  if (!ruta) {
    return ruta
  }

  // Solo modificar las imágenes locales
  if (ruta.startsWith('/images/')) {
    return import.meta.env.BASE_URL + ruta.slice(1)
  }

  // Mantener las imágenes externas
  return ruta
}