import profile from "../data/profile.json";
import universos from "../data/universos.json";
import obras from "../data/obras.json";
import library from "../data/library.json";
import resenas from "../data/resenas.json";
import { obtenerUniversosFavoritos } from "../utils/universos";
import { obtenerObrasRecientes } from "../utils/obras";
import { obtenerResenaDestacada } from "../utils/resenas";
import ProfileHeader from "../components/molecules/ProfileHeader";
import FavouritesSection from "../components/navigation/FavouritesSection";
import RecentSection from "../components/navigation/RecentSection";
import FeaturedReviewSection from "../components/navigation/FeaturedReviewSection";
import ProfileActions from "../components/molecules/ProfileActions";

function ProfilePage() {
const favoritos = obtenerUniversosFavoritos(universos);
const recientes = obtenerObrasRecientes(library, obras);
const destacada = obtenerResenaDestacada(resenas, profile.username);
  return (
    <main className="profile-page">
      <ProfileActions />
    <ProfileHeader
      name={profile.name}
      username={profile.username}
      avatar={profile.avatar}
      followers={profile.followers}
    />
    <FavouritesSection universos={favoritos} />
    <RecentSection obras={recientes} />
    <FeaturedReviewSection resena={destacada} />
    </main>
  );
}

export default ProfilePage;