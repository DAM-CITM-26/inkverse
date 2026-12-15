import { useEffect, useState } from 'react'
import initialLibrary from '../data/library.json'
import { libraryStatuses } from '../context/LibraryContext'
import { buscarEntrada } from '../utils/library'
const CLAVE = 'inkverse:library'

// library.json solo se usa la primera vez, o si lo guardado no se puede leer.
function leerBiblioteca() {
    try {
        const guardada = JSON.parse(localStorage.getItem(CLAVE))
        return Array.isArray(guardada) ? guardada : initialLibrary
    } catch {
        return initialLibrary
    }
}

export function useLibraryState() {

    const [library, setLibrary] = useState(leerBiblioteca)

    useEffect(() => {
        try {
            localStorage.setItem(CLAVE, JSON.stringify(library))
        } catch {
            // Sin almacenamiento (bloqueado o lleno): solo queda en memoria.
        }
    }, [library])

    /** Añade una obra o modifica su estado */
    function changeWorkState(obraId, status = 'Want', obra) {

        // `typeof obraId !== 'string'`: obtiene el tipo de obraId y lo compara estrictamente con el texto "string".
        // Los caracteres " ' " indican un string literal; aquí representan el nombre exacto del tipo.
        // `!libraryStatuses.includes(status)`: ! invierte el booleano y rechaza un estado que no existe en la lista permitida.
        // `||` significa "o": si se cumple cualquiera de las dos condiciones, se devuelve sin modificar la biblioteca.
        if (typeof obraId !== 'string' || !libraryStatuses.includes(status)) {
            return
        }

        setLibrary((prev) => {

            // Busca la obra por cualquiera de sus ids (Q..., ol-..., tvmaze-...)
            const existente = buscarEntrada(prev, obraId, obra)

            if (existente) {
                return prev.map((entry) =>
                    entry === existente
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
    function getWorkState(obraId, obra) {
        return buscarEntrada(library, obraId, obra)?.status ?? null
    }

    return {
        library,
        changeWorkState,
        deleteWork,
        getWorkState
    }
}