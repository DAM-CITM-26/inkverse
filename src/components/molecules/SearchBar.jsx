import { Search } from 'lucide-react'

// Barra de búsqueda (Figma: Input/Search bar).
// Es un componente controlado: el texto lo guarda la página que la usa.
// "Cancel" solo aparece cuando hay algo escrito y vacía el campo.
function SearchBar({
  value,
  onChange,
  onCancel,
  placeholder = 'Search books, films, series…'
}) {
  return (
    <div className="search-bar" role="search">
      <label className="search-bar__field">
        <Search className="search-bar__icon" size={16} aria-hidden="true" />
        <input
          className="search-bar__input"
          type="search"
          value={value}
          onChange={(evento) => onChange(evento.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          autoComplete="off"
        />
      </label>

      {value && (
        <button
          className="search-bar__cancel"
          type="button"
          onClick={onCancel}
        >
          Cancel
        </button>
      )}
    </div>
  )
}

export default SearchBar