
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
 * Devuelve el autor del universo al que pertenece una obra.
 */
export function obtenerAutorDeObra(universos, obra) {
  return universos.find((universo) => universo.id === obra.universoId)?.author
}