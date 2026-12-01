
import { AlertCircle } from 'lucide-react'
import './ErrorState.css'

// Componente reutilizable para mostrar errores.
// Permite personalizar el título, el mensaje y la acción de reintento.
function ErrorState({
  title = 'Something went wrong',
  message = 'An error occurred while loading the content.',
  onRetry
}) {
  return (
    <div className="error-state" role="alert">

      {/* Icono que identifica visualmente el estado de error */}
      <AlertCircle className="error-state__icon" size={32} />

      {/* Título principal del error */}
      <h3 className="error-state__title">{title}</h3>

      {/* Descripción que explica el problema */}
      <p className="error-state__message">{message}</p>

      {/* El botón solo aparece cuando se proporciona una función de reintento */}
      {onRetry && (
        <button
          className="error-state__button"
          type="button"
          onClick={onRetry}
        >
          Retry
        </button>
      )}

    </div>
  )
}

export default ErrorState
