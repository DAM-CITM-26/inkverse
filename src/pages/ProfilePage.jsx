import profile from "../data/profile.json";
import universos from "../data/universos.json";
import obras from "../data/obras.json";
import library from "../data/library.json";
import { obtenerUniversosFavoritos } from "../utils/universos";
import { obtenerObrasRecientes } from "../utils/obras";
import ProfileHeader from "../components/molecules/ProfileHeader";
import FavouritesSection from "../components/navigation/FavouritesSection";
import RecentSection from "../components/navigation/RecentSection";

function ProfilePage() {
const favoritos = obtenerUniversosFavoritos(universos);
const recientes = obtenerObrasRecientes(library, obras);
  return (
    <>
    <ProfileHeader
      name={profile.name}
      username={profile.username}
      avatar={profile.avatar}
      followers={profile.followers}
    />
    <FavouritesSection universos={favoritos} />
    <RecentSection obras={recientes} />
    </>
  );
}

export default ProfilePage;