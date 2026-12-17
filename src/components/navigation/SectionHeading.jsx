
import StatusCard from '../molecules/StatusCard'
import ReviewCard from '../molecules/ReviewCard'
import FeaturedUniverse from '../molecules/FeaturedUniverse'
import WorkResultCard from '../molecules/WorkResultCard'
import SagaFeaturedUniverse from './SagaFeaturedUniverse'
import SagaUniverseCard from './SagaUniverseCard'
import styles from './SectionHeading.module.css'

// Relacionamos cada tipo de JSON con su componente.
const REGISTRY = {
  continueReading: {
    Component: StatusCard,
    listClass: styles['home-section__list'],
  },

  review: {
    Component: ReviewCard,
    listClass: 'reviews-list',
  },

  featuredUniverse: {
    Component: FeaturedUniverse,
    listClass: styles['home-section__list'],
  },

  work: {
    Component: WorkResultCard,
    listClass: styles['universe-list'],
  },

  // FeaturedUniverse que pide sus datos a la API (props: autor y saga).
  sagaFeatured: {
    Component: SagaFeaturedUniverse,
    listClass: styles['home-section__list'],
  },

  // UniverseCard que pide sus datos a la API (props: idSaga, autor y saga).
  sagaUniverse: {
    Component: SagaUniverseCard,
    listClass: styles['universe-list'],
  },
}

export default function SectionHeading({
  title,
  data = [],
  onNavigate,
}) {

  // Si no hay datos, no mostramos la sección.
  if (data.length === 0) return null

  // Obtenemos la clase CSS según el tipo de tarjeta.
  const listClass =
    REGISTRY[data[0].type]?.listClass ?? styles['home-section__list']

  return (
    <section className="home-section">

      <h2 className="home-section__title">
        {title}
      </h2>

      <div className={listClass}>

        {data.map(({ id, type, props }) => {

          // Buscamos el componente correspondiente al tipo.
          const entry = REGISTRY[type]

          // Si el tipo no existe, no renderizamos nada.
          if (!entry) {
            console.warn(
              `SectionHeading: tipo desconocido "${type}"`
            )
            return null
          }

          const { Component } = entry

          // Renderizamos el componente con sus propiedades.
          return (
            <Component
              key={id}
              id={id}
              onNavigate={onNavigate}
              {...props}
            />
          )
        })}

      </div>
    </section>
  )
}
