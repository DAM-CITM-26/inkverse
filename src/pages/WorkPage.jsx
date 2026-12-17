
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import './WorkPage.css'
import { useWorkDetail } from '../hooks/useWorkDetail'
import { useLibrary } from '../hooks/useLibrary'
import StatusSelect from '../components/molecules/StatusSelect'
import { describirEstado, idBibliotecaDesdeRuta, obraTerminada } from '../utils/library'
import RESENAS from '../data/resenas.json'
import OBRAS from '../data/obras.json'
import { obtenerResenasDeObra } from '../utils/resenas'
import ReviewCard from '../components/molecules/ReviewCard'
import EmptyState from '../components/molecules/EmptyState'

function WorkPage() {
  // useParams obtiene el identificador de la obra desde la URL (/work/:id).
  // useNavigate permite volver a la pantalla anterior sin fijar una ruta concreta.
  const { id } = useParams()
  const navigate = useNavigate()
  const { getWorkEntry, changeWorkState, deleteWork } = useLibrary()
  // La biblioteca guarda las obras de Wikidata por su ID sin prefijo.
  const obraId = idBibliotecaDesdeRuta(id)

  // Reseñas de la comunidad para esta obra (de resenas.json).
  // obraId es el ID de Wikidata sin prefijo, por ejemplo "Q574583".
  const resenasObra = obtenerResenasDeObra(RESENAS, OBRAS, obraId)

  // Controla si la descripción se muestra completa o limitada a dos líneas.
  const [descripcionExpandida, setDescripcionExpandida] = useState(false)

  // El hook se encarga de pedir los datos a la API y gestionar carga, errores
  // y obras no encontradas. El componente solo necesita consumir ese resultado.
  const {
    data: obra,
    loading,
    error,
    notFound,
    retry,
  } = useWorkDetail(id)

  // Mientras llega la respuesta, mostramos un estado de carga.
  // Evita mostrar temporalmente una pantalla de obra no encontrada.
  if (loading) {
    return (
      <main className="work-page">
        <p>Loading work...</p>
      </main>
    )
  }

  // Si la petición falla (por ejemplo, por falta de conexión o un error HTTP),
  // mostramos el mensaje y permitimos volver a intentarlo.
  if (error) {
    return (
      <main className="work-page">
        <h1>Something went wrong</h1>
        <p>{error.message}</p>

        <button type="button" onClick={retry}>
          Try again
        </button>

        <button type="button" onClick={() => navigate(-1)}>
          Go back
        </button>
      </main>
    )
  }

  // Si la API no devuelve una obra válida, mostramos un estado de no encontrada.
  // También cubre el caso en que la URL no contiene un identificador válido.
  if (notFound || !obra) {
    return (
      <main className="work-page">
        <h1>Work not found</h1>
        <p>We couldn't find this work.</p>

        <button type="button" onClick={() => navigate(-1)}>
          Go back
        </button>
      </main>
    )
  }

  // Entrada de la obra en la biblioteca (null si todavía no se ha añadido).
  // Se consulta aquí, con la obra ya cargada, porque la biblioteca puede
  // guardarla con otro de sus ids (Q..., ol-..., tvmaze-...).
  const entrada = getWorkEntry(obraId, obra)

  // Si el usuario no ha terminado la obra, se ocultan las reseñas con spoilers.
  const ocultarSpoilers = !obraTerminada(entrada)

  // Aviso que se muestra sobre las reseñas con spoilers mientras no la termines.
  const avisoSpoiler = "You haven't finished this work yet. This review contains spoilers."
  
  return (
    // data-work-id conserva el identificador en el HTML.
    // Puede ser útil para depuración o para localizar esta pantalla en tests.
    <main className="work-page" data-work-id={id}>
      {/* Botón para volver a la pantalla desde la que se abrió la obra. */}
      <button
        type="button"
        className="work-page__back"
        onClick={() => navigate(-1)}
        aria-label="Go back"
      >
        <ArrowLeft size={24} />
      </button>

      {/* Cabecera con los datos principales que devuelve la API. */}
      <section className="work-page__header">
        <div className="work-page__main-info">
          {/* Si existe una URL de portada, mostramos la imagen.
              Si no existe, mantenemos un contenedor para no romper el diseño. */}
          {obra.cover ? (
            <img
              className="work-page__cover"
              src={obra.cover}
              alt={`Cover of ${obra.title}`}
            />
          ) : (
            <div
              className="work-page__cover"
              role="img"
              aria-label="Cover unavailable"
            />
          )}

          <div className="work-page__details">
            {/* ?? proporciona un texto alternativo cuando la API no tiene título. */}
            <h1 className="work-page__title">
              {obra.title ?? 'Untitled work'}
            </h1>

            {/* El dato que identifica al creador depende del formato:
                las películas muestran director y los demás formatos, autor.
                Se comprueba antes si existe algún nombre para no pintar un párrafo vacío. */}
            {(obra.author || obra.authors?.length || obra.director || obra.directors?.length) && (
              <p className="work-page__creator">
                {obra.format === "Película"
                  ? (obra.directors?.join(", ") || obra.director)
                  : (obra.authors?.join(", ") || obra.author)}
              </p>
            )}

            {/* El año es opcional: solo añadimos el separador y el año si existe. */}
            <p className="work-page__metadata">
              {obra.format ?? 'Unknown format'}
              {obra.year ? ` · ${obra.year}` : ''}
            </p>
          </div>
        </div>

        {/* La descripción solo aparece cuando la API proporciona contenido.
            El botón permite alternar entre la vista resumida y la completa. */}
        {obra.description && (
          <button
            type="button"
            className={`work-page__description ${
              descripcionExpandida ? "work-page__description--expanded" : ""
            }`}
            onClick={() => setDescripcionExpandida(!descripcionExpandida)}
            aria-expanded={descripcionExpandida}
          >
            <span className="work-page__description-text">
              {obra.description}
            </span>
          </button>
        )}

        <div className="work-page__metadata-row">
          {/* Mostramos como máximo tres géneros para evitar que ocupen
              demasiado espacio en la cabecera. Si no hay géneros, no mostramos nada. */}
          {obra.genres?.length > 0 && (
            <span className="work-page__genres">
              {obra.genres.slice(0, 3).join(" · ")}
            </span>
          )}

          {/* Estos elementos son marcadores visuales: su funcionalidad
              se implementará en tareas posteriores. */}
          <span className="work-page__rating-placeholder">
            Your rating
          </span>

        </div>
      </section>

      {/* Estado de la obra en la biblioteca del usuario. */}
      <section className="work-page__status">
        <StatusSelect
          value={entrada?.status ?? null}
          onChange={(status) => changeWorkState(obraId, status, obra)}
          onRemove={entrada ? () => deleteWork(obraId, obra) : undefined}
        />

        {/* Explica el estado según el formato (leer/ver) y el progreso. */}
        <p className="work-page__status-hint">
          {describirEstado(entrada?.status ?? null, obra.format, entrada?.progress)}
        </p>
      </section>

      {/* Espacio reservado para mostrar el universo al que pertenece la obra.
          De momento contiene datos de ejemplo, no información de la API. */}
      <section className="work-page__universe">
        <div className="work-page__universe-cover" />

        <div className="work-page__universe-info">
          <h2>Universe</h2>
          <p>Universe · Number of works · Formats</p>
        </div>
      </section>

      {/* Reseñas de la comunidad para esta obra (resenas.json). */}
      <section className="work-page__section">
        <div className="work-page__section-heading">
          <h2>Reviews</h2>
          <span className="work-page__section-score">—</span>
        </div>

        {/* Si la obra no tiene reseñas, mostramos un estado vacío.
            Si tiene, una ReviewCard por cada reseña.
            .reviews-list ya existe en index.css (columna con separación). */}
        {resenasObra.length === 0 ? (
          <EmptyState
            title="No reviews yet"
            message="Nobody has reviewed this work yet."
          />
        ) : (
          <div className="reviews-list">
            {resenasObra.map((resena) => (
              <ReviewCard
                key={resena.id}
                username={resena.props.username ?? 'Anonymous reader'}
                userImage={resena.props.userImage}
                rating={resena.props.rating}
                text={resena.props.text}
                spoiler={resena.props.spoiler}
                spoilerText={resena.props.spoilerText}
                hideSpoilers={ocultarSpoilers}
                spoilerWarning={avisoSpoiler}
              />
            ))}
          </div>
        )}
      </section>

      {/* Espacio reservado para futuras pestañas de información adicional. */}
      <section className="work-page__section">
        <h2>More information</h2>

        <div className="work-page__tabs">
          <span className="work-page__tab">Details</span>
          <span className="work-page__tab">Cast</span>
          <span className="work-page__tab work-page__tab--active">
            Similar
          </span>
        </div>

        <div className="work-page__related-placeholder">
          <div />
          <div />
          <div />
        </div>
      </section>
    </main>
  )
}

export default WorkPage
