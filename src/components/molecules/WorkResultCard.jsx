import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { obtenerRutaImagen } from '../../utils/assets'

// Fila de una obra (Figma: Work card). Usa los mismos estilos .card que
// UniverseCard y StatusCard.
// Con "to" es un enlace (Link) a la página de la obra; sin "to", una fila
// estática sin efecto al pasar el ratón.
function WorkResultCard({ title, format, year, cover, to }) {
  const contenido = (
    <>
      <div
        className="card__thumbnail"
        style={cover ? { backgroundImage: `url("${obtenerRutaImagen(cover)}")` } : undefined}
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
    </>
  )

  if (!to) {
    return <article className="card card--static">{contenido}</article>
  }

  return (
    <Link className="card" to={to} aria-label={`Open ${title}`}>
      {contenido}
      <ChevronRight className="card__chevron" size={16} />
    </Link>
  )
}

export default WorkResultCard