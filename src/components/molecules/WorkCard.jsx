
function WorkCard({ work, index, showFidelity = true }) {
  return (
    <article className="universe-work-card">

      {/* Portada de la API (Wikipedia). Si no hay, no se pinta nada. */}
      {work.cover && (
        <img
          className="universe-work-card__cover"
          src={work.cover}
          alt={work.title}
          loading="lazy"
        />
      )}

      <span className="universe-work-card__number">
        {index + 1}
      </span>

      {showFidelity && work.fidelity !== null && (
        <span className="universe-work-card__fidelity">
          {work.fidelity}%
        </span>
      )}

      <h3 className="universe-work-card__title">
        {work.title}
      </h3>

    </article>
  )
}

export default WorkCard
