import profile from "../data/profile.json";
import universos from "../data/universos.json";
import { obtenerUniversosFavoritos } from "../utils/universos";
import ProfileHeader from "../components/molecules/ProfileHeader";
import FavouritesSection from "../components/navigation/FavouritesSection";

function ProfilePage() {
const favoritos = obtenerUniversosFavoritos(universos);
  return (
    <>
    <ProfileHeader
      name={profile.name}
      username={profile.username}
      avatar={profile.avatar}
      followers={profile.followers}
    />
    <FavouritesSection universos={favoritos} />
    </>
  );
}

export default ProfilePage;