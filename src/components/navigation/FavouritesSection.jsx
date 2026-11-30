import ItemCover from "../molecules/ItemCover";

function FavouritesSection({ universos }) {
  return (
    <section className="favourites-section">
      <h2 className="favourites-section__title">Favourites</h2>

      {universos.length === 0 ? (
        <p className="favourites-section__empty">Aún no tienes favoritos</p>
      ) : (
        <ul className="favourites-section__list">
          {universos.map((universo) => (
            <li key={universo.id}>
              <ItemCover
                cover={universo.cover}
                title={universo.title}
                isFavorite={universo.isFavorite}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default FavouritesSection;