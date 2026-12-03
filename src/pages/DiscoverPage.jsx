import { useNavigate, useSearchParams } from 'react-router-dom'
import './DiscoverPage.css'

import SearchBar from '../components/molecules/SearchBar'
import UniverseCard from '../components/molecules/UniverseCard'
import WorkResultCard from '../components/molecules/WorkResultCard'
import Loading from '../components/molecules/Loading'
import ErrorState from '../components/molecules/ErrorState'
import EmptyState from '../components/molecules/EmptyState'

import UNIVERSOS from '../data/universos.json'
import OBRAS from '../data/obras.json'

import { useSearch } from '../hooks/useSearch'
import {
  buscarUniversos,
  prepararResultadosObras,
  textoResultados
} from '../utils/discover'

// Pantalla Discover con la búsqueda (Figma: Discover Search).
// - Universos: los de la app que coinciden con el término (al momento).
// - Obras: libros, películas y series de las APIs (useSearch, con debounce).
function DiscoverPage() {
  const navigate = useNavigate()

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

      {/* Sin término todavía */}
      {!hayTermino && (
        <EmptyState
          title="Find your next story"
          message="Search books, films or series by title."
        />
      )}

      {/* Resultados: primero los universos y después las obras */}
      {hayTermino && total > 0 && (
        <ul className="discover-page__results">
          {universos.map((universo) => (
            <li key={`universo-${universo.id}`}>
              <UniverseCard
                {...universo.props}
                onClick={() => navigate(`/universe/${universo.slug}`)}
              />
            </li>
          ))}

          {obras.map((obra) => (
            <li key={obra.key}>
              <WorkResultCard
                title={obra.title}
                format={obra.format}
                year={obra.year}
                cover={obra.cover}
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