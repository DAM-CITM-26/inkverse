
import { Link } from "react-router-dom"

// Construye la ruta de detalle a partir del identificador externo disponible.
// Se utiliza el mismo formato que en rutaObraExterna() de discover.js.
function obtenerRutaObra(work) {
  const ids = work.externalIds ?? {}

  if (ids.openLibrary) return `/work/ol-${ids.openLibrary}`
  if (ids.wikidata) return `/work/wd-${ids.wikidata}`
  if (ids.tvmaze) return `/work/tvmaze-${ids.tvmaze}`

  return null
}

function WorkCard({ work, index }) {
  const ruta = obtenerRutaObra(work)

  // Contenido de la tarjeta, compartido tanto por la versión enlazada
  // como por la versión estática.
  const contenido = (
    <>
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

      <h3 className="universe-work-card__title">
        {work.title}
      </h3>
    </>
  )

  // Si no hay identificador externo, mostramos la tarjeta sin enlace.
  if (!ruta) {
    return (
      <article className="universe-work-card">
        {contenido}
      </article>
    )
  }

  // Si hay identificador, toda la tarjeta lleva a WorkPage.
  return (
    <Link
      className="universe-work-card"
      to={ruta}
      aria-label={`Ver detalles de ${work.title}`}
    >
      {contenido}
    </Link>
  )
}

export default WorkCard
