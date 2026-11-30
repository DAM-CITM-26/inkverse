
import { LoaderCircle } from 'lucide-react'
import './Loading.css'

// Componente reutilizable para indicar que los datos se están cargando.
// El mensaje es configurable y tiene un valor por defecto.
function Loading({ message = 'Loading...' }) {
  return (
    <div className="loading-state" role="status" aria-live="polite">

      {/* Icono animado que indica visualmente la carga */}
      <LoaderCircle className="loading-state__icon" size={32} />

      {/* Mensaje informativo para el usuario */}
      <p className="loading-state__message">{message}</p>

    </div>
  )
}

export default Loading
