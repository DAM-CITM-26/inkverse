
import { useState } from 'react'
import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import './UniversePage.css'

import UNIVERSOS from '../data/universos.json'
import OBRAS from '../data/obras.json'

import WorkCard from '../components/molecules/WorkCard'
import FilterChip from '../components/atoms/FilterChip'
import ErrorState from '../components/molecules/ErrorState'
import EmptyState from '../components/molecules/EmptyState'

// Importamos las funciones para obtener y filtrar las obras del universo.
import {
  obtenerObrasPorUniverso,
  contarObrasPorFormato,
  filtrarObrasPorFormato
} from '../utils/universos'

import { useWorks } from '../hooks/useWorks'

function UniversePage() {
  const { id } = useParams()
  const universeId = Number(id)

  const [format, setFormat] = useState('all')

  // Buscamos el universo seleccionado a partir de su ID.
  const universe = UNIVERSOS.find(
    (universo) => universo.id === universeId
  )

  // Los hooks van antes de cualquier return (regla de React).
  // Si el universo no existe, pedimos una lista vacía.
  const idsUniverso = universe
    ? obtenerObrasPorUniverso(universe, OBRAS).map((obra) => obra.id)
    : []
  const { data: works } = useWorks(idsUniverso)

  useEffect(() => {
    if (!import.meta.env.DEV) return
    console.groupCollapsed(`🧩 Universo ${id}: obras que reciben las WorkCard`)
    console.table(works)
    console.groupEnd()
  }, [id, works])

  // Si el universo no existe, mostramos un error 404.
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

  // Contamos los libros y las películas del universo.
  const booksCount = contarObrasPorFormato(works, 'Libro')
  const moviesCount = contarObrasPorFormato(works, 'Película')

  // Filtramos las obras según el formato seleccionado.
  const filteredWorks = filtrarObrasPorFormato(works, format)

  return (
    <main className="universe-page">

      {/* Información principal del universo */}
      <header className="universe-header">
        <h1>{universe.title}</h1>
        <p>{universe.author}</p>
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
