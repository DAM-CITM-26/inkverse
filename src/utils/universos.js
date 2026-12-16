import { ID_WIKIDATA } from '../constants/index.js';

/**
 * Obtiene todas las obras que pertenecen a un universo.
 */
export function obtenerObrasPorUniverso(universo, obras) {
  return obras.filter(
    (obra) => obra.universoId === universo.id
  )
}

/**
 * Devuelve los diferentes formatos presentes en una lista de obras.
 */
export function obtenerFormatos(obras) {
  return [...new Set(obras.map((obra) => obra.format))]
}

/**
 * Cuenta cuántas obras pertenecen a un formato concreto.
 */
export function contarObrasPorFormato(obras, formato) {
  return obras.filter(
    (obra) => obra.format === formato
  ).length
}

/**
 * Filtra las obras según el formato seleccionado.
 *
 * - all: devuelve todas las obras.
 * - book: devuelve únicamente libros.
 * - movie: devuelve únicamente películas.
 */
export function filtrarObrasPorFormato(obras, formatoSeleccionado) {
  if (formatoSeleccionado === 'all') {
    return obras
  }

  const formatos = {
    book: 'Libro',
    movie: 'Película',
  }

  const formato = formatos[formatoSeleccionado]

  // Si el formato no existe, devuelve una lista vacía.
  if (!formato) {
    return []
  }

  return obras.filter(
    (obra) => obra.format === formato
  )
}

/**
 * Ordena las obras según la ruta seleccionada.
 *
 * - recommended: orden de recomendación.
 * - published: fecha de publicación.
 * - chronological: orden cronológico dentro de la historia.
 *
 * Se crea una copia para no modificar el array original.
 */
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

/**
 * Devuelve únicamente los universos marcados como favoritos.
 */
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
 *
 * Prioriza la portada de un libro y, si no existe,
 * utiliza la primera portada disponible.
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

    // Combinar los autores sin repetirlos.
    const autores = [
      ...(anterior.authors ?? []),
      anterior.author,
      ...(obra.authors ?? []),
      obra.author,
    ].filter(Boolean)

    // Combinar los datos conservando los valores existentes
    // cuando la nueva información no está disponible.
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

  // Inicializar los nodos del grafo.
  for (const id of obrasPorId.keys()) {
    siguientes.set(id, new Set())
    anteriores.set(id, new Set())
  }

  // Registrar las relaciones entre obras.
  for (const relacion of relaciones) {
    const { anterior, siguiente } = relacion

    // Ignorar relaciones con obras inexistentes o consigo mismas.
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

    // Recorrer los nodos conectados para formar cada componente.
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

    // Solo se consideran secuencias los grupos con varias obras.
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

    // Calcular el número de relaciones anteriores de cada obra.
    for (const id of componente) {
      grados.set(id, anteriores.get(id).size)
    }

    // Empezar por las obras que no tienen anteriores.
    const pendientes = componente
      .filter((id) => grados.get(id) === 0)
      .sort((a, b) => a.localeCompare(b))

    const ordenadas = []

    // Aplicar ordenación topológica.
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

    // Recuperar las obras y relaciones del componente actual.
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

    // Detectar bifurcaciones y convergencias en la secuencia.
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

      // Insertar las adaptaciones cinematográficas después del libro.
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

// --------------------------------------------------
// FUNCIONES EXTRAÍDAS DE UNIVERSEPAGE
// --------------------------------------------------

/**
 * Busca un universo mediante su slug.
 *
 * Permite localizar los datos del universo sin tener
 * que realizar la búsqueda directamente en UniversePage.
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
 * - Un ID de Wikidata (Q...).
 * - Un slug conocido (LosJuegosDelHambre, HarryPotter, Dune).
 * - Un slug de un universo local sin ID conocido.
 *
 * Devuelve el universo local, si existe, y los parámetros
 * que necesita useSaga para recuperar los datos.
 */
export function resolverParametrosSaga(slug, universos) {
  // IDs de Wikidata asociados a los universos conocidos.
  const IDS_SAGAS = {
    LosJuegosDelHambre: 'Q11679',
    HarryPotter: 'Q8337',
    Dune: 'Q6095696',
  }

  // Comprobar si el valor recibido ya es un ID de Wikidata.
  const esIdWikidata = ID_WIKIDATA.test(slug ?? '')

  // Buscar si existe un universo con ese slug en los datos locales.
  const universoLocal = buscarUniversoPorSlug(
    universos,
    slug
  )

  const idWikidataLocal = IDS_SAGAS[slug]

  // Priorizar el ID directo, después los IDs conocidos
  // y finalmente los datos del universo local.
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

/**
 * Prepara los datos de un universo para mostrarlos en UniversePage.
 *
 * Centraliza las operaciones de preparación que antes
 * se realizaban directamente dentro del componente.
 *
 * - Cuenta libros y películas.
 * - Filtra las obras según el formato seleccionado.
 * - Filtra las secuencias.
 * - Obtiene las obras sin posición confirmada.
 * - Obtiene las obras pertenecientes a ciclos.
 * - Ordena las obras por fecha de publicación.
 */
export function prepararDatosUniverso(obras, rutas, formato) {
  // Si todavía no hay datos de rutas, utilizar listas vacías.
  const rutasUniverso = rutas || {
    secuencias: [],
    sinPosicion: [],
    ciclos: [],
  }

  // Contar libros y películas del universo.
  const booksCount = contarObrasPorFormato(obras, 'Libro')
  const moviesCount = contarObrasPorFormato(obras, 'Película')

  // Filtrar todas las obras según el formato seleccionado.
  const filteredWorks = filtrarObrasPorFormato(
    obras,
    formato
  )

  // Filtrar las obras de cada secuencia.
  // Se conservan únicamente las secuencias que tengan obras.
  const secuenciasFiltradas = rutasUniverso.secuencias
    .map((secuencia) => ({
      ...secuencia,
      obras: filtrarObrasPorFormato(
        secuencia.obras,
        formato
      ),
    }))
    .filter((secuencia) => secuencia.obras.length > 0)

  // Obtener las obras sin posición secuencial confirmada.
  const obrasSinPosicion = filtrarObrasPorFormato(
    rutasUniverso.sinPosicion,
    formato
  )

  // Obtener las obras que pertenecen a componentes con ciclos.
  const obrasEnCiclos = rutasUniverso.ciclos.flatMap(
    (ciclo) =>
      filtrarObrasPorFormato(ciclo.obras, formato)
  )

  // Ordenar las obras filtradas por fecha de publicación.
  const sortedWorks = ordenarObrasPorRuta(
    filteredWorks,
    'published'
  )

  // Devolver todos los datos preparados para UniversePage.
  return {
    booksCount,
    moviesCount,
    filteredWorks,
    secuenciasFiltradas,
    obrasSinPosicion,
    obrasEnCiclos,
    sortedWorks,
  }
}
