
import { describe, it, expect } from 'vitest'

import {
    filtrarBibliotecaPorEstado,
    contarObraPorEstado,
    obtenerEntradasRecientes,
    filtrarPorFidelidad
} from './library.js'


// Datos de ejemplo para las pruebas de biblioteca
const biblioteca = [
    { obraId: 'Q11678', status: 'Want', progress: 0, fidelity: null },
    { obraId: 'Q837140', status: 'In progress', progress: 0, fidelity: null },
    { obraId: 'Q212965', status: 'In progress', progress: 7, fidelity: 85 },
    { obraId: 'Q10307713', status: 'Finished', progress: 60, fidelity: 82 },
    { obraId: 'Q4142083', status: 'Paused', progress: 40, fidelity: 80 }
]

// Datos de ejemplo para las pruebas de fidelidad
const obras = [
    { id: 'Q1', fidelity: null },
    { id: 'Q2', fidelity: 74 },
    { id: 'Q3', fidelity: 75 },
    { id: 'Q4', fidelity: 85 },
    { id: 'Q5', fidelity: 100 }
]


// ----------------------------------------
// 1. filtrarBibliotecaPorEstado
// ----------------------------------------

describe('filtrarBibliotecaPorEstado', () => {

    it('devuelve únicamente las obras del estado seleccionado', () => {
        const resultado = filtrarBibliotecaPorEstado(biblioteca, 'In progress')

        expect(resultado.map(obra => obra.obraId)).toEqual([
            'Q837140',
            'Q212965'
        ])
    })

    it('devuelve todas las obras cuando el estado es All', () => {
        const resultado = filtrarBibliotecaPorEstado(biblioteca, 'All')

        expect(resultado).toEqual(biblioteca)
    })

    it('devuelve un array vacío si no hay coincidencias', () => {
        const resultado = filtrarBibliotecaPorEstado(biblioteca, 'Dropped')

        expect(resultado).toEqual([])
    })

    it('devuelve un array vacío si la biblioteca está vacía', () => {
        const resultado = filtrarBibliotecaPorEstado([], 'Want')

        expect(resultado).toEqual([])
    })

})


// ----------------------------------------
// 2. contarObraPorEstado
// ----------------------------------------

describe('contarObraPorEstado', () => {

    it('cuenta correctamente las obras del estado seleccionado', () => {
        const resultado = contarObraPorEstado(biblioteca, 'In progress')

        expect(resultado).toBe(2)
    })

    it('cuenta todas las obras cuando el estado es All', () => {
        const resultado = contarObraPorEstado(biblioteca, 'All')

        expect(resultado).toBe(5)
    })

    it('devuelve cero si no hay obras del estado seleccionado', () => {
        const resultado = contarObraPorEstado(biblioteca, 'Dropped')

        expect(resultado).toBe(0)
    })

    it('devuelve cero si la biblioteca está vacía', () => {
        const resultado = contarObraPorEstado([], 'Want')

        expect(resultado).toBe(0)
    })

})


// ----------------------------------------
// 3. obtenerEntradasRecientes
// ----------------------------------------

describe('obtenerEntradasRecientes', () => {

    it('devuelve únicamente las obras en curso o terminadas', () => {
        const resultado = obtenerEntradasRecientes(biblioteca)

        expect(resultado.map(obra => obra.obraId)).toEqual([
            'Q837140',
            'Q212965',
            'Q10307713'
        ])
    })

    it('excluye las obras con otros estados', () => {
        const entradas = [
            { status: 'Want' },
            { status: 'Paused' },
            { status: 'Dropped' }
        ]

        const resultado = obtenerEntradasRecientes(entradas)

        expect(resultado).toEqual([])
    })

    it('devuelve un array vacío si la biblioteca está vacía', () => {
        const resultado = obtenerEntradasRecientes([])

        expect(resultado).toEqual([])
    })

})


// ----------------------------------------
// 4. filtrarPorFidelidad
// ----------------------------------------

describe('filtrarPorFidelidad', () => {

    it('devuelve las obras originales y las de fidelidad igual o superior a 75', () => {
        const resultado = filtrarPorFidelidad(obras)

        expect(resultado.map(obra => obra.id)).toEqual([
            'Q1',
            'Q3',
            'Q4',
            'Q5'
        ])
    })

    it('permite utilizar un valor mínimo personalizado', () => {
        const resultado = filtrarPorFidelidad(obras, 85)

        expect(resultado.map(obra => obra.id)).toEqual([
            'Q1',
            'Q4',
            'Q5'
        ])
    })

    it('devuelve un array vacío si ninguna obra supera o iguala el mínimo', () => {
        const resultado = filtrarPorFidelidad([
            { id: 'Q2', fidelity: 74 }
        ])

        expect(resultado).toEqual([])
    })

    it('devuelve un array vacío si no hay obras', () => {
        const resultado = filtrarPorFidelidad([])

        expect(resultado).toEqual([])
    })

})
