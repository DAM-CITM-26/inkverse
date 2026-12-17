
import { Inbox } from 'lucide-react'
import './EmptyState.css'

// Componente reutilizable para mostrar que no hay contenido disponible.
// Permite personalizar tanto el título como el mensaje.
function EmptyState({
  title = 'Nothing here yet',
  message = 'There is no content to display.',
  children
}) {
  return (
    <div className="empty-state" role="status">

      {/* Icono que representa la ausencia de contenido */}
      <Inbox className="empty-state__icon" size={32} />

      {/* Título principal del estado vacío */}
      <h3 className="empty-state__title">{title}</h3>

      {/* Explicación configurable para cada pantalla */}
      <p className="empty-state__message">{message}</p>
      
      {/* Acción opcional (por ejemplo, un enlace) */}
      {children}

    </div>
  )
}

export default EmptyState
