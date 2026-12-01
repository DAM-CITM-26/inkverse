import { useState } from "react";
import obras from "../data/obras.json";
import library from "../data/library.json";
import {
  filtrarBibliotecaPorEstado,
  contarObraPorEstado,
  obtenerObrasDeEntradas,
} from "../utils/library";
import StatusTabs from "../components/molecules/StatusTabs";
import WorksGrid from "../components/molecules/WorksGrid";

function LibraryPage() {
  const [status, setStatus] = useState("All");

  const entradas = filtrarBibliotecaPorEstado(library, status);
  const obrasVisibles = obtenerObrasDeEntradas(entradas, obras);
  const total = contarObraPorEstado(library, status);

  return (
    <div className="library-page">
      <h1 className="library-page__title">My Library</h1>
      <p className="library-page__count">{total} works</p>

      <StatusTabs valor={status} onCambio={setStatus} />
      <WorksGrid obras={obrasVisibles} />
    </div>
  );
}

export default LibraryPage;