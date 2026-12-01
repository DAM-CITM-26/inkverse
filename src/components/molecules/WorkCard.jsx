
function WorkCard({ work, index }) {
  return (
    <article className="universe-work-card">

      {/* Número de orden */}
      <span className="universe-work-card__number">
        {index + 1}
      </span>

      {/* Fidelidad de la adaptación */}
      {work.fidelity !== null && (
        <span className="universe-work-card__fidelity">
          {work.fidelity}%
        </span>
      )}

      {/* Título de la obra */}
      <h3 className="universe-work-card__title">
        {work.title}
      </h3>

    </article>
  )
}

export default WorkCard
