import Logo from '../components/atoms/Logo'
import HomeHero from '../components/molecules/HomeHero'
import SectionHeading from '../components/navigation/SectionHeading'
import { useNavigate } from 'react-router-dom'

import UNIVERSOS from '../data/universos.json'
import OBRAS from '../data/obras.json'
import RESENAS from '../data/resenas.json'

import {
  prepararObrasEnCurso,
  prepararUniversosDestacados
} from '../utils/home'

import { useWorks } from '../hooks/useWorks'
import { obtenerObrasEnCurso } from '../utils/obras'

function HomePage() {
  const navigate = useNavigate()

  const handleNavigate = (id) => {
    navigate(`/universe/${id}`)
  }

  // Obras que necesita la Home:
  // - las que el usuario tiene en curso (sección Continue Reading),
  // - las de los universos destacados (portada y número de formatos).
  // new Set quita los ids repetidos, así cada obra se pide una sola vez.
  const destacados = UNIVERSOS.filter((universo) => universo.featured)
  const idsHome = [
    ...new Set([
      ...obtenerObrasEnCurso(OBRAS).map((obra) => obra.id),
      ...destacados.flatMap((universo) => universo.obras),
    ]),
  ]

  // Una sola llamada al hook para toda la página.
  // Mientras cargan, o si la API falla, useWorks devuelve las obras locales,
  // así que las secciones se ven desde el principio y las portadas llegan después.
  const { data: obrasHome } = useWorks(idsHome)

  // Preparamos los datos que necesita cada sección con las obras enriquecidas.
  const continueReading = prepararObrasEnCurso(obrasHome)
  const featuredUniverses = prepararUniversosDestacados(UNIVERSOS, obrasHome)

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
        <SectionHeading
          title="Continue Reading"
          data={continueReading}
        />

        {/* Universos destacados */}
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