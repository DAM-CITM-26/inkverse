// La biblioteca (library.json) guarda solo los datos del usuario de cada
// obra: su ID de Wikidata (obraId), estado, progreso y fidelidad.
// Los datos de la obra (título, portada...) vienen de la API.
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

// "wd-Q123" (URL) -> "Q123" (biblioteca). ol- y tvmaze- se quedan igual.
export function idBibliotecaDesdeRuta(idRuta) {
  return idRuta.replace(/^wd-/, '')
}

// Todos los ids con los que se puede reconocer una obra.
export function idsDeObra(obraId, obra) {
  const ids = obra?.externalIds ?? {}
  return [
    obraId,
    ids.wikidata,
    ids.openLibrary && `ol-${ids.openLibrary}`,
    ids.tvmaze && `tvmaze-${ids.tvmaze}`,
  ].filter(Boolean)
}

// Busca la entrada aunque la obra llegue con otro de sus ids.
export function buscarEntrada(library, obraId, obra) {
  const buscados = idsDeObra(obraId, obra)
  return library.find((entrada) =>
    idsDeObra(entrada.obraId, entrada.obra).some((id) => buscados.includes(id))
  )
}