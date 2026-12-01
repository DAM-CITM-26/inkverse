
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import './UniversePage.css'

import WorkCard from '../components/molecules/WorkCard'
import FilterChip from '../components/atoms/FilterChip'
import EmptyState from '../components/molecules/EmptyState'
import ErrorState from '../components/molecules/ErrorState'
import Loading from '../components/molecules/Loading'

import {
  contarObrasPorFormato,
  filtrarObrasPorFormato,
  ordenarObrasPorRuta,
} from '../utils/universos'

import { useSaga } from '../hooks/useSaga'

function UniversePage() {
  const { id } = useParams()

  // Estados de los controles
  const [format, setFormat] = useState('all')
  const [route, setRoute] = useState('recommended')
  const [isRouteOpen, setIsRouteOpen] = useState(false)
  const [showFidelity, setShowFidelity] = useState(true)

  // Obtener los datos de la saga mediante la API
  const {
    data: saga,
    loading,
    error,
    notFound,
    retry,
  } = useSaga({ id })

  // Estado de carga
  if (loading) {
    return (
      <main className="universe-page">
        <Loading message="Loading universe..." />
      </main>
    )
  }

  // Estado de error de conexión o de API
  if (error) {
    return (
      <main className="universe-page">
        <ErrorState
          title="Couldn't load this universe"
          message="Check your connection and try again."
          onRetry={retry}
        />
      </main>
    )
  }

  // Estado de universo inexistente
  if (notFound || !saga) {
    return (
      <main className="universe-page">
        <ErrorState
          title="Universe not found"
          message="The universe you are looking for does not exist."
        />
      </main>
    )
  }

  // Obtener las obras de la saga
  const works = saga.obras || []

  // Contar libros y películas
  const booksCount = contarObrasPorFormato(works, 'Libro')
  const moviesCount = contarObrasPorFormato(works, 'Película')

  // Filtrar obras por formato
  const filteredWorks = filtrarObrasPorFormato(works, format)

  // Ordenar las obras según la Route seleccionada
  const sortedWorks = ordenarObrasPorRuta(filteredWorks, route)

  // Nombres de las rutas
  const routeLabels = {
    recommended: 'Recommended',
    published: 'Published',
    chronological: 'Chronological',
  }

  return (
    <main className="universe-page">

      {/* Cabecera del universo */}
      <header className="universe-header">
        <h1>{saga.title}</h1>
        <p>{saga.author}</p>
      </header>

      <section className="universe-content">

        {/* Filtros por formato */}
        <div className="universe-filters">
          <FilterChip
            label="All"
            active={format === 'all'}
            onClick={() => setFormat('all')}
          />

          <FilterChip
            label={`${booksCount} books`}
            active={format === 'book'}
            onClick={() => setFormat('book')}
          />

          <FilterChip
            label={`${moviesCount} movies`}
            active={format === 'movie'}
            onClick={() => setFormat('movie')}
          />
        </div>

        {/* Opciones de visualización */}
        <div className="universe-options">

          {/* Selector de Route */}
          <div className="universe-route">
            <span className="universe-route__label">
              Route
            </span>

            <div className="universe-route__dropdown">
              <button
                type="button"
                className={`universe-route__trigger universe-route__trigger--${route}`}
                onClick={() => setIsRouteOpen(!isRouteOpen)}
                aria-expanded={isRouteOpen}
                aria-haspopup="true"
              >
                <span>{routeLabels[route]}</span>

                <ChevronDown
                  size={16}
                  className={`universe-route__chevron ${
                    isRouteOpen ? 'is-open' : ''
                  }`}
                />
              </button>

              {isRouteOpen && (
                <div className="universe-route__menu">
                  {Object.entries(routeLabels).map(
                    ([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        className={`universe-route__option universe-route__option--${value} ${
                          route === value ? 'is-selected' : ''
                        }`}
                        onClick={() => {
                          setRoute(value)
                          setIsRouteOpen(false)
                        }}
                      >
                        {label}
                      </button>
                    )
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Toggle de Fidelity */}
          <label className="universe-fidelity">
            <span className="universe-fidelity__label">
              Fidelity
            </span>

            <input
              type="checkbox"
              className="universe-fidelity__input"
              checked={showFidelity}
              onChange={(event) =>
                setShowFidelity(event.target.checked)
              }
            />

            <span className="universe-fidelity__switch" />
          </label>
        </div>

        {/* Rejilla de obras */}
        {sortedWorks.length > 0 ? (
          <div className="universe-grid">
            {sortedWorks.map((work, index) => (
              <WorkCard
                key={work.id}
                work={work}
                index={index}
                showFidelity={showFidelity}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No works found"
            message="There are no works available in this format."
          />
        )}

      </section>
    </main>
  )
}

export default UniversePage
