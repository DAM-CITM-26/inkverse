import { Link } from 'react-router-dom'
import WorkCard from './WorkCard'

// Banner editorial de Discovery (Figma: Hero collection).
// Un título, una descripción y tres obras; cada obra enlaza a su página.
// Las portadas reutilizan WorkCard (los mismos estilos que en Universe).
function EditorialBanner({ title, description, works = [] }) {
  return (
    <section className="editorial-banner" aria-label={title}>

      <div className="editorial-banner__copy">
        <h2 className="editorial-banner__title">{title}</h2>
        <p className="editorial-banner__description">{description}</p>
      </div>

      <div className="editorial-banner__works">
        {works.map((work, index) => (
          <Link
            key={work.id}
            to={`/work/${work.id}`}
            className="editorial-banner__work"
            aria-label={`Open ${work.title}`}
          >
            <WorkCard work={work} index={index} />
          </Link>
        ))}
      </div>

    </section>
  )
}

export default EditorialBanner