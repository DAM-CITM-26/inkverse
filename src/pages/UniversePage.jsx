
import { useState } from 'react'
import { useParams } from 'react-router-dom'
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
  filtrarObrasPorFormato
} from '../utils/universos'

function UniversePage() {
  const { id } = useParams()
  const universeId = Number(id)

  const [format, setFormat] = useState('all')

  // Buscamos el universo seleccionado.
  const universe = UNIVERSOS.find(
    (universo) => universo.id === universeId
  )

  // Comprobamos que el universo existe.
  if (!universe) {
    return (
      <main className="universe-page">
        <ErrorState
          title="Universe not found"
          message="This universe doesn't exist or may have been removed."
        />
      </main>
    )
  }

  // Obtenemos las obras relacionadas con el universo.
  const works = obtenerObrasPorUniverso(universe, OBRAS)

  // Contamos los libros y las películas.
  const booksCount = contarObrasPorFormato(works, 'Libro')
  const moviesCount = contarObrasPorFormato(works, 'Película')

  // Aplicamos el filtro seleccionado.
  const filteredWorks = filtrarObrasPorFormato(works, format)

  return (
    <main className="universe-page">

      {/* Información del universo */}
      <header className="universe-header">
        <h1>{universe.title}</h1>
        <p>{universe.author}</p>
      </header>

      <section className="universe-content">

        {/* Filtros */}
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

        {/* Obras del universo */}
        {filteredWorks.length > 0 ? (
          <div className="universe-grid">
            {filteredWorks.map((work, index) => (
              <WorkCard
                key={work.id}
                work={work}
                index={index}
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
