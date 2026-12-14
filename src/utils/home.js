import { obtenerObrasEnCurso } from './obras'
import { rutaObraExterna } from './discover'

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
      cover: obra.cover ?? null,
      to: rutaObraExterna(obra)
    }
  }))
}