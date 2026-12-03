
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
import universos from '../data/universos.json'

// IDs de Wikidata conocidos para cada universo.
const IDS_SAGAS = {
  LosJuegosDelHambre: 'Q11679',
  HarryPotter: 'Q8337',
  Dune: 'Q6095696',
}

function UniversePage() {
  // App.jsx define la ruta como /universe/:slug.
  const { slug } = useParams()
  const id = slug

  // Buscar el universo local mediante su slug.
  const universoLocal = universos.find(
    (universo) => universo.slug === id
  )

  // Comprobar si la URL contiene un ID de Wikidata.
  const esIdWikidata = /^Q\d+$/.test(id ?? '')

  // Buscar si el universo tiene un ID de Wikidata conocido.
  const idWikidataLocal = IDS_SAGAS[id]

  // Preparar los parámetros para obtener la saga.
  const parametrosSaga = esIdWikidata
    ? { id }
    : idWikidataLocal
      ? { id: idWikidataLocal }
      : universoLocal
        ? {
            autor: universoLocal.author,
            saga: universoLocal.title,
          }
        : { id }

  // Estados de los controles.
  const [format, setFormat] = useState('all')
  const [route, setRoute] = useState('sequential')
  const [isRouteOpen, setIsRouteOpen] = useState(false)
  const [showFidelity, setShowFidelity] = useState(true)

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
      <main className="universe-page">
        <Loading message="Loading universe..." />
      </main>
    )
  }

  // Estado de error de conexión o de API.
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

  // Estado de universo inexistente.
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

  // Usar los datos locales si Wikidata no devuelve título o autor.
  const universeTitle = universoLocal?.title || saga.title || 'Unknown universe'
  const universeAuthor = universoLocal?.author || saga.author || ''

  // Obtener las obras y las rutas de la saga.
  const works = saga.obras || []

  const rutas = saga.rutas || {
    secuencias: [],
    sinPosicion: [],
    ciclos: [],
  }

  // Contar libros y películas.
  const booksCount = contarObrasPorFormato(works, 'Libro')
  const moviesCount = contarObrasPorFormato(works, 'Película')

  // Filtrar obras por formato.
  const filteredWorks = filtrarObrasPorFormato(works, format)

  // Nombres de las rutas.
  const routeLabels = {
    sequential: 'Sequential',
    published: 'Published',
  }

  // Filtrar las obras de cada secuencia por formato.
  const secuenciasFiltradas = rutas.secuencias
    .map((secuencia) => ({
      ...secuencia,
      obras: filtrarObrasPorFormato(secuencia.obras, format),
    }))
    .filter((secuencia) => secuencia.obras.length > 0)

  // Obras sin posición secuencial confirmada.
  const obrasSinPosicion = filtrarObrasPorFormato(
    rutas.sinPosicion,
    format
  )

  // Obras que pertenecen a relaciones que forman ciclos.
  const obrasEnCiclos = rutas.ciclos.flatMap((ciclo) =>
    filtrarObrasPorFormato(ciclo.obras, format)
  )

  // Ruta Published: todas las obras ordenadas por fecha.
  const sortedWorks = ordenarObrasPorRuta(
    filteredWorks,
    'published'
  )

  return (
    <main className="universe-page">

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
                      showFidelity={showFidelity}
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
                      showFidelity={showFidelity}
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
                      showFidelity={showFidelity}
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
                  showFidelity={showFidelity}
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
