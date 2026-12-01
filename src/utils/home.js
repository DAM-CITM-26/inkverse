import { obtenerObrasEnCurso } from './obras'
import {
  obtenerObrasPorUniverso,
  obtenerFormatos
} from './universos'

// Prepara las obras que el usuario tiene empezadas para mostrarlas en Home.
// Recibe las obras ya enriquecidas por useWorks, así que pueden traer cover.
export function prepararObrasEnCurso(obras) {
  return obtenerObrasEnCurso(obras).map((obra) => ({
    id: obra.id,
    type: 'continueReading',
    props: {
      title: obra.title,
      type: obra.format === 'Libro' ? 'Book' : 'Movie',
      progress: obra.progress,
      cover: obra.cover ?? null
    }
  }))
}

// Prepara los universos destacados para mostrarlos en Home.
// Recibe las obras ya enriquecidas por useWorks.
export function prepararUniversosDestacados(universos, obras) {
  return universos
    .filter((universo) => universo.featured)
    .map((universo) => {
      const obrasUniverso = obtenerObrasPorUniverso(universo, obras)
      const formatsCount = obtenerFormatos(obrasUniverso).length

      // Portada del universo: la del primer libro que tenga portada de la API.
      // Si no hay ninguna, se usa la local (cuando exista en public/images).
      const portadaApi = obrasUniverso.find(
        (obra) => obra.format === 'Libro' && obra.cover
      )?.cover

      return {
        id: universo.id,
        type: 'featuredUniverse',
        props: {
          title: universo.title,
          author: universo.author,
          formatsCount,
          genres: universo.genres,
          cover: portadaApi ?? universo.cover,
          isFavorite: universo.isFavorite
        }
      }
    })
}