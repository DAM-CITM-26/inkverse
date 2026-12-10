
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import './WorkPage.css'

function WorkPage() {
  const { id } = useParams()
  const navigate = useNavigate()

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
          <div
            className="work-page__cover"
            aria-label="Work cover placeholder"
          />

          <div className="work-page__details">
            <h1 className="work-page__title">
              Work title
            </h1>

            <p className="work-page__creator">
              Author or director
            </p>

            <p className="work-page__metadata">
              Format · Adaptation · Year
            </p>
          </div>
        </div>

        <div className="work-page__metadata-row">
          <span className="work-page__genres">
            Genre · Genre
          </span>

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
