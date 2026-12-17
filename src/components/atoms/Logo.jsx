
import styles from './Logo.module.css'

function Logo() {
  return (
    <div className={styles.container}>
      <img
        className={styles.image}
        src={import.meta.env.BASE_URL + "images/primary-logo.svg"}
        alt="Inkverse"
      />
    </div>
  )
}

export default Logo
