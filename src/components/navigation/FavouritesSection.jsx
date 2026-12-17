import ItemCover from "../molecules/ItemCover";
import { useSaga } from "../../hooks/useSaga";
import { obtenerPortadaDeSaga } from "../../utils/universos";
import styles from './FavouritesSection.module.css'

// Un universo favorito: pide su saga a la API por su ID de Wikidata.
// Cada favorito es un componente propio porque un hook no se puede llamar
// dentro de un .map(); así cada uno tiene su propia carga.
function FavouriteUniverse({ id }) {
  const { data: saga, loading } = useSaga({ id });

  if (loading) return <ItemCover title="Loading..." isFavorite />;
  // Error o ID que no existe: no se muestra.
  if (!saga) return null;

  return (
    <ItemCover
      cover={obtenerPortadaDeSaga(saga)}
      title={saga.title}
      isFavorite
    />
  );
}

// ids: IDs de Wikidata de los universos favoritos (profile.json).
function FavouritesSection({ ids }) {
  return (
    <section className="home-section">
      <h2 className="home-section__title">Favourites</h2>

      {ids.length === 0 ? (
        <p className="vacio">No favourite items yet</p>
      ) : (
        <ul className={styles['favourites-section__list']}>
          {ids.map((id) => (
            <li key={id}>
              <FavouriteUniverse id={id} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default FavouritesSection;