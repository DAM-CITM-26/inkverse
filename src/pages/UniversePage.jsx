
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import styles from './UniversePage.module.css'

import WorkCard from '../components/molecules/WorkCard'
import FilterChip from '../components/atoms/FilterChip'
import EmptyState from '../components/molecules/EmptyState'
import ErrorState from '../components/molecules/ErrorState'
import Loading from '../components/molecules/Loading'

import {
  resolverParametrosSaga,
  prepararDatosUniverso,
} from '../utils/universos'

import { useSaga } from '../hooks/useSaga'
import universos from '../data/universos.json'

function UniversePage() {
  // App.jsx define la ruta como /universe/:slug.
  const { slug } = useParams()

  // Resolver el universo local y los parámetros necesarios para useSaga.
  const {
    universoLocal,
    parametrosSaga,
  } = resolverParametrosSaga(slug, universos)

  // Estados de los controles de visualización.
  const [format, setFormat] = useState('all')
  const [route, setRoute] = useState('sequential')
  const [isRouteOpen, setIsRouteOpen] = useState(false)

  // Obtener los datos de la saga mediante la API.
  const {
    data: saga,
    loading,
    error,
    notFound,
    retry,
  } = useSaga(parametrosSaga)

  // Estado de carga.
  if (loading) {
    return (
      <main className={styles.page}>
        <Loading message="Loading universe..." />
      </main>
    )
  }

  // Estado de error de conexión o de API.
  if (error) {
    return (
      <main className={styles.page}>
        <ErrorState
          title="Couldn't load this universe"
          message="Check your connection and try again."
          onRetry={retry}
        />
      </main>
    )
  }

  // Estado de universo inexistente.
  if (notFound || !saga) {
    return (
      <main className={styles.page}>
        <ErrorState
          title="Universe not found"
          message="The universe you are looking for does not exist."
        />
      </main>
    )
  }

  // Usar los datos locales si Wikidata no devuelve título o autor.
  const universeTitle = universoLocal?.title || saga.title || 'Unknown universe'
  const universeAuthor = universoLocal?.author || saga.author || ''

  // Obtener las obras de la saga.
  const works = saga.obras || []

  // Preparar los datos para mostrarlos según el formato seleccionado.
  const {
    booksCount,
    moviesCount,
    secuenciasFiltradas,
    obrasSinPosicion,
    obrasEnCiclos,
    sortedWorks,
  } = prepararDatosUniverso(
    works,
    saga.rutas,
    format
  )

  // Nombres de las rutas.
  const routeLabels = {
    sequential: 'Sequential',
    published: 'Published',
  }

  return (
    <main className={styles.page}>

      {/* Cabecera del universo */}
      <header className="universe-header">
        <h1>{universeTitle}</h1>
        {universeAuthor && <p>{universeAuthor}</p>}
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
        </div>

        {/* Ruta secuencial */}
        {route === 'sequential' && (
          <div className="universe-sequential">

            {/* Secuencias confirmadas */}
            {secuenciasFiltradas.map((secuencia, index) => (
              <section
                className="universe-sequence"
                key={`sequence-${index}`}
              >
                <h2>
                  {secuenciasFiltradas.length > 1
                    ? `Sequence ${index + 1}`
                    : 'Sequential order'}
                </h2>

                <div className="universe-grid">
                  {secuencia.obras.map((work, workIndex) => (
                    <WorkCard
                      key={work.id}
                      work={work}
                      index={workIndex}
                    />
                  ))}
                </div>
              </section>
            ))}

            {/* Obras sin posición confirmada */}
            {obrasSinPosicion.length > 0 && (
              <section className="universe-unpositioned">
                <div className="universe-section-heading">
                  <h2>Without confirmed order</h2>

                  <p>
                    These works have no verified sequential
                    relationship with the other works.
                  </p>
                </div>

                <div className="universe-grid">
                  {obrasSinPosicion.map((work, index) => (
                    <WorkCard
                      key={work.id}
                      work={work}
                      index={index}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Obras pertenecientes a ciclos */}
            {obrasEnCiclos.length > 0 && (
              <section className="universe-cycles">
                <div className="universe-section-heading">
                  <h2>Sequences with conflicting relationships</h2>

                  <p>
                    Wikidata contains conflicting sequential
                    relationships for these works, so their order
                    cannot be confirmed.
                  </p>
                </div>

                <div className="universe-grid">
                  {obrasEnCiclos.map((work, index) => (
                    <WorkCard
                      key={work.id}
                      work={work}
                      index={index}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Estado vacío */}
            {secuenciasFiltradas.length === 0 &&
              obrasSinPosicion.length === 0 &&
              obrasEnCiclos.length === 0 && (
                <EmptyState
                  title="No works found"
                  message="There are no works available in this format."
                />
              )}
          </div>
        )}

        {/* Ruta Published */}
        {route === 'published' && (
          sortedWorks.length > 0 ? (
            <div className="universe-grid">
              {sortedWorks.map((work, index) => (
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
          )
        )}

      </section>
    </main>
  )
}

export default UniversePage
