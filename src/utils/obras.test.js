
import { describe, it, expect } from 'vitest'
import { obtenerObrasEnCurso } from './obras.js'

describe('obtenerObrasEnCurso', () => {

  // Prueba 1: filtrar las obras en curso
  it('devuelve únicamente las obras con progreso entre 1 y 99', () => {
    const obras = [
      { id: 1, progress: 0 },
      { id: 2, progress: 1 },
      { id: 3, progress: 60 },
      { id: 4, progress: 99 },
      { id: 5, progress: 100 },
    ]

    const resultado = obtenerObrasEnCurso(obras)

    expect(resultado).toEqual([
      { id: 2, progress: 1 },
      { id: 3, progress: 60 },
      { id: 4, progress: 99 },
    ])
  })

  // Prueba 2: comprobar una lista vacía
  it('devuelve un array vacío si no hay obras', () => {
    const resultado = obtenerObrasEnCurso([])

    expect(resultado).toEqual([])
  })

  // Prueba 3: ninguna obra está en curso
  it('excluye las obras sin empezar y las terminadas', () => {
    const obras = [
      { id: 1, progress: 0 },
      { id: 2, progress: 100 },
    ]

    const resultado = obtenerObrasEnCurso(obras)

    expect(resultado).toEqual([])
  })

})
