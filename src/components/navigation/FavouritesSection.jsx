import ItemCover from "../molecules/ItemCover";

function FavouritesSection({ universos }) {
  return (
    <section className="home-section">
      <h2 className="home-section__title">Favourites</h2>

      {universos.length === 0 ? (
        <p className="vacio">No favourite items yet</p>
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