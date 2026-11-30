
function WorkCard({ work, index }) {
  return (
    <article className="universe-card">

      {/* Miniatura de la obra */}
      <div
        className="universe-card__thumbnail"
        style={
          work.cover
            ? { backgroundImage: `url(${work.cover})` }
            : undefined
        }
      />

      {/* Información de la obra */}
      <div className="universe-card__content">

        {/* Mostramos el título de la obra */}
        <h3 className="universe-card__title">
          {work.title}
        </h3>

        {/* Mostramos el número de orden y el año */}
        <div className="universe-card__metadata">
          <span>{index + 1}</span>
          <span>·</span>
          <span>{work.year}</span>
        </div>

      </div>
    </article>
  )
}

export default WorkCard
