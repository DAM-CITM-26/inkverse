import { libraryStatuses } from "../../context/LibraryContext";

// "All" no es un estado de la biblioteca: es la pestaña que las muestra todas.
const ESTADOS = ["All", ...libraryStatuses];

function StatusTabs({ valor, onCambio, conteos }) {
  return (
    <div className="chips" role="group" aria-label="Filter by status">
      {ESTADOS.map((estado) => (
        <button
          key={estado}
          type="button"
          className={estado === valor ? "chip activo" : "chip"}
          aria-pressed={estado === valor}
          onClick={() => onCambio(estado)}
        >
          {estado}
          {conteos && ` (${conteos[estado]})`}
        </button>
      ))}
    </div>
  );
}

export default StatusTabs;