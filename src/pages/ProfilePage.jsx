import profile from "../data/profile.json";
import universos from "../data/universos.json";
import library from "../data/library.json";
import resenas from "../data/resenas.json";
import { obtenerUniversosFavoritos } from "../utils/universos";
import { obtenerEntradasRecientes, combinarConBiblioteca } from "../utils/library";
import { useWorks } from "../hooks/useWorks";
import { obtenerResenaDestacada } from "../utils/resenas";
import ProfileHeader from "../components/molecules/ProfileHeader";
import FavouritesSection from "../components/navigation/FavouritesSection";
import RecentSection from "../components/navigation/RecentSection";
import FeaturedReviewSection from "../components/navigation/FeaturedReviewSection";
import ProfileActions from "../components/molecules/ProfileActions";

function ProfilePage() {
const favoritos = obtenerUniversosFavoritos(universos);

// Actividad reciente: entradas de la biblioteca + sus obras desde la API.
const entradasRecientes = obtenerEntradasRecientes(library);
const { data: obrasRecientes } = useWorks(entradasRecientes.map((entrada) => entrada.obraId));
const recientes = combinarConBiblioteca(entradasRecientes, obrasRecientes);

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