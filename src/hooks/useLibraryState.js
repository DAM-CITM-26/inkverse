import { useState } from 'react'
import initialLibrary from '../data/library.json'
import { libraryStatuses } from '../context/LibraryContext'

// WorkPage elimina el prefijo wd- y conserva los de Open Library y TVmaze.
const libraryId = /^(Q\d+|ol-OL\d+W|tvmaze-\d+)$/

export function useLibraryState() {

    const [library, setLibrary] = useState(initialLibrary)

    /** Añade una obra o modifica su estado */
    function changeWorkState(obraId, status = 'Want', obra) {

        if (typeof obraId !== 'string' || !libraryId.test(obraId) || !libraryStatuses.includes(status)) {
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

            // Las obras nuevas necesitan una copia para mostrarse sin depender de useWorks.
            if (!obra) return prev

            const entry = {
                obraId,
                status,
                progress: 0,
                fidelity: obra.fidelity ?? null,
                obra: { ...obra, id: obraId }
            }

            return [...prev, entry]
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
