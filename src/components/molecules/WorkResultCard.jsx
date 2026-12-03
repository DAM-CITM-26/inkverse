// Fila de una obra en los resultados de búsqueda (Figma: Work card).
// Usa los mismos estilos .card que UniverseCard y StatusCard.
// Es un <article> y no un botón porque todavía no hay página de detalle
// de obra a la que navegar.
function WorkResultCard({ title, format, year, cover }) {
  return (
    <article className="card card--static">
      <div
        className="card__thumbnail"
        style={cover ? { backgroundImage: `url("${cover}")` } : undefined}
      />

      <div className="card__content">
        <h3 className="card__title">{title}</h3>

        {/* "Book · 1997", sin el punto si falta alguno de los dos */}
        <div className="card__metadata">
          {format && <span>{format}</span>}
          {format && year && <span aria-hidden="true">·</span>}
          {year && <span>{year}</span>}
        </div>
      </div>
    </article>
  )
}

export default WorkResultCard