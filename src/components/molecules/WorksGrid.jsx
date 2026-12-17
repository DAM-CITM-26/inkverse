import { rutaObraExterna } from "../../utils/discover";
import ItemCover from "./ItemCover";
import styles from './WorksGrid.module.css'

function WorksGrid({ obras, mostrarEstado = false }) {
  if (obras.length === 0) {
    return <p className="vacio">No works in this status yet</p>;
  }

  return (
    <ul className={`${styles.grid} works-grid`}>
      {obras.map((obra) => (
        <li key={obra.id}>
          <ItemCover
            cover={obra.cover}
            title={obra.title}
            to={rutaObraExterna(obra)}
            fidelity={obra.fidelity}
            showFidelity
          />
          {mostrarEstado && (
            <span className={styles.status}>{obra.status}</span>
          )}
        </li>
      ))}
    </ul>
  );
}

export default WorksGrid;
