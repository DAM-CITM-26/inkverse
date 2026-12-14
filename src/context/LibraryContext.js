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
 * { obraId, status, progress, fidelity, obra? }
 * obraId usa el formato Q123, ol-OL123W o tvmaze-123.
 *
 * Datos y operaciones que proporciona:
 *
 * library: lista de obras guardadas.
 * changeWorkState(obraId, status, obra): añade una obra con su copia
 * o actualiza su estado. Si se omite el estado, usa 'Want'.
 * deleteWork(obraId): elimina una obra.
 * getWorkState(obraId): consulta el estado de una obra.
 */

const LibraryContext = createContext(null)

export default LibraryContext
