
export function obtenerObrasPorUniverso(universo, obras) {
  return obras.filter(
    (obra) => obra.universoId === universo.id
  )
}

export function obtenerFormatos(obras) {
  return [...new Set(obras.map((obra) => obra.format))]
}

export function contarObrasPorFormato(obras, formato) {
  return obras.filter(
    (obra) => obra.format === formato
  ).length
}

export function filtrarObrasPorFormato(obras, formatoSeleccionado) {
  if (formatoSeleccionado === 'all') {
    return obras
  }

  const formatos = {
    book: 'Libro',
    movie: 'Película',
  }

  const formato = formatos[formatoSeleccionado]

  if (!formato) {
    return []
  }

  return obras.filter(
    (obra) => obra.format === formato
  )
}

// Ordenar obras según la ruta seleccionada
export function ordenarObrasPorRuta(obras, ruta) {
  const obrasOrdenadas = [...obras]

  if (ruta === 'recommended') {
    return obrasOrdenadas.sort((a, b) => {
      const orderA = a.recommendedOrder ?? Infinity
      const orderB = b.recommendedOrder ?? Infinity

      return orderA - orderB || a.id - b.id
    })
  }

  if (ruta === 'published') {
    return obrasOrdenadas.sort((a, b) => {
      return (
        a.year - b.year ||
        (a.format === 'Libro' ? -1 : 1)
      )
    })
  }

  if (ruta === 'chronological') {
    return obrasOrdenadas.sort((a, b) => {
      const orderA = a.chronologyOrder ?? Infinity
      const orderB = b.chronologyOrder ?? Infinity

      if (orderA !== orderB) {
        return orderA - orderB
      }

      // En el mismo acontecimiento, primero el libro
      if (a.format !== b.format) {
        return a.format === 'Libro' ? -1 : 1
      }

      return a.year - b.year
    })
  }

  return obrasOrdenadas
}

export function obtenerUniversosFavoritos(universos) {
  return universos.filter(
    (universo) => universo.isFavorite
  )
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