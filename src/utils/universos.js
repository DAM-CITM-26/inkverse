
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
 * Prepara los universos guardados para mostrarlos en My universes.
 */
export function prepararUniversosGuardados(universos, obras) {
  return obtenerUniversosFavoritos(universos).map((universo) => ({
    id: universo.id,
    props: {
      ...prepararPropsUniverso(universo, obras),
      to: rutaUniverso(universo.slug)
    }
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
 * Obtiene la portada de una saga.
 */
export function obtenerPortadaDeSaga(saga) {
  return (
    saga.obras.find((obra) => obra.format === 'Libro' && obra.cover)?.cover ??
    saga.obras.find((obra) => obra.cover)?.cover ??
    null
  )
}

/**
 * Construye las secuencias de consumo a partir de las relaciones de Wikidata.
 *
 * - Agrupa las obras conectadas en secuencias independientes.
 * - Ordena cada secuencia mediante P155/P156.
 * - Inserta las películas después de sus libros mediante P144.
 * - Separa las obras sin posición confirmada.
 * - Detecta componentes con ciclos.
 */
export function construirRutaSecuencial(obrasSaga, datosSecuencia) {
  // 1. Unificar las obras de la saga y las obtenidas mediante relaciones.
  const obrasPorId = new Map()

  for (const obra of [...obrasSaga, ...(datosSecuencia?.obras ?? [])]) {
    if (!obra?.id) continue

    const anterior = obrasPorId.get(obra.id) ?? {}

    const autores = [
      ...(anterior.authors ?? []),
      anterior.author,
      ...(obra.authors ?? []),
      obra.author,
    ].filter(Boolean)

    obrasPorId.set(obra.id, {
      ...anterior,
      ...obra,
      cover: obra.cover ?? anterior.cover ?? null,
      author: obra.author ?? anterior.author ?? null,
      authors: [...new Set(autores)],
      saga: obra.saga ?? anterior.saga ?? null,
      basedOnId: obra.basedOnId ?? anterior.basedOnId ?? null,
    })
  }

  const relaciones = datosSecuencia?.relaciones ?? []

  // 2. Crear el grafo de relaciones secuenciales.
  const siguientes = new Map()
  const anteriores = new Map()

  for (const id of obrasPorId.keys()) {
    siguientes.set(id, new Set())
    anteriores.set(id, new Set())
  }

  for (const relacion of relaciones) {
    const { anterior, siguiente } = relacion

    if (
      !obrasPorId.has(anterior) ||
      !obrasPorId.has(siguiente) ||
      anterior === siguiente
    ) {
      continue
    }

    siguientes.get(anterior).add(siguiente)
    anteriores.get(siguiente).add(anterior)
  }

  // 3. Encontrar los grupos de obras conectadas.
  const visitadas = new Set()
  const componentes = []

  for (const id of obrasPorId.keys()) {
    if (visitadas.has(id)) continue

    const componente = []
    const pendientes = [id]

    while (pendientes.length > 0) {
      const actual = pendientes.pop()

      if (visitadas.has(actual)) continue

      visitadas.add(actual)
      componente.push(actual)

      const vecinos = [
        ...siguientes.get(actual),
        ...anteriores.get(actual),
      ]

      pendientes.push(...vecinos)
    }

    if (componente.length > 1) {
      componentes.push(componente)
    }
  }

  // 4. Ordenar cada grupo mediante ordenación topológica.
  const secuencias = []
  const ciclos = []
  const idsEnSecuencias = new Set()

  for (const componente of componentes) {
    const conjunto = new Set(componente)
    const grados = new Map()

    for (const id of componente) {
      grados.set(id, anteriores.get(id).size)
    }

    const pendientes = componente
      .filter((id) => grados.get(id) === 0)
      .sort((a, b) => a.localeCompare(b))

    const ordenadas = []

    while (pendientes.length > 0) {
      const actual = pendientes.shift()
      ordenadas.push(actual)

      for (const siguiente of siguientes.get(actual)) {
        if (!conjunto.has(siguiente)) continue

        grados.set(siguiente, grados.get(siguiente) - 1)

        if (grados.get(siguiente) === 0) {
          pendientes.push(siguiente)
        }
      }
    }

    const obrasComponente = componente.map(
      (id) => obrasPorId.get(id)
    )

    const relacionesComponente = relaciones.filter(
      ({ anterior, siguiente }) =>
        conjunto.has(anterior) && conjunto.has(siguiente)
    )

    // Si no se pueden ordenar todas las obras, hay un ciclo.
    if (ordenadas.length !== componente.length) {
      ciclos.push({
        obras: obrasComponente,
        relaciones: relacionesComponente,
      })

      continue
    }

    const bifurcaciones = componente.filter(
      (id) => siguientes.get(id).size > 1
    )

    const convergencias = componente.filter(
      (id) => anteriores.get(id).size > 1
    )

    // 5. Construir la ruta mixta: libro -> película -> siguiente libro.
    const obrasOrdenadas = []

    for (const id of ordenadas) {
      const obra = obrasPorId.get(id)

      obrasOrdenadas.push(obra)
      idsEnSecuencias.add(id)

      if (obra.format !== 'Libro') continue

      // Buscar películas basadas directamente en este libro.
      const peliculas = [...obrasPorId.values()]
        .filter(
          (candidata) =>
            candidata.format === 'Película' &&
            candidata.basedOnId === id &&
            !idsEnSecuencias.has(candidata.id)
        )
        .sort((a, b) => {
          if (a.year === null) return 1
          if (b.year === null) return -1
          return a.year - b.year
        })

      for (const pelicula of peliculas) {
        obrasOrdenadas.push(pelicula)
        idsEnSecuencias.add(pelicula.id)
      }
    }

    secuencias.push({
      obras: obrasOrdenadas,
      relaciones: relacionesComponente,
      bifurcaciones,
      convergencias,
    })
  }

  // 6. Obras que no están en secuencias ni ciclos.
  const idsEnCiclos = new Set(
    ciclos.flatMap((ciclo) =>
      ciclo.obras.map((obra) => obra.id)
    )
  )

  const sinPosicion = [...obrasPorId.values()].filter(
    (obra) =>
      !idsEnSecuencias.has(obra.id) &&
      !idsEnCiclos.has(obra.id)
  )

  return {
    secuencias,
    sinPosicion,
    ciclos,
  }
}

/**
 * Busca un universo mediante su slug.
 */
export function buscarUniversoPorSlug(universos, slug) {
  return universos.find(
    (universo) => universo.slug === slug
  )
}

/**
 * Prepara los parámetros necesarios para obtener una saga.
 *
 * Puede recibir:
 * - Un ID de Wikidata (Q...)
 * - Un slug conocido (LosJuegosDelHambre, HarryPotter, Dune)
 * - Un slug que no esté registrado localmente.
 */
export function resolverParametrosSaga(slug, universos) {
  const IDS_SAGAS = {
    LosJuegosDelHambre: 'Q11679',
    HarryPotter: 'Q8337',
    Dune: 'Q6095696',
  }

  const esIdWikidata = /^Q\d+$/.test(slug ?? '')

  const universoLocal = buscarUniversoPorSlug(
    universos,
    slug
  )

  const idWikidataLocal = IDS_SAGAS[slug]

  const parametrosSaga = esIdWikidata
    ? { id: slug }
    : idWikidataLocal
      ? { id: idWikidataLocal }
      : universoLocal
        ? {
            autor: universoLocal.author,
            saga: universoLocal.title,
          }
        : { id: slug }

  return {
    universoLocal,
    parametrosSaga,
  }
}
