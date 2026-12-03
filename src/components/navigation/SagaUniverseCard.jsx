import UniverseCard from '../molecules/UniverseCard'
import WorkResultCard from '../molecules/WorkResultCard'
import ErrorState from '../molecules/ErrorState'
import { useSaga } from '../../hooks/useSaga'
import { obtenerFormatos, obtenerPortadaDeSaga } from '../../utils/universos'

// Fila de universo (UniverseCard) con los datos de la API.
// - Con idSaga (ID de Wikidata) pide esa saga exacta.
// - Sin idSaga, la busca por autor y nombre.
// Enlaza a /universe/<ID de Wikidata>: UniversePage carga la saga por ese ID
// (y como ya está en la caché de useSaga, la página aparece al momento).
// Es un componente propio porque un hook no se puede llamar dentro de un .map().
function SagaUniverseCard({ idSaga, autor, saga }) {
  const { data, loading, error, retry } = useSaga(
    idSaga ? { id: idSaga } : { autor, saga }
  )

  // Mientras carga: una fila sin enlace con el nombre del universo.
  if (loading) return <WorkResultCard title={saga} format="Universe" />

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

  // La API respondió pero no encontró la saga: no se muestra.
  if (!data) {
    if (import.meta.env.DEV) {
      console.warn(`Trending: no se ha encontrado la saga "${saga}" (${idSaga ?? autor})`)
    }
    return null
  }

  return (
    <UniverseCard
      title={data.title}
      worksCount={data.obras.length}
      formatsCount={obtenerFormatos(data.obras).length}
      cover={obtenerPortadaDeSaga(data)}
      to={`/universe/${data.id}`}
    />
  )
}

export default SagaUniverseCard