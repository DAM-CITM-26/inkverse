import { createContext } from 'react'

/** Estados permitidos en la biblioteca */
export const libraryStatuses = [
    'Want',
    'In progress',
    'Finished',
    'Paused',
    'Dropped'
]

/**
 * Contexto global de My Library.
 *
 * Estructura de cada entrada:
 * { obraId, status, progress, fidelity, obra? }  (obra: copia de los datos al añadirla)
 *
 * Datos y operaciones que proporciona:
 *
 * library: lista de obras guardadas.
 * changeWorkState(obraId, status, obra): añade o modifica una obra.
 * deleteWork(obraId): elimina una obra.
 * getWorkState(obraId, obra): consulta el estado de una obra.
 */

const LibraryContext = createContext(null)

export default LibraryContext