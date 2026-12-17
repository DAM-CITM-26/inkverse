import profile from "../data/profile.json";
import { useLibrary } from "../hooks/useLibrary";
import Loading from "../components/molecules/Loading";
import ErrorState from "../components/molecules/ErrorState";
import resenas from "../data/resenas.json";
import { obtenerEntradasRecientes, combinarConBiblioteca } from "../utils/library";
import { useWorks } from "../hooks/useWorks";
import { obtenerResenaDestacada } from "../utils/resenas";
import ProfileHeader from "../components/molecules/ProfileHeader";
import FavouritesSection from "../components/navigation/FavouritesSection";
import RecentSection from "../components/navigation/RecentSection";
import FeaturedReviewSection from "../components/navigation/FeaturedReviewSection";
import ProfileActions from "../components/molecules/ProfileActions";
import styles from './ProfilePage.module.css'

function ProfilePage() {
const { library } = useLibrary();
// Actividad reciente: entradas de la biblioteca + sus obras desde la API.
const entradasRecientes = obtenerEntradasRecientes(library);
const { data: obrasRecientes, loading, error, retry } = useWorks(entradasRecientes.map((entrada) => entrada.obraId));
const recientes = combinarConBiblioteca(entradasRecientes, obrasRecientes);
const destacada = obtenerResenaDestacada(resenas, profile.username);
  return (
    <main className={styles.page}>
      <ProfileActions />
    <ProfileHeader
      name={profile.name}
      username={profile.username}
      avatar={profile.avatar}
      followers={profile.followers}
    />
    <FavouritesSection ids={profile.favoriteUniverses ?? []} />
    {loading && <Loading message="Loading recent activity..." />}
    {error && (
      <ErrorState
        title="Couldn't load your recent activity"
        message="Check your connection and try again."
        onRetry={retry}
      />
    )}
    {((!loading && !error) || recientes.length > 0) && <RecentSection obras={recientes} />}
    <FeaturedReviewSection resena={destacada} />
    </main>
  );
}

export default ProfilePage;
