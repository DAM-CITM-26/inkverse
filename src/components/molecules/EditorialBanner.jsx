import WorkCard from './WorkCard'
import workCardStyles from './WorkCard.module.css'

// Banner editorial de Discovery (Figma: Hero collection).
// Un título, una descripción y tres obras; cada obra enlaza a su página.
// Las portadas reutilizan WorkCard (los mismos estilos que en Universe).
// Mientras las obras llegan de la API (loading) se ven tres huecos vacíos.
function EditorialBanner({ title, description, works = [], loading = false }) {
  return (
    <section className="editorial-banner" aria-label={title}>

      <div className="editorial-banner__copy">
        <h2 className="editorial-banner__title">{title}</h2>
        <p className="editorial-banner__description">{description}</p>
      </div>

      <div className="editorial-banner__works">
        {loading && works.length === 0 && [0, 1, 2].map((hueco) => (
          <div key={hueco} className={workCardStyles.card} aria-hidden="true" />
        ))}

        {works.map((work, index) => (
          <WorkCard key={work.id} work={work} index={index} />
        ))}
      </div>

    </section>
  )
}

export default EditorialBanner
