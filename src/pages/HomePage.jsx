import Logo from '../components/atoms/Logo'
import HomeHero from '../components/molecules/HomeHero'
import SectionHeading from '../components/navigation/SectionHeading'
import Loading from '../components/molecules/Loading'
import ErrorState from '../components/molecules/ErrorState'

import { useLibrary } from '../hooks/useLibrary'
import RESENAS from '../data/resenas.json'

import { combinarConBiblioteca } from '../utils/library'
import { prepararObrasEnCurso } from '../utils/home'

import { useWorks } from '../hooks/useWorks'
import { obtenerObrasEnCurso } from '../utils/obras'
import styles from './HomePage.module.css'

// Mensaje del ErrorState según el error: 429 = Wikidata pide esperar.
const mensajeDeError = (error) =>
  error.status === 429
    ? 'Too many requests to Wikidata. Wait a minute and try again.'
    : 'Check your connection and try again.'

function HomePage() {
  // Continue Reading: las entradas de la biblioteca con progreso (datos del
  // usuario) + los datos de cada obra desde la API (por su ID de Wikidata).
  const { library } = useLibrary()
  const entradasEnCurso = obtenerObrasEnCurso(library)

  const {
    data: obrasEnCurso,
    loading: cargandoEnCurso,
    error: errorEnCurso,
    retry: reintentarEnCurso
  } = useWorks(entradasEnCurso.map((entrada) => entrada.obraId))

  const continueReading = prepararObrasEnCurso(
    combinarConBiblioteca(entradasEnCurso, obrasEnCurso)
  )

  return (
    <main className={styles.page}>

      <header className={styles.header}>
        <Logo />
      </header>

      <div className={styles.content}>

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
