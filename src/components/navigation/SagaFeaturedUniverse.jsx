import FeaturedUniverse from '../molecules/FeaturedUniverse'
import ErrorState from '../molecules/ErrorState'
import { useSaga } from '../../hooks/useSaga'
import { prepararUniversoPopular } from '../../utils/discover'
import PROFILE from '../../data/profile.json'

// Tarjeta grande de universo (FeaturedUniverse) con los datos de la API.
// Antes estaba en Home como "Featured Universe"; ahora es la tarjeta de
// Popular Universes en Discover.
// - Con idSaga (ID de Wikidata) pide esa saga exacta.
// - Sin idSaga, la busca por autor y nombre.
// Es un componente propio porque un hook no se puede llamar dentro de un .map().
function SagaFeaturedUniverse({ idSaga, autor, saga }) {
  const { data, loading, error, retry } = useSaga(
    idSaga ? { id: idSaga } : { autor, saga }
  )

  // Mientras carga: la tarjeta con el nombre y el autor, sin enlace.
  if (loading) {
    return <FeaturedUniverse title={saga} author={autor} formatsCount="–" />
  }

  // Error de la API (tiempo agotado, 429...): se avisa con Retry.
  if (error) {
    return (
      <ErrorState
        title={`Couldn't load ${saga}`}
        message={
          error.status === 429
            ? 'Too many requests. Wait a minute and try again.'
            : 'Check your connection and try again.'
        }
        onRetry={retry}
      />
    )
  }

  // La API respondió pero no encontró la saga: no se muestra la tarjeta.
  if (!data) {
    if (import.meta.env.DEV) {
      console.warn(`Popular Universes: no se ha encontrado la saga "${saga}" (${idSaga ?? autor})`)
    }
    return null
  }

  const universo = prepararUniversoPopular(data, PROFILE.favoriteUniverses)

  return (
    <FeaturedUniverse
      {...universo}
      title={universo.title || saga}
      author={universo.author || autor}
    />
  )
}

export default SagaFeaturedUniverse
