import { obtenerRutaImagen } from '../../utils/assets'
import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'

// Degradado de la miniatura cuando no hay portada (o la imagen no carga).
const DEGRADADO = 'linear-gradient(135deg, #52205F 0%, #27122F 100%)'

// "1 work" / "11 works"
const plural = (numero, palabra) => `${numero} ${palabra}${numero === 1 ? '' : 's'}`

// La tarjeta es un enlace a la página del universo (prop "to").
function UniverseCard({ title, worksCount, formatsCount, cover, to }) {
  return (
    <Link
      className="card"
      aria-label={`Open ${title} universe`}
      to={to}
    >
      {/* La portada va encima del degradado: si la imagen no existe,
          se sigue viendo el degradado en lugar de un hueco vacío. */}
      <div
        className="card__thumbnail"
        style={cover ? { backgroundImage: `url("${obtenerRutaImagen(cover)}"), ${DEGRADADO}` } : undefined}
      />

      <div className="card__content">
        <h3 className="card__title">{title}</h3>

        <div className="card__metadata">
          <span>Universe</span>
          <span>·</span>
          <span>{plural(worksCount, 'work')}</span>
          <span>·</span>
          <span>{plural(formatsCount, 'format')}</span>
        </div>
      </div>

      <ChevronRight className="card__chevron" size={16} />
    </Link>
  )
}

export default UniverseCard