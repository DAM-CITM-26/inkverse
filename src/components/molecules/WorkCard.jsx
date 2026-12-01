
function WorkCard({ work, index, showFidelity = true }) {
  return (
    <article className="universe-work-card">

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
