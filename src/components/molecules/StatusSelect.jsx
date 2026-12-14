import { useId } from 'react'
import { libraryStatuses } from '../../context/LibraryContext'
import './StatusSelect.css'

// Desplegable de estado de la biblioteca. Es un <select> nativo: ya trae
// teclado, lector de pantalla y el selector del móvil.
function StatusSelect({ value, onChange, label = 'Set status to' }) {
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
    </div>
  )
}

export default StatusSelect
