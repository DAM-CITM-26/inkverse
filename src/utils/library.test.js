
import { describe, it, expect } from 'vitest'

import {
    filtrarBibliotecaPorEstado,
    contarObraPorEstado,
    contarObrasGuardadas,
    bibliotecaVacia,
    contarObrasPorCadaEstado,
    quitarDuplicados,
    obtenerEntradasRecientes,
    filtrarPorFidelidad,
    combinarConBiblioteca,
    progresoAlCambiarEstado,
    aplicarEstado,
    quitarObra,
    describirEstado,
    obraTerminada,
    buscarEntrada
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

    it('filtro Want: devuelve solo las obras que el usuario quiere ver', () => {
        const resultado = filtrarBibliotecaPorEstado(biblioteca, 'Want')

        expect(resultado.map(obra => obra.obraId)).toEqual([
            'Q11678'
        ])
    })

    it('filtro Finished: devuelve solo las obras terminadas', () => {
        const resultado = filtrarBibliotecaPorEstado(biblioteca, 'Finished')

        expect(resultado.map(obra => obra.obraId)).toEqual([
            'Q10307713'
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
// 2b. contarObrasGuardadas
// ----------------------------------------

describe('contarObrasGuardadas', () => {

    it('cuenta todas las obras guardadas sea cual sea su estado', () => {
        const resultado = contarObrasGuardadas(biblioteca)

        expect(resultado).toBe(5)
    })

    it('devuelve cero si la biblioteca está vacía', () => {
        const resultado = contarObrasGuardadas([])

        expect(resultado).toBe(0)
    })

    it('no modifica la biblioteca original', () => {
        const copia = [...biblioteca]

        contarObrasGuardadas(biblioteca)

        expect(biblioteca).toEqual(copia)
    })

})

// ----------------------------------------
// 2b. bibliotecaVacia
// ----------------------------------------

describe('bibliotecaVacia', () => {

    it('devuelve true si no hay obras guardadas', () => {
        expect(bibliotecaVacia([])).toBe(true)
    })

    it('devuelve false si hay alguna obra guardada', () => {
        expect(bibliotecaVacia(biblioteca)).toBe(false)
    })

})


describe('estado vacío de My Library', () => {

    it('deja de estar vacía al guardar una obra', () => {
        const despues = aplicarEstado([], 'Q1', 'Want', { title: 'Obra' })

        expect(bibliotecaVacia([])).toBe(true)
        expect(bibliotecaVacia(despues)).toBe(false)
    })

    it('vuelve a estar vacía al quitar la única obra', () => {
        const conObra = aplicarEstado([], 'Q1', 'Want', { title: 'Obra' })
        const sinObra = quitarObra(conObra, 'Q1')

        expect(bibliotecaVacia(sinObra)).toBe(true)
    })

})

// ----------------------------------------
// 2c. contarObrasPorCadaEstado
// ----------------------------------------

describe('contarObrasPorCadaEstado', () => {

    it('cuenta las obras de cada estado y el total en All', () => {
        const resultado = contarObrasPorCadaEstado(biblioteca)

        expect(resultado).toEqual({
            All: 5,
            Want: 1,
            'In progress': 2,
            Finished: 1,
            Paused: 1,
            Dropped: 0
        })
    })

    it('pone cero en los estados que no tienen obras', () => {
        const resultado = contarObrasPorCadaEstado(biblioteca)

        expect(resultado.Dropped).toBe(0)
    })

    it('pone cero en todos los estados si la biblioteca está vacía', () => {
        const resultado = contarObrasPorCadaEstado([])

        expect(resultado).toEqual({
            All: 0,
            Want: 0,
            'In progress': 0,
            Finished: 0,
            Paused: 0,
            Dropped: 0
        })
    })

    it('no modifica la biblioteca original', () => {
        const copia = [...biblioteca]

        contarObrasPorCadaEstado(biblioteca)

        expect(biblioteca).toEqual(copia)
    })

})

// ----------------------------------------
// 2d. Contadores al cambiar la biblioteca
// ----------------------------------------

describe('contadores al cambiar la biblioteca', () => {

    it('al cambiar el estado de una obra, se mueve de un contador a otro', () => {
        const nuevaBiblioteca = aplicarEstado(biblioteca, 'Q11678', 'Finished')

        const resultado = contarObrasPorCadaEstado(nuevaBiblioteca)

        expect(resultado).toEqual({
            All: 5,
            Want: 0,
            'In progress': 2,
            Finished: 2,
            Paused: 1,
            Dropped: 0
        })
    })

    it('al añadir una obra nueva, suben el total y su estado', () => {
        const nuevaBiblioteca = aplicarEstado(biblioteca, 'Q999', 'Dropped', { title: 'Nueva obra' })

        const resultado = contarObrasPorCadaEstado(nuevaBiblioteca)

        expect(resultado.All).toBe(6)
        expect(resultado.Dropped).toBe(1)
    })

    it('al quitar una obra, bajan el total y su estado', () => {
        const nuevaBiblioteca = quitarObra(biblioteca, 'Q4142083')

        const resultado = contarObrasPorCadaEstado(nuevaBiblioteca)

        expect(resultado.All).toBe(4)
        expect(resultado.Paused).toBe(0)
    })

})

// ----------------------------------------
// 2e. Obras duplicadas
// ----------------------------------------

// La obra Q11678 guardada dos veces: con su id de Wikidata y con el de Open Library
const bibliotecaConDuplicados = [
    ...biblioteca,
    {
        obraId: 'ol-OL1W',
        status: 'Dropped',
        progress: 0,
        fidelity: null,
        obra: { title: 'Obra repetida', externalIds: { wikidata: 'Q11678', openLibrary: 'OL1W' } }
    }
]

describe('obras duplicadas', () => {

    it('quitarDuplicados deja una sola entrada por obra, la primera', () => {
        const resultado = quitarDuplicados(bibliotecaConDuplicados)

        expect(resultado).toEqual(biblioteca)
    })

    it('quitarDuplicados no cambia una biblioteca sin duplicados', () => {
        const resultado = quitarDuplicados(biblioteca)

        expect(resultado).toEqual(biblioteca)
    })

    it('una obra guardada dos veces cuenta una sola vez en el total', () => {
        const resultado = contarObrasGuardadas(bibliotecaConDuplicados)

        expect(resultado).toBe(5)
    })

    it('una obra guardada dos veces cuenta una sola vez en su estado', () => {
        const resultado = contarObrasPorCadaEstado(bibliotecaConDuplicados)

        expect(resultado.All).toBe(5)
        expect(resultado.Want).toBe(1)
        expect(resultado.Dropped).toBe(0)
    })

    it('no modifica la biblioteca original', () => {
        const copia = [...bibliotecaConDuplicados]

        quitarDuplicados(bibliotecaConDuplicados)

        expect(bibliotecaConDuplicados).toEqual(copia)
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


// ----------------------------------------
// 5. combinarConBiblioteca
// ----------------------------------------

describe('combinarConBiblioteca', () => {

    // Datos de prueba de la biblioteca
    const entrada = {
        obraId: 'Q212965',
        status: 'In progress',
        progress: 7,
        fidelity: 85
    }

    // Datos de prueba de la API
    const obra = {
        id: 'Q212965',
        title: 'The Hunger Games',
        format: 'Película',
        year: 2012
    }

    // Resultado esperado de la combinación
    const obraCombinada = {
        id: 'Q212965',
        title: 'The Hunger Games',
        format: 'Película',
        year: 2012,
        status: 'In progress',
        progress: 7,
        fidelity: 85
    }

    // Prueba 1
    it('combina los datos de la obra con los de la biblioteca', () => {

        const resultado = combinarConBiblioteca([entrada], [obra])

        expect(resultado).toEqual([obraCombinada])
    })

    // Prueba 2
    it('da prioridad al estado, progreso y fidelidad de la biblioteca', () => {

        const obrasAPI = [
            {
                ...obra,
                status: 'Want',
                progress: 0,
                fidelity: null
            }
        ]

        const resultado = combinarConBiblioteca([entrada], obrasAPI)

        expect(resultado).toEqual([obraCombinada])
    })

    // Prueba 3
    it('utiliza la copia local si la obra no está disponible en la API', () => {

        const entradas = [
            {
                ...entrada,
                obra: obra
            }
        ]

        const resultado = combinarConBiblioteca(entradas, [])

        expect(resultado).toEqual([obraCombinada])
    })

    // Prueba 4
    it('da prioridad a la obra de la API frente a la copia local', () => {

        const entradas = [
            {
                ...entrada,
                obra: {
                    ...obra,
                    title: 'Título antiguo'
                }
            }
        ]

        const resultado = combinarConBiblioteca(entradas, [obra])

        expect(resultado).toEqual([obraCombinada])
    })

    // Prueba 5
    it('omite las entradas cuya obra no está disponible', () => {

        const entradas = [
            { obraId: 'Q999', status: 'Want' },
            entrada
        ]

        const resultado = combinarConBiblioteca(entradas, [obra])

        expect(resultado).toEqual([obraCombinada])
    })

    // Prueba 6
    it('devuelve un array vacío si la biblioteca está vacía', () => {

        const resultado = combinarConBiblioteca([], [obra])

        expect(resultado).toEqual([])
    })

    // Prueba 7
    it('no modifica los datos originales', () => {

        const entradas = Object.freeze([
            Object.freeze({ ...entrada })
        ])

        const obrasAPI = Object.freeze([
            Object.freeze({ ...obra })
        ])

        const resultado = combinarConBiblioteca(entradas, obrasAPI)

        expect(resultado).toEqual([obraCombinada])
        expect(entradas).toEqual([entrada])
        expect(obrasAPI).toEqual([obra])
    })

})


// ----------------------------------------
// 6. Selector de estado: progresoAlCambiarEstado
// ----------------------------------------

describe('progresoAlCambiarEstado', () => {

    it('Finished pone el progreso al 100 %', () => {
        expect(progresoAlCambiarEstado('Finished', 40)).toBe(100)
    })

    it('Want vuelve a 0 %: todavía no la ha empezado', () => {
        expect(progresoAlCambiarEstado('Want', 40)).toBe(0)
    })

    it('In progress, Paused y Dropped conservan el progreso', () => {
        expect(progresoAlCambiarEstado('In progress', 40)).toBe(40)
        expect(progresoAlCambiarEstado('Paused', 40)).toBe(40)
        expect(progresoAlCambiarEstado('Dropped', 40)).toBe(40)
    })

    it('una obra terminada que pasa a otro estado empieza desde 0 %', () => {
        expect(progresoAlCambiarEstado('In progress', 100)).toBe(0)
        expect(progresoAlCambiarEstado('Paused', 100)).toBe(0)
    })

    it('sin progreso previo devuelve 0', () => {
        expect(progresoAlCambiarEstado('In progress')).toBe(0)
        expect(progresoAlCambiarEstado('Paused', undefined)).toBe(0)
    })

})


// ----------------------------------------
// 7. Selector de estado: aplicarEstado y quitarObra
// ----------------------------------------

describe('aplicarEstado', () => {

    const obraNueva = { id: 'wd-Q1', title: 'Dune', format: 'Libro', externalIds: { wikidata: 'Q1' } }

    it('añade la obra nueva con su copia y el progreso del estado', () => {
        const resultado = aplicarEstado([], 'Q1', 'In progress', obraNueva)

        expect(resultado).toEqual([{
            obraId: 'Q1',
            status: 'In progress',
            progress: 0,
            fidelity: null,
            obra: { ...obraNueva, id: 'Q1' }
        }])
    })

    it('una obra nueva marcada como Finished entra al 100 %', () => {
        expect(aplicarEstado([], 'Q1', 'Finished', obraNueva)[0].progress).toBe(100)
    })

    it('no añade nada si la obra es nueva y no se pasan sus datos', () => {
        expect(aplicarEstado([], 'Q1', 'Want')).toEqual([])
    })

    it('cambia el estado de una obra existente y conserva el resto', () => {
        const lista = [{ obraId: 'Q1', status: 'In progress', progress: 40, fidelity: 85 }]

        expect(aplicarEstado(lista, 'Q1', 'Paused', obraNueva)).toEqual([
            { obraId: 'Q1', status: 'Paused', progress: 40, fidelity: 85 }
        ])
    })

    it('al terminar la obra, el progreso pasa a 100 %', () => {
        const lista = [{ obraId: 'Q1', status: 'In progress', progress: 40, fidelity: null }]

        expect(aplicarEstado(lista, 'Q1', 'Finished', obraNueva)[0].progress).toBe(100)
    })

    it('encuentra la obra aunque esté guardada con otro de sus ids', () => {
        const lista = [{ obraId: 'Q1', status: 'Want', progress: 0, fidelity: null }]
        const obra = { externalIds: { wikidata: 'Q1' } }

        const resultado = aplicarEstado(lista, 'wd-Q1', 'Finished', obra)

        expect(resultado).toHaveLength(1)
        expect(resultado[0].status).toBe('Finished')
    })

    it('no modifica la lista original', () => {
        const lista = Object.freeze([
            Object.freeze({ obraId: 'Q1', status: 'Want', progress: 0, fidelity: null })
        ])

        aplicarEstado(lista, 'Q1', 'Finished', obraNueva)

        expect(lista[0].status).toBe('Want')
    })

})

describe('quitarObra', () => {

    const lista = [
        { obraId: 'Q1', status: 'Want' },
        { obraId: 'Q2', status: 'Paused' }
    ]

    it('quita solo la obra indicada', () => {
        expect(quitarObra(lista, 'Q1')).toEqual([{ obraId: 'Q2', status: 'Paused' }])
    })

    it('si la obra no está, devuelve la misma lista', () => {
        expect(quitarObra(lista, 'Q9')).toEqual(lista)
    })

    it('la quita aunque esté guardada con otro de sus ids', () => {
        const resultado = quitarObra(lista, 'wd-Q1', { externalIds: { wikidata: 'Q1' } })

        expect(resultado.map((entrada) => entrada.obraId)).toEqual(['Q2'])
    })

})


// ----------------------------------------
// 8. Selector de estado: describirEstado
// ----------------------------------------

describe('describirEstado', () => {

    it('se adapta al formato: los libros se leen y el resto se ve', () => {
        expect(describirEstado('Want', 'Libro')).toBe('On your list to read.')
        expect(describirEstado('Want', 'Película')).toBe('On your list to watch.')
        expect(describirEstado('Want', 'Serie')).toBe('On your list to watch.')
    })

    it('In progress indica el progreso y que aparece en Continue Reading', () => {
        expect(describirEstado('In progress', 'Libro', 30))
            .toBe("You're reading this (30%). It appears in Continue Reading.")
        expect(describirEstado('In progress', 'Serie', 0))
            .toBe("You're watching this (0%). It appears in Continue Reading.")
    })

    it('Paused indica dónde se dejó, si hay progreso', () => {
        expect(describirEstado('Paused', 'Libro', 40)).toBe('Paused at 40%.')
        expect(describirEstado('Paused', 'Libro', 0)).toBe('Paused.')
    })

    it('Finished y Dropped tienen su propia frase', () => {
        expect(describirEstado('Finished', 'Libro', 100)).toBe('You finished this.')
        expect(describirEstado('Dropped', 'Libro', 20)).toBe('You dropped this.')
    })

    it('sin estado invita a añadir la obra a la biblioteca', () => {
        expect(describirEstado(null, 'Libro'))
            .toBe('Choose a status to add it to your library.')
    })

})

// ----------------------------------------
// 9. Spoilers: obraTerminada
// ----------------------------------------

describe('obraTerminada', () => {

    it('devuelve true si la obra está marcada como Finished', () => {
        expect(obraTerminada({ obraId: 'Q1', status: 'Finished', progress: 100 })).toBe(true)
    })

    it('devuelve false si la obra está en la biblioteca con otro estado', () => {
        expect(obraTerminada({ obraId: 'Q1', status: 'Want' })).toBe(false)
        expect(obraTerminada({ obraId: 'Q1', status: 'In progress' })).toBe(false)
        expect(obraTerminada({ obraId: 'Q1', status: 'Paused' })).toBe(false)
        expect(obraTerminada({ obraId: 'Q1', status: 'Dropped' })).toBe(false)
    })

    it('devuelve false si la obra no está en la biblioteca', () => {
        expect(obraTerminada(null)).toBe(false)
        expect(obraTerminada(undefined)).toBe(false)
    })

})

// ----------------------------------------
// 10. Spoilers con los tres estados de biblioteca
// ----------------------------------------

// Simula lo que hace WorkPage: busca la entrada de la obra y
// oculta los spoilers si no está terminada.
function ocultaSpoilers(library, obraId, obra) {
    return !obraTerminada(buscarEntrada(library, obraId, obra))
}

describe('spoilers según el estado de la biblioteca', () => {

    const obra = { id: 'wd-Q1', title: 'Dune', format: 'Libro', externalIds: { wikidata: 'Q1' } }

    it('obra que no está en la biblioteca: oculta los spoilers', () => {
        expect(ocultaSpoilers([], 'Q1', obra)).toBe(true)
    })

    it('obra guardada sin terminar: oculta los spoilers', () => {
        const want = aplicarEstado([], 'Q1', 'Want', obra)
        const enCurso = aplicarEstado(want, 'Q1', 'In progress', obra)
        const pausada = aplicarEstado(want, 'Q1', 'Paused', obra)
        const abandonada = aplicarEstado(want, 'Q1', 'Dropped', obra)

        expect(ocultaSpoilers(want, 'Q1', obra)).toBe(true)
        expect(ocultaSpoilers(enCurso, 'Q1', obra)).toBe(true)
        expect(ocultaSpoilers(pausada, 'Q1', obra)).toBe(true)
        expect(ocultaSpoilers(abandonada, 'Q1', obra)).toBe(true)
    })

    it('obra terminada: muestra los spoilers', () => {
        const terminada = aplicarEstado([], 'Q1', 'Finished', obra)

        expect(ocultaSpoilers(terminada, 'Q1', obra)).toBe(false)
    })

    it('la reconoce terminada aunque llegue con otro de sus ids', () => {
        const terminada = aplicarEstado([], 'Q1', 'Finished', obra)

        expect(ocultaSpoilers(terminada, 'wd-Q1', obra)).toBe(false)
    })

    it('si se retoma una obra terminada, vuelve a ocultar los spoilers', () => {
        const terminada = aplicarEstado([], 'Q1', 'Finished', obra)
        const retomada = aplicarEstado(terminada, 'Q1', 'In progress', obra)

        expect(ocultaSpoilers(retomada, 'Q1', obra)).toBe(true)
    })

    it('si se quita de la biblioteca, vuelve a ocultar los spoilers', () => {
        const terminada = aplicarEstado([], 'Q1', 'Finished', obra)
        const quitada = quitarObra(terminada, 'Q1', obra)

        expect(ocultaSpoilers(quitada, 'Q1', obra)).toBe(true)
    })

})
