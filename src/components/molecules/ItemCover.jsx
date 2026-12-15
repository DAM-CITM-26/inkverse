import { Link } from "react-router-dom";
import { obtenerRutaImagen } from '../../utils/assets';

function ItemCover({
  cover,
  title,
  isFavorite = false,
  fidelity,
  showFidelity = false,
  to,
}) {
  const fidelityLabel = typeof fidelity === "number" ? `${fidelity}%` : "OG";

  const Contenedor = to ? Link : "div";

  return (
    <Contenedor className="item-cover" to={to}>
      {/* Portada, o el nombre si no hay imagen */}
      <div
        className="item-cover__thumbnail"
        style={cover ? { backgroundImage: `url("${obtenerRutaImagen(cover)}")` } : undefined}
        role={cover ? "img" : undefined}
        aria-label={cover ? title : undefined}
      >
        {!cover && <span className="item-cover__name">{title}</span>}
      </div>

      {/* Corazón: solo si es favorito */}
      {isFavorite && (
        <span className="item-cover__heart" role="img" aria-label="Favorito">
          ♥
        </span>
      )}

      {/* Etiqueta de fidelidad: solo al mostrar obras */}
      {showFidelity && (
        <span className="item-cover__tag">{fidelityLabel}</span>
      )}
    </Contenedor>
  );
}

export default ItemCover;