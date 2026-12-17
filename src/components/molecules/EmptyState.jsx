
import { Inbox } from 'lucide-react'
import styles from './EmptyState.module.css'

// Componente reutilizable para mostrar que no hay contenido disponible.
// Permite personalizar tanto el título como el mensaje.
function EmptyState({
  title = 'Nothing here yet',
  message = 'There is no content to display.',
  children
}) {
  return (
    <div className={styles.container} role="status">

      {/* Icono que representa la ausencia de contenido */}
      <Inbox className={styles.icon} size={32} />

      {/* Título principal del estado vacío */}
      <h3 className={styles.title}>{title}</h3>

      {/* Explicación configurable para cada pantalla */}
      <p className={styles.message}>{message}</p>

      {/* Acción opcional (por ejemplo, un enlace) */}
      {children}

    </div>
  )
}

export default EmptyState
