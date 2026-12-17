
import { LoaderCircle } from 'lucide-react'
import styles from './Loading.module.css'

// Componente reutilizable para indicar que los datos se están cargando.
// El mensaje es configurable y tiene un valor por defecto.
function Loading({ message = 'Loading...' }) {
  return (
    <div className={styles.container} role="status" aria-live="polite">

      {/* Icono animado que indica visualmente la carga */}
      <LoaderCircle className={styles.icon} size={32} />

      {/* Mensaje informativo para el usuario */}
      <p className={styles.message}>{message}</p>

    </div>
  )
}

export default Loading
