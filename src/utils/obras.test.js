
import { describe, it, expect } from 'vitest'
import { obtenerObrasEnCurso } from './obras.js'

describe('obtenerObrasEnCurso', () => {

  // Prueba 1: solo cuentan las obras que se están leyendo o viendo
  it('devuelve únicamente las obras en estado In progress', () => {
    const obras = [
      { id: 1, status: 'Want', progress: 0 },
      { id: 2, status: 'In progress', progress: 1 },
      { id: 3, status: 'In progress', progress: 60 },
      { id: 4, status: 'Finished', progress: 100 },
    ]

    const resultado = obtenerObrasEnCurso(obras)

    expect(resultado.map((obra) => obra.id)).toEqual([2, 3])
  })

  // Prueba 2: una obra recién marcada como In progress ya aparece (0 %)
  it('incluye las obras In progress aunque todavía no tengan progreso', () => {
    const obras = [{ id: 1, status: 'In progress', progress: 0 }]

    expect(obtenerObrasEnCurso(obras)).toEqual(obras)
  })

  // Prueba 3: el progreso suelto no basta; manda el estado
  it('excluye Paused, Dropped, Finished y Want aunque tengan progreso', () => {
    const obras = [
      { id: 1, status: 'Paused', progress: 40 },
      { id: 2, status: 'Dropped', progress: 20 },
      { id: 3, status: 'Finished', progress: 60 },
      { id: 4, status: 'Want', progress: 15 },
    ]

    expect(obtenerObrasEnCurso(obras)).toEqual([])
  })

  // Prueba 4: comprobar una lista vacía
  it('devuelve un array vacío si no hay obras', () => {
    expect(obtenerObrasEnCurso([])).toEqual([])
  })

})
