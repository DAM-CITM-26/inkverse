import { obtenerObrasEnCurso } from './obras'
import { obtenerFormatos, obtenerPortadaDeSaga } from './universos'

// Formato de la API -> texto que muestra la tarjeta.
const TIPOS = { Libro: 'Book', Película: 'Movie', Serie: 'Series' }

// Prepara las obras que el usuario tiene empezadas para mostrarlas en Home.
// Recibe las obras de la API ya combinadas con la biblioteca
// (combinarConBiblioteca), así que tienen portada y progreso.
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
// (useSaga). favoritos: IDs de Wikidata de los universos favoritos del usuario.
export function prepararUniversoDestacado(saga, favoritos = []) {
  return {
    id: saga.id, // ID de Wikidata: se usa para navegar a /universe/:id
    type: 'featuredUniverse',
    props: {
      title: saga.title,
      author: saga.author,
      formatsCount: obtenerFormatos(saga.obras).length,
      genres: saga.genres.slice(0, 3), // como mucho 3 chips
      cover: obtenerPortadaDeSaga(saga),
      isFavorite: favoritos.includes(saga.id) // dato del usuario (profile.json)
    }
  }
}