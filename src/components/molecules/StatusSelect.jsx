import { useId } from 'react'
import { libraryStatuses } from '../../context/LibraryContext'
import './StatusSelect.css'

// Desplegable de estado de la biblioteca. Es un <select> nativo: ya trae
// teclado, lector de pantalla y el selector del móvil.
// onRemove es opcional: si se pasa, aparece el botón para quitar la obra
// de la biblioteca (solo tiene sentido cuando la obra ya está en ella).
function StatusSelect({ value, onChange, onRemove, label = 'Set status to' }) {
  const id = useId()

  return (
    <div className="status-select">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
        <option value="" disabled>Select status</option>
        {libraryStatuses.map((status) => (
          <option key={status} value={status}>{status}</option>
        ))}
      </select>
      {onRemove && (
        <button type="button" className="status-select__remove" onClick={onRemove}>
          Remove from library
        </button>
      )}
    </div>
  )
}

export default StatusSelect
