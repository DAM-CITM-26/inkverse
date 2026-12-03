import { prepararPropsUniverso, buscarUniversoPorId } from './universos'
import { buscarObraPorID } from './obras'

// Formato de la API -> texto que se muestra en la tarjeta.
const TIPOS = { Libro: 'Book', Película: 'Movie', Serie: 'Series' }

// Quita tildes y mayúsculas para comparar: "Sinsajo" encuentra "sinsájo".
function normalizar(texto) {
  return (texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

/**
 * Universos de la app cuyo título (inglés) o nombre (español) contienen el
 * término. Devuelve el id, el slug (para la ruta /universe/:slug) y las
 * props que recibe UniverseCard.
 */
export function buscarUniversos(universos, obras, termino) {
  const buscado = normalizar(termino)
  if (!buscado) return []

  return universos
    .filter((universo) =>
      [universo.title, universo.name].some((nombre) =>
        normalizar(nombre).includes(buscado)
      )
    )
    .map((universo) => ({
      id: universo.id,
      slug: universo.slug,
      props: {
        ...prepararPropsUniverso(universo, obras),
        to: `/universe/${universo.slug}`
      }
    }))
}

/**
 * Ruta de detalle de una obra que viene de la API: /work/<fuente>-<id>.
 *   Open Library -> /work/ol-OL5735363W
 *   Wikidata     -> /work/wd-Q212965
 *   TVmaze       -> /work/tvmaze-82
 * La página de detalle podrá pedir la obra exacta con ese ID.
 * Devuelve null si la obra no trae ningún ID.
 */
export function rutaObraExterna(obra) {
  const ids = obra.externalIds ?? {}
  if (ids.openLibrary) return `/work/ol-${ids.openLibrary}`
  if (ids.wikidata) return `/work/wd-${ids.wikidata}`
  if (ids.tvmaze) return `/work/tvmaze-${ids.tvmaze}`
  return null
}

/**
 * Prepara las obras que devuelve useSearch para WorkResultCard.
 * Descarta las que no tienen título y crea una key única para React.
 */
export function prepararResultadosObras(obras) {
  return obras
    .filter((obra) => obra?.title)
    .map((obra, indice) => {
      const idExterno = Object.values(obra.externalIds ?? {}).find(Boolean)
      return {
        key: `${obra.format}-${idExterno ?? 'sin-id'}-${indice}`,
        title: obra.title,
        format: TIPOS[obra.format] ?? obra.format,
        year: obra.year,
        cover: obra.cover,
        to: rutaObraExterna(obra)
      }
    })
}

/**
 * Texto del contador: "1 result" / "24 results".
 */
export function textoResultados(total) {
  return total === 1 ? '1 result' : `${total} results`
}


/* -------------------------------------------------------------
   Secciones de Discovery (datos de src/data/discover.json)
------------------------------------------------------------- */

/**
 * Banner editorial: título, descripción y sus obras completas.
 * Los IDs que no existen en obras.json se ignoran.
 */
export function prepararBanner(banner, obras) {
  return {
    title: banner.title,
    description: banner.description,
    works: banner.obras
      .map((id) => buscarObraPorID(obras, id))
      .filter(Boolean)
  }
}

/**
 * Trending in Inkverse: mezcla universos y obras.
 * Devuelve el formato que espera SectionHeading: { id, type, props }.
 */
export function prepararTrending(trending, universos, obras) {
  return trending
    .map(({ type, id }) => {
      if (type === 'universe') {
        const universo = buscarUniversoPorId(universos, id)
        if (!universo) return null
        return {
          id: `universe-${id}`,
          type: 'universe',
          props: {
            ...prepararPropsUniverso(universo, obras),
            to: `/universe/${universo.slug}`
          }
        }
      }

      const obra = buscarObraPorID(obras, id)
      if (!obra) return null
      return {
        id: `work-${id}`,
        type: 'work',
        props: {
          title: obra.title,
          format: TIPOS[obra.format] ?? obra.format,
          year: obra.year,
          cover: obra.cover ?? null,
          to: `/work/${obra.id}`
        }
      }
    })
    .filter(Boolean)
}

/**
 * Popular Universes: tarjetas grandes (FeaturedUniverse) de los universos
 * indicados, en el formato de SectionHeading.
 */
export function prepararUniversosPopulares(ids, universos, obras) {
  return ids
    .map((id) => buscarUniversoPorId(universos, id))
    .filter(Boolean)
    .map((universo) => {
      const { formatsCount, cover } = prepararPropsUniverso(universo, obras)
      return {
        id: universo.id,
        type: 'featuredUniverse',
        props: {
          title: universo.title,
          author: universo.author,
          formatsCount,
          genres: universo.genres ?? [],
          cover,
          isFavorite: universo.isFavorite ?? false,
          to: `/universe/${universo.slug}`
        }
      }
    })
}