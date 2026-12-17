import { describe, expect, it } from 'vitest'
import { buscarEntrada, idBibliotecaDesdeRuta } from '../utils/library.js'
import { obtenerResenasDeObra } from '../utils/resenas.js'

describe('WorkPage helpers', () => {
  it('converts a Wikidata route ID to the library ID', () => {
    expect(idBibliotecaDesdeRuta('wd-Q574583')).toBe('Q574583')
  })

  it('keeps Open Library and TVmaze route IDs unchanged', () => {
    expect(idBibliotecaDesdeRuta('ol-OL123W')).toBe('ol-OL123W')
    expect(idBibliotecaDesdeRuta('tvmaze-82')).toBe('tvmaze-82')
  })

  it('finds a saved work when its library ID uses another external ID', () => {
    const work = {
      externalIds: {
        wikidata: 'Q574583',
        openLibrary: 'OL123W',
        tvmaze: '82',
      },
    }
    const savedEntry = {
      obraId: 'ol-OL123W',
      status: 'In progress',
      obra: { externalIds: { openLibrary: 'OL123W' } },
    }

    expect(buscarEntrada([savedEntry], 'Q574583', work)).toBe(savedEntry)
  })

  it('finds a saved work by its TVmaze ID', () => {
    const savedEntry = { obraId: 'tvmaze-82' }

    expect(buscarEntrada([savedEntry], 'Q574583', {
      externalIds: { tvmaze: '82' },
    })).toBe(savedEntry)
  })

  it('returns undefined when the library does not contain the work', () => {
    expect(buscarEntrada([], 'Q574583', {
      externalIds: { wikidata: 'Q574583' },
    })).toBeUndefined()
  })

  it('finds reviews through the local work linked to a Wikidata ID', () => {
    const obras = [
      { id: 1, externalIds: { wikidata: 'Q574583' } },
      { id: 2, externalIds: { wikidata: 'Q42' } },
    ]
    const resenas = [
      { id: 10, obraId: 1 },
      { id: 11, obraId: 2 },
    ]

    expect(obtenerResenasDeObra(resenas, obras, 'Q574583')).toEqual([
      { id: 10, obraId: 1 },
    ])
  })

  it('returns no reviews when the work has no local match', () => {
    expect(obtenerResenasDeObra([], [], 'Q999')).toEqual([])
  })

  it('does not match a work without Wikidata external IDs', () => {
    const obras = [
      { id: 1 },
      { id: 2, externalIds: { openLibrary: 'OL123W' } },
    ]
    const resenas = [{ id: 10, obraId: 1 }, { id: 11, obraId: 2 }]

    expect(obtenerResenasDeObra(resenas, obras, 'Q574583')).toEqual([])
  })

  it('matches Wikidata IDs strictly and returns no unrelated reviews', () => {
    const obras = [{ id: 1, externalIds: { wikidata: 'Q574583' } }]
    const resenas = [{ id: 10, obraId: 2 }]

    expect(obtenerResenasDeObra(resenas, obras, 'Q574583')).toEqual([])
    expect(obtenerResenasDeObra(resenas, obras, 574583)).toEqual([])
  })
})
