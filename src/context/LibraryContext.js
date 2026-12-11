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
 * { obraId, status }
 *
 * Datos y operaciones que proporciona:
 *
 * library: lista de obras guardadas.
 * cambiarEstadoObra(obraId, status): añade o modifica una obra.
 * eliminarObra(obraId): elimina una obra.
 * obtenerEstadoObra(obraId): consulta el estado de una obra.
 */

const LibraryContext = createContext(null)

export default LibraryContext