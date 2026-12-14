import { useState } from 'react'
import initialLibrary from '../data/library.json'
import { libraryStatuses } from '../context/LibraryContext'

export function useLibraryState() {

    const [library, setLibrary] = useState(initialLibrary)

    /** Añade una obra o modifica su estado */
    function changeWorkState(obraId, status, obra) {

        if (!libraryStatuses.includes(status)) {
            return
        }

        setLibrary((prev) => {

            const exists = prev.some(
                (entry) => entry.obraId === obraId
            )

            if (exists) {
                return prev.map((entry) =>
                    entry.obraId === obraId
                        ? { ...entry, status }
                        : entry
                )
            }

            return [...prev, { obraId, status, obra: obra && { ...obra, id: obraId } }]
        })
    }

    /** Elimina una obra de la biblioteca */
    function deleteWork(obraId) {

        setLibrary((prev) =>
            prev.filter(
                (entry) => entry.obraId !== obraId
            )
        )
    }

    /** Consulta el estado de una obra */
    function getWorkState(obraId) {

        const entry = library.find(
            (entry) => entry.obraId === obraId
        )

        return entry?.status ?? null
    }

    return {
        library,
        changeWorkState,
        deleteWork,
        getWorkState
    }
}