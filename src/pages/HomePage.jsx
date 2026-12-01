import Logo from '../components/atoms/Logo'
import HomeHero from '../components/molecules/HomeHero'
import SectionHeading from '../components/navigation/SectionHeading'
import Loading from '../components/molecules/Loading'
import ErrorState from '../components/molecules/ErrorState'
import { useNavigate } from 'react-router-dom'

import LIBRARY from '../data/library.json'
import RESENAS from '../data/resenas.json'
import PROFILE from '../data/profile.json'

import { combinarConBiblioteca } from '../utils/library'

import {
  prepararObrasEnCurso,
  prepararUniversoDestacado
} from '../utils/home'

import { useWorks } from '../hooks/useWorks'
import { useSaga } from '../hooks/useSaga'
import { obtenerObrasEnCurso } from '../utils/obras'

// Universo destacado: por ahora solo se indican el autor y el nombre de la
// saga. Todo lo demás (título, portada, géneros, obras) lo trae la API.
// Está fuera del componente para que sea siempre el mismo objeto.
const UNIVERSO_DESTACADO = {
  autor: 'Suzanne Collins',
  saga: 'The Hunger Games',
}

// Mensaje del ErrorState según el error: 429 = Wikidata pide esperar.
const mensajeDeError = (error) =>
  error.status === 429
    ? 'Too many requests to Wikidata. Wait a minute and try again.'
    : 'Check your connection and try again.'

function HomePage() {
  const navigate = useNavigate()

  // id es el ID de la saga en Wikidata (por ejemplo "Q…").
  const handleNavigate = (id) => {
    navigate(`/universe/${id}`)
  }

  // Continue Reading: las entradas de la biblioteca con progreso (datos del
  // usuario) + los datos de cada obra desde la API (por su ID de Wikidata).
  const entradasEnCurso = obtenerObrasEnCurso(LIBRARY)
  const {
    data: obrasEnCurso,
    loading: cargandoEnCurso,
    error: errorEnCurso,
    retry: reintentarEnCurso
  } = useWorks(entradasEnCurso.map((entrada) => entrada.obraId))

  const continueReading = prepararObrasEnCurso(
    combinarConBiblioteca(entradasEnCurso, obrasEnCurso)
  )

  // Universo destacado: todo desde la API.
  const {
    data: saga,
    loading: cargandoSaga,
    error: errorSaga,
    retry: reintentarSaga
  } = useSaga(UNIVERSO_DESTACADO)

  const featuredUniverses = saga
    ? [prepararUniversoDestacado(saga, PROFILE.favoriteUniverses)]
    : []

  return (
    <main className="home">

      <header className="home__header">
        <Logo />
      </header>

      <div className="home__content">

        <HomeHero
          title="What will you read or watch next?"
          subtitle="Pick up where you left off, or find your next favourite."
        />

        {/* Obras que el usuario está leyendo o viendo */}
        {cargandoEnCurso && <Loading message="Loading your works..." />}

        {errorEnCurso && (
          <ErrorState
            title="Couldn't load your works"
            message={mensajeDeError(errorEnCurso)}
            onRetry={reintentarEnCurso}
          />
        )}

        <SectionHeading
          title="Continue Reading"
          data={continueReading}
        />

        {/* Universo destacado: carga, error o tarjeta */}
        {cargandoSaga && <Loading message="Loading featured universe..." />}

        {errorSaga && (
          <ErrorState
            title="Couldn't load the featured universe"
            message={mensajeDeError(errorSaga)}
            onRetry={reintentarSaga}
          />
        )}

        <SectionHeading
          title="Featured Universe"
          data={featuredUniverses}
          onNavigate={handleNavigate}
        />

        {/* Reseñas de la comunidad */}
        <SectionHeading
          title="Reviews"
          data={RESENAS}
        />

      </div>
    </main>
  )
}

export default HomePage