import { createContext } from 'react'

/** Estados permitidos en la biblioteca */
export const libraryStatuses = [
    'Want',
    'Finished',
    'In progress',
    'Dropped',
    'Paused'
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
 * changeWorkState(obraId, status, obra): añade la obra o cambia su estado
 *   (y ajusta su progreso para que sea coherente con el estado).
 * deleteWork(obraId, obra): quita la obra de la biblioteca.
 * getWorkEntry(obraId, obra): devuelve la entrada de la obra, o null.
 * getWorkState(obraId, obra): devuelve su estado, o null si no está.
 */

const LibraryContext = createContext(null)

export default LibraryContext