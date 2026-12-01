
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import './UniversePage.css'

import UNIVERSOS from '../data/universos.json'
import OBRAS from '../data/obras.json'

import WorkCard from '../components/molecules/WorkCard'
import FilterChip from '../components/atoms/FilterChip'
import ErrorState from '../components/molecules/ErrorState'
import EmptyState from '../components/molecules/EmptyState'

import {
  obtenerObrasPorUniverso,
  contarObrasPorFormato,
  filtrarObrasPorFormato,
} from '../utils/universos'

function UniversePage() {
  const { id } = useParams()

  const [format, setFormat] = useState('all')
  const [route, setRoute] = useState('recommended')
  const [isRouteOpen, setIsRouteOpen] = useState(false)
  const [showFidelity, setShowFidelity] = useState(true)

  const universe = UNIVERSOS.find(
    (item) => item.id === Number(id)
  )

  if (!universe) {
    return (
      <main className="universe-page">
        <ErrorState
          title="Universe not found"
          message="The universe you are looking for does not exist."
        />
      </main>
    )
  }

  // Obtener las obras del universo
  const universeWorks = obtenerObrasPorUniverso(universe, OBRAS)

  // Contar libros y películas
  const booksCount = contarObrasPorFormato(universeWorks, 'Libro')
  const moviesCount = contarObrasPorFormato(universeWorks, 'Película')

  // Aplicar filtro de formato
  const filteredWorks = filtrarObrasPorFormato(
    universeWorks,
    format
  )

// Ordenar las obras según la ruta seleccionada
const sortedWorks = [...filteredWorks]

if (route === 'recommended') {
  sortedWorks.sort(
    (a, b) => a.recommendedOrder - b.recommendedOrder
  )
}

if (route === 'published') {
  sortedWorks.sort(
    (a, b) => a.year - b.year
  )
}

if (route === 'chronological') {
  sortedWorks.sort((a, b) => {
    // Primero, orden cronológico de la historia
    const orderDifference =
      a.chronologyOrder - b.chronologyOrder

    if (orderDifference !== 0) {
      return orderDifference
    }

    // Si representan los mismos acontecimientos,
    // mostrar primero el libro y después la película
    if (a.format !== b.format) {
      return a.format === 'Libro' ? -1 : 1
    }

    return a.year - b.year
  })
}

  const routeLabels = {
    recommended: 'Recommended',
    published: 'Published',
    chronological: 'Chronological',
  }

  return (
    <main className="universe-page">
      <header className="universe-header">
        <h1>{universe.title}</h1>
        <p>{universe.author}</p>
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

          {/* Selector de ruta */}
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
                  {Object.entries(routeLabels).map(([value, label]) => (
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
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Interruptor de fidelidad */}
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

        {/* Tarjetas de obras */}
        <div className="universe-grid">
          {sortedWorks.length > 0 ? (
            sortedWorks.map((work, index) => (
              <WorkCard
                key={work.id}
                work={work}
                index={index}
                showFidelity={showFidelity}
              />
            ))
          ) : (
            <EmptyState
              title="No works found"
              message="There are no works available in this format."
            />
          )}
        </div>

      </section>
    </main>
  )
}

export default UniversePage
