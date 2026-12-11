import { useState } from 'react'
import initialLibrary from '../data/library.json'
import { libraryStatuses } from '../context/LibraryContext'

export function useLibraryState() {

    const [library, setLibrary] = useState(initialLibrary)

    /** Añade una obra o modifica su estado */
    function cambiarEstadoObra(obraId, status) {

        if (!libraryStatuses.includes(status)) {
            return
        }

        setLibrary((prev) => {

            const existe = prev.some(
                (entrada) => entrada.obraId === obraId
            )

            if (existe) {
                return prev.map((entrada) =>
                    entrada.obraId === obraId
                        ? { ...entrada, status }
                        : entrada
                )
            }

            return [...prev, { obraId, status }]
        })
    }

    /** Elimina una obra de la biblioteca */
    function eliminarObra(obraId) {

        setLibrary((prev) =>
            prev.filter(
                (entrada) => entrada.obraId !== obraId
            )
        )
    }

    /** Consulta el estado de una obra */
    function obtenerEstadoObra(obraId) {

        const entrada = library.find(
            (entrada) => entrada.obraId === obraId
        )

        return entrada?.status ?? null
    }

    return {
        library,
        cambiarEstadoObra,
        eliminarObra,
        obtenerEstadoObra
    }
}