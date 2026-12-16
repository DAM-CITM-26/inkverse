
import { describe, it, expect } from 'vitest'

import {
  buscarUniversoPorSlug,
  resolverParametrosSaga,
} from './universos.js'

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
]

describe('buscarUniversoPorSlug', () => {
  it('encuentra un universo mediante su slug', () => {
    const resultado = buscarUniversoPorSlug(
      universosPrueba,
      'HarryPotter'
    )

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

describe('resolverParametrosSaga', () => {
  it('utiliza el ID de Wikidata si recibe un ID Q', () => {
    const resultado = resolverParametrosSaga(
      'Q11679',
      universosPrueba
    )

    expect(resultado.parametrosSaga).toEqual({
      id: 'Q11679',
    })
  })

  it('utiliza el ID conocido de Wikidata para un slug', () => {
    const resultado = resolverParametrosSaga(
      'HarryPotter',
      universosPrueba
    )

    expect(resultado.parametrosSaga).toEqual({
      id: 'Q8337',
    })
  })

  it('utiliza autor y título para un universo local', () => {
    const resultado = resolverParametrosSaga(
      'HarryPotter',
      universosPrueba
    )

    expect(resultado.universoLocal.author).toBe('J.K. Rowling')
  })

  it('mantiene el comportamiento para slugs desconocidos', () => {
    const resultado = resolverParametrosSaga(
      'UniversoDesconocido',
      universosPrueba
    )

    expect(resultado.universoLocal).toBeUndefined()

    expect(resultado.parametrosSaga).toEqual({
      id: 'UniversoDesconocido',
    })
  })
})
