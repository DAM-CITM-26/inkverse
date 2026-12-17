import { describe, expect, it } from 'vitest'

import { buscarUniversos } from './discover.js'

describe('buscarUniversos', () => {
  it('encuentra universos ignorando mayúsculas, tildes y espacios exteriores', () => {
    const universos = [{
      id: 1,
      title: 'Los juegos del hambre: Sinsajo',
      name: 'Mockingjay',
      slug: 'LosJuegosDelHambre',
      obras: [],
      genres: [],
    }]

    expect(buscarUniversos(universos, [], '  SINSÁJO  ')).toHaveLength(1)
  })

  it('mantiene los espacios y signos al comparar el término', () => {
    const universos = [{
      id: 1,
      title: 'Harry Potter',
      name: 'Harry Potter',
      slug: 'HarryPotter',
      obras: [],
      genres: [],
    }]

    expect(buscarUniversos(universos, [], 'harry potter')).toHaveLength(1)
    expect(buscarUniversos(universos, [], 'harry-potter')).toHaveLength(0)
  })
})
