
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
 * Prepara las props que recibe UniverseCard para un universo.
 */
export function prepararPropsUniverso(universo, obras) {
  const obrasUniverso = obtenerObrasPorUniverso(universo, obras)

  return {
    title: universo.title,
    worksCount: obrasUniverso.length,
    formatsCount: obtenerFormatos(obrasUniverso).length,
    cover: universo.cover
  }
}

/**
 * Prepara los universos guardados (favoritos) para mostrarlos en My universes.
 */
export function prepararUniversosGuardados(universos, obras) {
  return obtenerUniversosFavoritos(universos).map((universo) => ({
    id: universo.id,
    props: prepararPropsUniverso(universo, obras)
  }))
}
/**
 * Devuelve la dirección de la página de un universo.
 */
export function rutaUniverso(id) {
  return `/universe/${id}`
}

/**
 * Busca un universo por su ID.
 * Devuelve el universo completo o undefined si no existe.
 */
export function buscarUniversoPorId(universos, id) {
  return universos.find((universo) => universo.id === id)
}