import { rutaObraExterna } from "../../utils/discover";
import ItemCover from "./ItemCover";

function WorksGrid({ obras }) {
  if (obras.length === 0) {
    return <p className="vacio">No works in this status yet</p>;
  }

  return (
    <ul className="grid works-grid">
      {obras.map((obra) => (
        <li key={obra.id}>
          <ItemCover
            cover={obra.cover}
            title={obra.title}
            to={rutaObraExterna(obra)}
            fidelity={obra.fidelity}
            showFidelity
          />
        </li>
      ))}
    </ul>
  );
}

export default WorksGrid;