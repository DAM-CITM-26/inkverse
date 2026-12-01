const ESTADOS = ["All", "Want", "In progress", "Finished", "Paused", "Dropped"];

function StatusTabs({ valor, onCambio }) {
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
        </button>
      ))}
    </div>
  );
}

export default StatusTabs;