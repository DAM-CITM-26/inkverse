import {
  prepararPropsUniverso,
  obtenerFormatos,
  obtenerPortadaDeSaga
} from './universos'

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
 * IDs de Wikidata de todas las obras que Discovery pide a la API (las del
 * banner y las de Trending), para pedirlas de una vez con useWorks.
 */
export function obtenerIdsObrasDiscover(discover) {
  return [
    ...discover.banner.obras,
    ...discover.trending
      .filter((item) => item.type === 'work')
      .map((item) => item.id)
  ]
}

/**
 * Banner editorial: título, descripción y sus obras de la API, en el orden
 * del JSON. La fidelidad es un dato propio de la app: sale de la biblioteca
 * si la obra está en ella; si no, null (y WorkCard no la muestra).
 */
export function prepararBanner(banner, obrasApi, library) {
  return {
    title: banner.title,
    description: banner.description,
    works: banner.obras
      .map((id) => obrasApi.find((obra) => obra.id === id))
      .filter(Boolean)
      .map((obra) => ({
        ...obra,
        fidelity:
          library.find((entrada) => entrada.obraId === obra.id)?.fidelity ?? null
      }))
  }
}

/**
 * Trending in Inkverse: mezcla universos y obras, en el formato de
 * SectionHeading ({ id, type, props }).
 * - Universos: SagaUniverseCard pide sus datos a la API (useSaga).
 * - Obras: se toman de las obras que ya llegaron de la API (useWorks);
 *   las que aún no han llegado no se muestran todavía.
 */
export function prepararTrending(trending, obrasApi) {
  return trending
    .map((item) => {
      if (item.type === 'universe') {
        return {
          id: `saga-${item.saga}`,
          type: 'sagaUniverse',
          props: { idSaga: item.idSaga, autor: item.autor, saga: item.saga }
        }
      }

      const obra = obrasApi.find((o) => o.id === item.id)
      if (!obra) return null
      return {
        id: `work-${obra.id}`,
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
 * Popular Universes: una tarjeta grande (FeaturedUniverse) por saga, en el
 * formato de SectionHeading. SagaFeaturedUniverse pide los datos de cada
 * saga a la API con useSaga.
 */
export function prepararUniversosPopulares(sagas) {
  return sagas.map(({ idSaga, autor, saga }) => ({
    id: `saga-${saga}`,
    type: 'sagaFeatured',
    props: { idSaga, autor, saga }
  }))
}

/**
 * Props de FeaturedUniverse a partir de una saga de la API (useSaga).
 * favoritos: IDs de Wikidata de los universos favoritos del usuario.
 * La tarjeta enlaza a /universe/<ID de Wikidata>.
 */
export function prepararUniversoPopular(saga, favoritos = []) {
  return {
    title: saga.title,
    author: saga.author,
    formatsCount: obtenerFormatos(saga.obras).length,
    genres: saga.genres.slice(0, 3), // como mucho 3 chips
    cover: obtenerPortadaDeSaga(saga),
    isFavorite: favoritos.includes(saga.id),
    to: `/universe/${saga.id}`
  }
}