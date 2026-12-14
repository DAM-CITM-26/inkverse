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
 * { obraId, status, obra? }  (obra: copia de los datos al añadirla)
 *
 * Datos y operaciones que proporciona:
 *
 * library: lista de obras guardadas.
 * changeWorkState(obraId, status, obra): añade o modifica una obra.
 * eliminarObra(obraId): elimina una obra.
 * obtenerEstadoObra(obraId): consulta el estado de una obra.
 */

const LibraryContext = createContext(null)

export default LibraryContext