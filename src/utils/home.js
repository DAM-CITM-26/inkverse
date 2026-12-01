import { obtenerObrasEnCurso } from './obras'
import { obtenerFormatos } from './universos'

// Formato de la API -> texto que muestra la tarjeta.
const TIPOS = { Libro: 'Book', Película: 'Movie', Serie: 'Series' }

// Prepara las obras que el usuario tiene empezadas para mostrarlas en Home.
// Recibe las obras ya enriquecidas por useWorks, así que pueden traer cover.
export function prepararObrasEnCurso(obras) {
  return obtenerObrasEnCurso(obras).map((obra) => ({
    id: obra.id,
    type: 'continueReading',
    props: {
      title: obra.title,
            type: TIPOS[obra.format] ?? 'Book',
      progress: obra.progress,
      cover: obra.cover ?? null
    }
  }))
}

// Prepara el universo destacado a partir de la saga que devuelve la API
// (useSaga). No usa ningún JSON local.
export function prepararUniversoDestacado(saga) {
  // Portada: la del primer libro que tenga; si ninguno, la de cualquier obra.
  const portada =
    saga.obras.find((obra) => obra.format === 'Libro' && obra.cover)?.cover ??
    saga.obras.find((obra) => obra.cover)?.cover ??
    null

  return {
    id: saga.id, // ID de Wikidata: se usa para navegar a /universe/:id
    type: 'featuredUniverse',
    props: {
      title: saga.title,
      author: saga.author,
      formatsCount: obtenerFormatos(saga.obras).length,
      genres: saga.genres.slice(0, 3), // como mucho 3 chips
      cover: portada,
      isFavorite: false // los favoritos son del usuario; la API no los tiene
    }
  }
}