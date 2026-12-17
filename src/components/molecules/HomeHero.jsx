
import styles from './HomeHero.module.css'

export default function HomeHero({ title, subtitle }) {
  return (
    <section className={styles.hero}>
      <h1>{title}</h1>
      <p>{subtitle}</p>
    </section>
  )
}
