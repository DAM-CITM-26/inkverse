import { obtenerRutaImagen } from '../../utils/assets'
import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'

function StatusCard({ title, type, progress, cover, to }) {
  return (
    <Link
      className="card"
      to={to}
      aria-label={`Open ${title}`}
    >
      <div
        className="card__thumbnail"
        style={cover ? { backgroundImage: `url(${obtenerRutaImagen(cover)})` } : undefined}
      />

      <div className="card__content">
        <h3 className="card__title">{title}</h3>

        <div className="card__metadata">
          <span>{type}</span>
          <span>·</span>
          <span>In progress</span>
          <span>·</span>
          <span>{progress}%</span>
        </div>
      </div>

      <ChevronRight className="card__chevron" size={16} />
    </Link>
  )
}

export default StatusCard
