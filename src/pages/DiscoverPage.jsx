import { useSearchParams } from 'react-router-dom'
import './DiscoverPage.css'

import SearchBar from '../components/molecules/SearchBar'
import UniverseCard from '../components/molecules/UniverseCard'
import WorkResultCard from '../components/molecules/WorkResultCard'
import Loading from '../components/molecules/Loading'
import ErrorState from '../components/molecules/ErrorState'
import EmptyState from '../components/molecules/EmptyState'
import EditorialBanner from '../components/molecules/EditorialBanner'
import SectionHeading from '../components/navigation/SectionHeading'

import UNIVERSOS from '../data/universos.json'
import OBRAS from '../data/obras.json'
import LIBRARY from '../data/library.json'
import DISCOVER from '../data/discover.json'

import { useSearch } from '../hooks/useSearch'
import { useWorks } from '../hooks/useWorks'
import {
  buscarUniversos,
  prepararResultadosObras,
  textoResultados,
  obtenerIdsObrasDiscover,
  prepararBanner,
  prepararTrending,
  prepararUniversosPopulares
} from '../utils/discover'

// Qué se muestra en Discovery lo decide discover.json (IDs de Wikidata y
// sagas); los datos de cada obra y universo vienen de la API.
const IDS_OBRAS = obtenerIdsObrasDiscover(DISCOVER)
const POPULARES = prepararUniversosPopulares(DISCOVER.popularUniverses)

// Pantalla Discovery (Figma: DISCOVERY y Discover Search).
// - Sin término: banner editorial, Trending in Inkverse y Popular Universes,
//   con datos de la API (useWorks para las obras, useSaga para los universos).
// - Con término: resultados de la búsqueda.
//   · Universos: los de la app que coinciden con el término (al momento).
//   · Obras: libros, películas y series de las APIs (useSearch, con debounce).
function DiscoverPage() {
  // El término se guarda en la URL (/discover?q=dune). Así, al volver atrás
  // desde un universo, la búsqueda sigue escrita.
  const [searchParams, setSearchParams] = useSearchParams()
  const termino = searchParams.get('q') ?? ''

  const cambiarTermino = (valor) => {
    setSearchParams(valor ? { q: valor } : {}, { replace: true })
  }

  const { results, loading, error, empty, retry } = useSearch(termino)

  const universos = buscarUniversos(UNIVERSOS, OBRAS, termino)
  const obras = prepararResultadosObras(results)
  const total = universos.length + obras.length

  const hayTermino = termino.trim() !== ''
  const sinResultados = empty && universos.length === 0

  // Obras del banner y de Trending: una sola petición a la API.
  const {
    data: obrasDiscover,
    loading: cargandoObras,
    error: errorObras,
    retry: reintentarObras
  } = useWorks(IDS_OBRAS)

  const banner = prepararBanner(DISCOVER.banner, obrasDiscover, LIBRARY)
  const trending = prepararTrending(DISCOVER.trending, obrasDiscover)

  return (
    <main className="discover-page">

      {/* Cabecera fija: barra de búsqueda y número de resultados */}
      <header className="discover-page__header">
        <SearchBar
          value={termino}
          onChange={cambiarTermino}
          onCancel={() => cambiarTermino('')}
        />

        {hayTermino && !loading && total > 0 && (
          <p className="discover-page__count">{textoResultados(total)}</p>
        )}
      </header>

      {/* Sin término: secciones de Discovery */}
      {!hayTermino && (
        <div className="discover-page__content">
          <EditorialBanner {...banner} loading={cargandoObras} />

          {errorObras && (
            <ErrorState
              title="Couldn't load these works"
              message={
                errorObras.status === 429
                  ? 'Too many requests. Wait a minute and try again.'
                  : 'Check your connection and try again.'
              }
              onRetry={reintentarObras}
            />
          )}

          <SectionHeading title="Trending in Inkverse" data={trending} />
          <SectionHeading title="Popular Universes" data={POPULARES} />
        </div>
      )}

      {/* Resultados: primero los universos y después las obras */}
      {hayTermino && total > 0 && (
        <ul className="discover-page__results">
          {universos.map((universo) => (
            <li key={`universo-${universo.id}`}>
              <UniverseCard {...universo.props} />
            </li>
          ))}

          {obras.map((obra) => (
            <li key={obra.key}>
              <WorkResultCard
                title={obra.title}
                format={obra.format}
                year={obra.year}
                cover={obra.cover}
                to={obra.to}
              />
            </li>
          ))}
        </ul>
      )}

      {hayTermino && loading && <Loading message="Searching..." />}

      {hayTermino && error && (
        <ErrorState
          title="Couldn't complete the search"
          message={
            error.status === 429
              ? 'Too many requests. Wait a minute and try again.'
              : 'Check your connection and try again.'
          }
          onRetry={retry}
        />
      )}

      {hayTermino && sinResultados && (
        <EmptyState
          title="No results"
          message={`We couldn't find anything for "${termino.trim()}".`}
        />
      )}

    </main>
  )
}

export default DiscoverPage