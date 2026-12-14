
import { useId } from 'react'
import { ChevronDown } from 'lucide-react'
import { libraryStatuses } from '../../context/LibraryContext'
import './StatusSelect.css'

// Desplegable de estado de la biblioteca.
function StatusSelect({ value, onChange, label = 'Set status to' }) {
  const id = useId()

  return (
    <div className="status-select">
      <label htmlFor={id}>{label}</label>

      <div className="status-select__wrapper">
        <select
          id={id}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="" disabled>Select status</option>
          {libraryStatuses.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>

        <ChevronDown
          className="status-select__icon"
          size={14}
          strokeWidth={2}
        />
      </div>
    </div>
  )
}

export default StatusSelect
