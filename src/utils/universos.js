
/**
 * Devuelve las obras que pertenecen a un universo.
 * Comparamos el universoId de cada obra con el ID del universo.
 */
export function obtenerObrasPorUniverso(universo, obras) {
  return obras.filter(
    (obra) => obra.universoId === universo.id
  )
}

/**
 * Devuelve los formatos disponibles sin repetirlos.
 */
export function obtenerFormatos(obras) {
  return [
    ...new Set(obras.map((obra) => obra.format))
  ]
}

/**
 * Cuenta cuántas obras hay de un formato concreto.
 * Por ejemplo, permite saber cuántos libros o películas
 * pertenecen a un universo.
 */
export function contarObrasPorFormato(obras, formato) {
  return obras.filter(
    (obra) => obra.format === formato
  ).length
}

/**
 * Filtra las obras según el formato seleccionado.
 * 'all' devuelve todas las obras.
 * 'book' devuelve únicamente los libros.
 * 'movie' devuelve únicamente las películas.
 */
export function filtrarObrasPorFormato(obras, formatoSeleccionado) {
  // Si se selecciona All, no aplicamos ningún filtro.
  if (formatoSeleccionado === 'all') {
    return obras
  }

  // Relacionamos los valores de los filtros con los formatos del JSON.
  const formatos = {
    book: 'Libro',
    movie: 'Película',
  }

  // Obtenemos el formato correspondiente al filtro seleccionado.
  const formato = formatos[formatoSeleccionado]

  // Si el filtro no existe, devolvemos una lista vacía.
  if (!formato) {
    return []
  }

  // Devolvemos únicamente las obras del formato seleccionado.
  return obras.filter(
    (obra) => obra.format === formato
  )
}
// Recibe la lista de universos y devuelve solo los marcados como favoritos
export function obtenerUniversosFavoritos(universos){
  return universos.filter((universo) => universo.isFavorite)
}

/**
 * Devuelve el autor del universo al que pertenece una obra.
 */
export function obtenerAutorDeObra(universos, obra) {
  return universos.find((universo) => universo.id === obra.universoId)?.author
}

/**
 * Portada de una saga de la API: la del primer libro que tenga portada;
 * si ninguno tiene, la de cualquier obra. null si no hay ninguna.
 */
export function obtenerPortadaDeSaga(saga) {
  return (
    saga.obras.find((obra) => obra.format === 'Libro' && obra.cover)?.cover ??
    saga.obras.find((obra) => obra.cover)?.cover ??
    null
  )
}