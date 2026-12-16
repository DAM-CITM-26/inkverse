
import { describe, it, expect } from 'vitest'

import {
  buscarUniversoPorSlug,
  resolverParametrosSaga,
  prepararDatosUniverso,
} from './universos.js'

// Datos de prueba para comprobar la búsqueda y resolución
// de universos sin depender de los datos reales de la aplicación.
const universosPrueba = [
  {
    slug: 'LosJuegosDelHambre',
    title: 'The Hunger Games',
    author: 'Suzanne Collins',
  },
  {
    slug: 'HarryPotter',
    title: 'Harry Potter',
    author: 'J.K. Rowling',
  },
  {
    slug: 'UniversoLocal',
    title: 'Universo de prueba',
    author: 'Autor de prueba',
  },
]

// --------------------------------------------------
// PRUEBAS DE BÚSQUEDA DE UNIVERSOS
// --------------------------------------------------

describe('buscarUniversoPorSlug', () => {
  it('encuentra un universo mediante su slug', () => {
    const resultado = buscarUniversoPorSlug(
      universosPrueba,
      'HarryPotter'
    )

    // Comprueba que devuelve el universo correcto.
    expect(resultado.title).toBe('Harry Potter')
  })

  it('devuelve undefined si no encuentra el universo', () => {
    const resultado = buscarUniversoPorSlug(
      universosPrueba,
      'Desconocido'
    )

    expect(resultado).toBeUndefined()
  })
})

// --------------------------------------------------
// PRUEBAS DE RESOLUCIÓN DE PARÁMETROS DE LA SAGA
// --------------------------------------------------

describe('resolverParametrosSaga', () => {
  it('utiliza el ID de Wikidata si recibe un ID Q', () => {
    const resultado = resolverParametrosSaga(
      'Q11679',
      universosPrueba
    )

    // Si recibe un ID de Wikidata, lo utiliza directamente.
    expect(resultado.parametrosSaga).toEqual({
      id: 'Q11679',
    })
  })

  it('utiliza el ID conocido de Wikidata para un slug', () => {
    const resultado = resolverParametrosSaga(
      'HarryPotter',
      universosPrueba
    )

    // Comprueba que reconoce los slugs con ID conocido.
    expect(resultado.parametrosSaga).toEqual({
      id: 'Q8337',
    })
  })

  it('utiliza autor y título para un universo local sin ID conocido', () => {
    const resultado = resolverParametrosSaga(
      'UniversoLocal',
      universosPrueba
    )

    // Si no existe un ID de Wikidata asociado,
    // utiliza el autor y el título del universo local.
    expect(resultado.universoLocal.author).toBe(
      'Autor de prueba'
    )

    expect(resultado.parametrosSaga).toEqual({
      autor: 'Autor de prueba',
      saga: 'Universo de prueba',
    })
  })

  it('mantiene el comportamiento para slugs desconocidos', () => {
    const resultado = resolverParametrosSaga(
      'UniversoDesconocido',
      universosPrueba
    )

    // Si no encuentra el universo, tampoco inventa sus datos.
    expect(resultado.universoLocal).toBeUndefined()

    // Mantiene el slug como identificador de búsqueda.
    expect(resultado.parametrosSaga).toEqual({
      id: 'UniversoDesconocido',
    })
  })
})

// --------------------------------------------------
// PRUEBAS DE PREPARACIÓN DE DATOS DEL UNIVERSO
// --------------------------------------------------

describe('prepararDatosUniverso', () => {
  // Obras ficticias para comprobar los filtros por formato
  // y la ordenación por fecha de publicación.
  const obras = [
    { id: 1, title: 'Book 1', format: 'Libro', year: 2000 },
    { id: 2, title: 'Movie 1', format: 'Película', year: 2005 },
    { id: 3, title: 'Book 2', format: 'Libro', year: 2010 },
  ]

  // Estructura de rutas de prueba:
  // una secuencia, una obra sin posición y un ciclo.
  const rutas = {
    secuencias: [
      {
        obras: [obras[0], obras[1]],
      },
    ],
    sinPosicion: [obras[2]],
    ciclos: [
      {
        obras: [obras[1]],
      },
    ],
  }

  it('cuenta correctamente libros y películas', () => {
    const resultado = prepararDatosUniverso(
      obras,
      rutas,
      'all'
    )

    // Comprueba que cuenta todas las obras de cada formato.
    expect(resultado.booksCount).toBe(2)
    expect(resultado.moviesCount).toBe(1)
  })

  it('filtra las secuencias según el formato', () => {
    const resultado = prepararDatosUniverso(
      obras,
      rutas,
      'book'
    )

    // La secuencia sigue existiendo, pero solo conserva libros.
    expect(resultado.secuenciasFiltradas).toHaveLength(1)

    expect(
      resultado.secuenciasFiltradas[0].obras
    ).toHaveLength(1)

    expect(
      resultado.secuenciasFiltradas[0].obras[0].format
    ).toBe('Libro')
  })

  it('filtra las obras sin posición confirmada', () => {
    const resultado = prepararDatosUniverso(
      obras,
      rutas,
      'book'
    )

    // Comprueba que conserva únicamente las obras del formato elegido.
    expect(resultado.obrasSinPosicion).toHaveLength(1)
    expect(resultado.obrasSinPosicion[0].id).toBe(3)
  })

  it('filtra las obras pertenecientes a ciclos', () => {
    const resultado = prepararDatosUniverso(
      obras,
      rutas,
      'movie'
    )

    // Comprueba que los ciclos también respetan el filtro de formato.
    expect(resultado.obrasEnCiclos).toHaveLength(1)
    expect(resultado.obrasEnCiclos[0].id).toBe(2)
  })

  it('ordena las obras por fecha de publicación', () => {
    const resultado = prepararDatosUniverso(
      obras,
      rutas,
      'all'
    )

    // Las obras deben aparecer de la más antigua a la más reciente.
    expect(
      resultado.sortedWorks.map((obra) => obra.id)
    ).toEqual([1, 2, 3])
  })

  it('devuelve listas vacías cuando no hay rutas', () => {
    const resultado = prepararDatosUniverso(
      obras,
      null,
      'all'
    )

    // Comprueba que la función puede trabajar sin datos de rutas.
    expect(resultado.secuenciasFiltradas).toEqual([])
    expect(resultado.obrasSinPosicion).toEqual([])
    expect(resultado.obrasEnCiclos).toEqual([])
  })
})
