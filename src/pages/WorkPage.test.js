import { describe, expect, it } from 'vitest'
import { idBibliotecaDesdeRuta } from '../utils/library.js'
import { obtenerResenasDeObra } from '../utils/resenas.js'

describe('WorkPage helpers', () => {
  it('converts a Wikidata route ID to the library ID', () => {
    expect(idBibliotecaDesdeRuta('wd-Q574583')).toBe('Q574583')
  })

  it('keeps Open Library and TVmaze route IDs unchanged', () => {
    expect(idBibliotecaDesdeRuta('ol-OL123W')).toBe('ol-OL123W')
    expect(idBibliotecaDesdeRuta('tvmaze-82')).toBe('tvmaze-82')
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
})
