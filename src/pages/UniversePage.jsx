import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import './UniversePage.css'

import WorkCard from '../components/molecules/WorkCard'
import FilterChip from '../components/atoms/FilterChip'
import ErrorState from '../components/molecules/ErrorState'
import EmptyState from '../components/molecules/EmptyState'
import Loading from '../components/molecules/Loading'

import {
  contarObrasPorFormato,
  filtrarObrasPorFormato
} from '../utils/universos'

import { useSaga } from '../hooks/useSaga'

function UniversePage() {
  // id es el ID de la saga en Wikidata (por ejemplo "Q…").
  const { id } = useParams()

  // Los hooks van antes de cualquier return (regla de React).
  const [format, setFormat] = useState('all')
  const { data: saga, loading, error, notFound, retry } = useSaga({ id })

  // Solo en desarrollo: las obras que reciben las WorkCard.
  useEffect(() => {
    if (!import.meta.env.DEV || !saga) return
    console.groupCollapsed(`🧩 Universo ${saga.title} (${saga.id}): obras que reciben las WorkCard`)
    console.table(saga.obras)
    console.groupEnd()
  }, [saga])

  if (loading) {
    return (
      <main className="universe-page">
        <Loading message="Loading universe..." />
      </main>
    )
  }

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

  if (notFound) {
    return (
      <main className="universe-page">
        <ErrorState
          title="Universe not found"
          message="This universe doesn't exist or may have been removed."
        />
      </main>
    )
  }

  // Todas las obras de la saga, ya ordenadas por año.
  const works = saga.obras

  const booksCount = contarObrasPorFormato(works, 'Libro')
  const moviesCount = contarObrasPorFormato(works, 'Película')
  const filteredWorks = filtrarObrasPorFormato(works, format)

  return (
    <main className="universe-page">

      {/* Información principal del universo */}
      <header className="universe-header">
        <h1>{saga.title}</h1>
        <p>{saga.author}</p>
      </header>

      <section className="universe-content">

        {/* Filtros para seleccionar el formato de las obras */}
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

        {/* Mostramos las obras o el estado vacío si no hay resultados */}
        <div className="universe-list">

          {filteredWorks.length > 0 ? (
            filteredWorks.map((work, index) => (
              <WorkCard
                key={work.id}
                work={work}
                index={index}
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