
import { Link } from "react-router-dom"
import styles from './WorkCard.module.css'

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
      {/* Portada de la API (Wikipedia). Si no hay, no se pinta nada.
          alt="" porque es decorativa: el título ya aparece debajo. */}
      {work.cover && (
        <img
          className={styles.cover}
          src={work.cover}
          alt=""
        />
      )}

      <span className={styles.number}>
        {index + 1}
      </span>

      <h3 className={styles.title}>
        {/* Si la API no trae título, se muestra un texto para que el enlace tenga nombre. */}
        {work.title ?? 'Untitled work'}
      </h3>
    </>
  )

  // Si no hay identificador externo, mostramos la tarjeta sin enlace.
  if (!ruta) {
    return (
      <article className={styles.card}>
        {contenido}
      </article>
    )
  }

  // Si hay identificador, toda la tarjeta lleva a WorkPage.
  return (
    <Link
      className={styles.card}
      to={ruta}
    >
      {contenido}
    </Link>
  )
}

export default WorkCard
