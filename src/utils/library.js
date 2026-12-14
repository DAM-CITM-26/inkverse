export const LIBRARY_STORAGE_KEY = 'inkverse_library'

// WorkPage elimina el prefijo wd- y conserva los de Open Library y TVmaze.
export const libraryId = /^(Q\d+|ol-OL\d+W|tvmaze-\d+)$/

export function esEntradaBibliotecaValida(entrada, estadosPermitidos) {
    if (!entrada || typeof entrada !== 'object') return false

    const { obraId, status, progress, fidelity, obra } = entrada
    if (typeof obraId !== 'string' || !libraryId.test(obraId)) return false
    if (!estadosPermitidos.includes(status)) return false
    if (!Number.isFinite(progress)) return false
    if (fidelity !== null && !Number.isFinite(fidelity)) return false

    // Solo Wikidata permite recuperar la obra sin una copia guardada.
    if (obra === undefined) return obraId.startsWith('Q')
    if (obra?.id !== obraId || typeof obra.title !== 'string' || !obra.title.trim()) return false

    if (obraId.startsWith('ol-')) {
        return obra.externalIds?.openLibrary === obraId.slice(3)
    }
    if (obraId.startsWith('tvmaze-')) {
        return obra.externalIds?.tvmaze === Number(obraId.slice(7))
    }
    return true
}

/* Filtra la biblioteca según el estado (Want, In progress, Paused, Finished, Dropped, All) */
export function filtrarBibliotecaPorEstado(library, status)
{
    if (status === "All") return library;
    return library.filter((item) => item.status === status);
}

/* Contar el número de obras que se muestra por cada estado */
export function contarObraPorEstado(library, status)
{
    return filtrarBibliotecaPorEstado(library, status).length;
}

/* Entradas de la biblioteca para "Recent activity": en curso o terminadas */
const ESTADOS_RECIENTES = ["In progress", "Finished"];
export function obtenerEntradasRecientes(library)
{
    return library.filter((item) => ESTADOS_RECIENTES.includes(item.status));
}

/*
 * Junta cada entrada de la biblioteca con su obra de la API (por obraId).
 * El resultado tiene los datos de la obra y los del usuario:
 *   { id, title, year, format, cover, ..., status, progress, fidelity }
 * Las entradas cuya obra aún no ha llegado (o no existe) se omiten.
 */
export function combinarConBiblioteca(entradas, obras)
{
    return entradas
        .map((entrada) => {
            // entrada.obra: copia guardada al añadirla (libros de Open Library
            // y series de TVmaze, que useWorks no pide).
            const obra = obras.find((o) => o.id === entrada.obraId) ?? entrada.obra;
            if (!obra) return null;
            return {
                ...obra,
                status: entrada.status,
                progress: entrada.progress,
                fidelity: entrada.fidelity,
            };
        })
        .filter(Boolean);
}

/**
 * Devuelve las obras originales o con fidelidad igual o superior al mínimo.
 */
const FIDELIDAD_MINIMA = 75
export function filtrarPorFidelidad(obras, minima = FIDELIDAD_MINIMA) {
  return obras.filter(
    (obra) => typeof obra.fidelity !== "number" || obra.fidelity >= minima
  )
}
