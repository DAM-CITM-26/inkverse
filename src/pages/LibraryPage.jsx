import { useState } from "react";
import obras from "../data/obras.json";
import library from "../data/library.json";
import {
  filtrarBibliotecaPorEstado,
  contarObraPorEstado,
  obtenerObrasDeEntradas,
  filtrarPorFidelidad,
} from "../utils/library";
import StatusTabs from "../components/molecules/StatusTabs";
import WorksGrid from "../components/molecules/WorksGrid";
import FidelityToggle from "../components/molecules/FidelityToggle";

function LibraryPage() {
  const [status, setStatus] = useState("All");
  const [soloFieles, setSoloFieles] = useState(false);

  const entradas = filtrarBibliotecaPorEstado(library, status);
  const obrasDelEstado = obtenerObrasDeEntradas(entradas, obras);
  const total = contarObraPorEstado(library, status);
   const obrasVisibles = soloFieles
    ? filtrarPorFidelidad(obrasDelEstado)
    : obrasDelEstado;

  return (
    <div className="library-page">
      <h1 className="library-page__title">My Library</h1>
      <p className="library-page__count">{total} works</p>
      <FidelityToggle valor={soloFieles} onCambio={setSoloFieles} />
      <StatusTabs valor={status} onCambio={setStatus} />
      <WorksGrid obras={obrasVisibles} />
    </div>
  );
}

export default LibraryPage;