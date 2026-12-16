import { useEffect, useState } from 'react'
import initialLibrary from '../data/library.json'
import { libraryStatuses } from '../context/LibraryContext'
import { aplicarEstado, buscarEntrada, quitarObra } from '../utils/library'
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

        // La lógica (buscar la obra por cualquiera de sus ids, añadirla o cambiar
        // su estado y ajustar el progreso) está en utils/library.js.
        setLibrary((prev) => aplicarEstado(prev, obraId, status, obra))
    }

    /** Elimina una obra de la biblioteca */
    function deleteWork(obraId, obra) {
        setLibrary((prev) => quitarObra(prev, obraId, obra))
    }

    /** Devuelve la entrada de la obra ({ status, progress... }) o null si no está */
    function getWorkEntry(obraId, obra) {
        return buscarEntrada(library, obraId, obra) ?? null
    }

    /** Consulta el estado de una obra */
    function getWorkState(obraId, obra) {
        return getWorkEntry(obraId, obra)?.status ?? null
    }

    return {
        library,
        changeWorkState,
        deleteWork,
        getWorkEntry,
        getWorkState
    }
}