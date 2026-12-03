
import { ChevronRight } from 'lucide-react'

// Degradado de la miniatura cuando no hay portada (o la imagen no carga).
const DEGRADADO = 'linear-gradient(135deg, #52205F 0%, #27122F 100%)'

// Singular y plural para las obras"
const plural = (numero, palabra) => `${numero} ${palabra}${numero === 1 ? '' : 's'}`

function UniverseCard({ title, worksCount, formatsCount, cover, onClick }) {
  return (
    <button
      className="card"
      type="button"
      onClick={onClick}
      aria-label={`Open ${title} universe`}
    >
      {/* La portada va encima del degradado: si la imagen no existe,
          se sigue viendo el degradado en lugar de un hueco vacío. */}
      <div
        className="card__thumbnail"
        style={cover ? { backgroundImage: `url("${cover}"), ${DEGRADADO}` } : undefined}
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
    </button>
  )
}

export default UniverseCard
