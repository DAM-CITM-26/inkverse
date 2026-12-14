import { useEffect, useRef, useState } from 'react'
import initialLibrary from '../data/library.json'
import { libraryStatuses } from '../context/LibraryContext'
import { esEntradaBibliotecaValida, libraryId, LIBRARY_STORAGE_KEY } from '../utils/library'

function leerBiblioteca() {
    try {
        const datos = localStorage.getItem(LIBRARY_STORAGE_KEY)
        if (datos === null) return initialLibrary

        const biblioteca = JSON.parse(datos)
        if (!Array.isArray(biblioteca)) return initialLibrary
        // Si el usuario eliminó todas las obras, respetamos su biblioteca vacía.
        if (biblioteca.length === 0) return []

        const validas = biblioteca.filter(
            (entrada) => esEntradaBibliotecaValida(entrada, libraryStatuses)
        )
        if (validas.length === 0) return initialLibrary

        return validas.filter((entrada, index) =>
            validas.findIndex((item) => item.obraId === entrada.obraId) === index
        )
    } catch {
        // El navegador puede bloquear el acceso o el JSON estar dañado.
        return initialLibrary
    }
}

export function useLibraryState() {

    const [library, setLibrary] = useState(leerBiblioteca)
    const ultimoJSON = useRef(null)

    useEffect(() => {
        try {
            const datos = JSON.stringify(library)

            // El montaje solo establece la referencia, incluso en StrictMode.
            if (ultimoJSON.current === null) {
                ultimoJSON.current = datos
                return
            }
            if (datos === ultimoJSON.current) return

            localStorage.setItem(LIBRARY_STORAGE_KEY, datos)
            ultimoJSON.current = datos
        } catch (error) {
            console.warn('No se pudo guardar la biblioteca en localStorage.', error)
        }
    }, [library])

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
