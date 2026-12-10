
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import './WorkPage.css'
import { useWorkDetail } from '../hooks/useWorkDetail'

function WorkPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [descripcionExpandida, setDescripcionExpandida] = useState(false)
  const {
    data: obra,
    loading,
    error,
    notFound,
    retry,
} = useWorkDetail(id)

if (loading) {
  return (
    <main className="work-page">
      <p>Loading work...</p>
    </main>
  )
}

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
  return (
    <main className="work-page" data-work-id={id}>
      {/* Botón para volver */}
      <button
        type="button"
        className="work-page__back"
        onClick={() => navigate(-1)}
        aria-label="Go back"
      >
        <ArrowLeft size={24} />
      </button>

      {/* Información principal de la obra */}

    <section className="work-page__header">
        <div className="work-page__main-info">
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
            <h1 className="work-page__title">
                {obra.title ?? 'Untitled work'}
            </h1>

            {(obra.author || obra.authors?.length || obra.director || obra.directors?.length) && (
            <p className="work-page__creator">
                {obra.format === "Película"
                ? (obra.directors?.join(", ") || obra.director)
                : (obra.authors?.join(", ") || obra.author)}
            </p>
            )}

            <p className="work-page__metadata">
                {obra.format ?? 'Unknown format'}
                {obra.year ? ` · ${obra.year}` : ''}
            </p>
            </div>
        </div>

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
            {obra.genres?.length > 0 && (
            <span className="work-page__genres">
                {obra.genres.slice(0, 3).join(" · ")}
            </span>
            )}

            <span className="work-page__rating-placeholder">
            Your rating
            </span>

            <span className="work-page__fidelity">
            Fidelity: —
            </span>
        </div>
    </section>

      {/* Selector de estado: se conectará en una tarea posterior */}
      <section className="work-page__status">
        <p>Set status to</p>

        <button
          type="button"
          className="work-page__status-button"
          disabled
        >
          Want
        </button>
      </section>

      {/* Universo al que pertenece la obra */}
      <section className="work-page__universe">
        <div className="work-page__universe-cover" />

        <div className="work-page__universe-info">
          <h2>Universe</h2>
          <p>Universe · Number of works · Formats</p>
        </div>
      </section>

      {/* Espacio reservado para las reseñas */}
      <section className="work-page__section">
        <div className="work-page__section-heading">
          <h2>Reviews</h2>
          <span className="work-page__section-score">—</span>
        </div>

        <div className="work-page__reviews-placeholder">
          Reviews will appear here.
        </div>
      </section>

      {/* Espacio reservado para información adicional */}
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
