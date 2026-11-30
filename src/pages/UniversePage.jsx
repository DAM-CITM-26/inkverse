
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import './UniversePage.css'

import UNIVERSOS from '../data/universos.json'
import OBRAS from '../data/obras.json'
import WorkCard from '../components/molecules/WorkCard'
import FilterChip from '../components/atoms/FilterChip'

// Importamos las funciones para obtener y filtrar las obras del universo.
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

  // Si el universo no existe, mostramos un estado específico.
  if (!universe) {
    return (
      <main className="universe-page">
        <p>Universe not found.</p>
      </main>
    )
  }

  // Obtenemos todas las obras de este universo.
  const works = obtenerObrasPorUniverso(universe, OBRAS)

  // Contamos los libros y las películas utilizando las funciones de utils.
  const booksCount = contarObrasPorFormato(works, 'Libro')
  const moviesCount = contarObrasPorFormato(works, 'Película')

  // Filtramos las obras según el formato seleccionado utilizando utils.
  const filteredWorks = filtrarObrasPorFormato(works, format)

  return (
    <main className="universe-page">

      {/* Información del universo */}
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


        {/* Lista de obras */}
        <div className="universe-list">

          {filteredWorks.map((work, index) => (
            <WorkCard
              key={work.id}
              work={work}
              index={index}
            />
          ))}

          {filteredWorks.length === 0 && (
            <p>No works available in this format.</p>
          )}

        </div>

      </section>
    </main>
  )
}

export default UniversePage
