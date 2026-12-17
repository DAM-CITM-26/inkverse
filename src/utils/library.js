import { libraryStatuses } from "../context/LibraryContext";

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
    return filtrarBibliotecaPorEstado(quitarDuplicados(library), status).length;
}

/* Contar el número total de obras guardadas, sin depender de la pestaña */
export function contarObrasGuardadas(library)
{
    return quitarDuplicados(library).length;
}

/* Indica si la biblioteca no tiene ninguna obra guardada */
export function bibliotecaVacia(library)
{
    return contarObrasGuardadas(library) === 0;
}

/* Contar cuántas obras hay en cada estado: { All: 5, Want: 1, ... } */
export function contarObrasPorCadaEstado(library)
{
    const conteos = { All: contarObrasGuardadas(library) };
    libraryStatuses.forEach((estado) => {
        conteos[estado] = contarObraPorEstado(library, estado);
    });
    return conteos;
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

/* Deja una sola entrada por obra (la primera), aunque esté guardada con otro de sus ids */
export function quitarDuplicados(library)
{
    const unicas = [];
    library.forEach((entrada) => {
        if (!buscarEntrada(unicas, entrada.obraId, entrada.obra)) {
            unicas.push(entrada);
        }
    });
    return unicas;
}

/* Progreso que corresponde al cambiar de estado */
export function progresoAlCambiarEstado(status, progresoActual = 0) {
  const progreso = progresoActual ?? 0
  if (status === 'Finished') return 100
  if (status === 'Want') return 0
  // Si estaba terminada y se retoma, empieza de nuevo
  if (progreso >= 100) return 0
  return progreso
}

/* Añade la obra o cambia su estado, sin modificar la lista original */
export function aplicarEstado(library, obraId, status, obra) {
  const existente = buscarEntrada(library, obraId, obra)

  if (existente) {
    return library.map((entrada) =>
      entrada === existente
        ? { ...entrada, status, progress: progresoAlCambiarEstado(status, entrada.progress) }
        : entrada
    )
  }

  // Obra nueva: hace falta su copia para poder mostrarla después
  if (!obra) return library
  return [
    ...library,
    {
      obraId,
      status,
      progress: progresoAlCambiarEstado(status, 0),
      fidelity: null,
      obra: { ...obra, id: obraId },
    },
  ]
}

/* Quita la obra de la biblioteca (la reconoce por cualquiera de sus ids) */
export function quitarObra(library, obraId, obra) {
  const existente = buscarEntrada(library, obraId, obra)
  if (!existente) return library
  return library.filter((entrada) => entrada !== existente)
}

/* Frase bajo el selector de estado, según el formato (leer/ver) y el progreso */
export function describirEstado(status, format, progress = 0) {
  const esLibro = format === 'Libro'
  switch (status) {
    case 'Want':
      return `On your list to ${esLibro ? 'read' : 'watch'}.`
    case 'In progress':
      return `You're ${esLibro ? 'reading' : 'watching'} this (${progress ?? 0}%). It appears in Continue Reading.`
    case 'Paused':
      return progress > 0 ? `Paused at ${progress}%.` : 'Paused.'
    case 'Finished':
      return 'You finished this.'
    case 'Dropped':
      return 'You dropped this.'
    default:
      return 'Choose a status to add it to your library.'
  }
}

/* Indica si el usuario ha marcado la obra como terminada.
   entrada es lo que devuelve getWorkEntry (null si no está en la biblioteca). */
export function obraTerminada(entrada) {
  return entrada?.status === 'Finished'
}
