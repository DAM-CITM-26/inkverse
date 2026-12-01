import { useNavigate } from "react-router-dom";
import universos from "../data/universos.json";
import obras from "../data/obras.json";
import { prepararUniversosGuardados } from "../utils/universos";
import DiscoverBanner from "../components/molecules/DiscoverBanner";
import UniverseCard from "../components/molecules/UniverseCard";

function MyUniversesPage() {
const navigate = useNavigate();

  const handleNavigate = (id) => {
    navigate(`/universe/${id}`);
  };

  const guardados = prepararUniversosGuardados(universos, obras);
  return (
    <div className="universes-page">
      <DiscoverBanner to="/discover" />

      <h1 className="universes-page__title">My universes</h1>
      <p className="universes-page__count">{guardados.length} universes</p>

      {guardados.length === 0 ? (
        <p className="vacio">You haven't saved any universes yet</p>
      ) : (
        <ul className="universes-page__list">
          {guardados.map((universo) => (
            <li key={universo.id}>
              <UniverseCard {...universo.props} />
              onClick={() => handleNavigate(universo.id)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default MyUniversesPage