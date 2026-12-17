import { libraryStatuses } from "../../context/LibraryContext";
import styles from "./StatusTabs.module.css";

// "All" no es un estado de la biblioteca: es la pestaña que las muestra todas.
const ESTADOS = ["All", ...libraryStatuses];

function StatusTabs({ valor, onCambio, conteos }) {
  return (
    <div className={styles.chips} role="group" aria-label="Filter by status">
      {ESTADOS.map((estado) => (
        <button
          key={estado}
          type="button"
          className={estado === valor ? `${styles.chip} ${styles.activo}` : styles.chip}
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