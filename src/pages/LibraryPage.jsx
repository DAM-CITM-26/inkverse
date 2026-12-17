import { useState } from "react";
import { Link } from "react-router-dom";
import { useLibrary } from "../hooks/useLibrary";
import { useWorks } from "../hooks/useWorks";
import Loading from "../components/molecules/Loading";
import ErrorState from "../components/molecules/ErrorState";
import EmptyState from "../components/molecules/EmptyState";
import {
  filtrarBibliotecaPorEstado,
  contarObrasGuardadas,
  contarObrasPorCadaEstado,
  combinarConBiblioteca,
  filtrarPorFidelidad,
  bibliotecaVacia,
} from "../utils/library";
import StatusTabs from "../components/molecules/StatusTabs";
import WorksGrid from "../components/molecules/WorksGrid";
import FidelityToggle from "../components/molecules/FidelityToggle";

function LibraryPage() {
  const [status, setStatus] = useState("All");
  const [soloFieles, setSoloFieles] = useState(false);

  const { library } = useLibrary();
  // Se piden todas de una vez: cambiar de pestaña no repite la petición.
  const { data, loading, error, retry } = useWorks(library.map((e) => e.obraId));
  const entradas = filtrarBibliotecaPorEstado(library, status);
  const obrasDelEstado = combinarConBiblioteca(entradas, data);
  // Total de obras guardadas: no depende de la pestaña seleccionada.
  const totalGuardadas = contarObrasGuardadas(library);
  // Número de obras de cada estado, para mostrarlo en las pestañas.
  const conteos = contarObrasPorCadaEstado(library);
  // Sin ninguna obra guardada se muestra el estado vacío en lugar de la cuadrícula.
  const vacia = bibliotecaVacia(library);
  const obrasVisibles = soloFieles
    ? filtrarPorFidelidad(obrasDelEstado)
    : obrasDelEstado;

  return (
    <div className="library-page">
      <h1 className="library-page__title">My Library</h1>
      <p className="library-page__count">{totalGuardadas} works saved</p>
      <FidelityToggle valor={soloFieles} onCambio={setSoloFieles} />
      <StatusTabs valor={status} onCambio={setStatus} conteos={conteos} />
      {loading && <Loading message="Loading your library..." />}
      {error && (
        <ErrorState
          title="Couldn't load your library"
          message="Check your connection and try again."
          onRetry={retry}
        />
      )}
      {vacia && (
        <EmptyState
          title="Your library is empty"
          message="Save a work from its page and it will appear here, sorted by status."
        >
          <Link to="/discover" className="btn enlace-btn">
            Discover works
          </Link>
        </EmptyState>
      )}
      {!vacia && ((!loading && !error) || obrasVisibles.length > 0) && (
        <WorksGrid obras={obrasVisibles} mostrarEstado={status === "All"} />
      )}
    </div>
  );
}

export default LibraryPage;