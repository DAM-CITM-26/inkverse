import profile from "../data/profile.json";
import ProfileHeader from "../components/molecules/ProfileHeader";

function ProfilePage() {
    console.log(profile);
  return (
    <ProfileHeader
      name={profile.name}
      username={profile.username}
      avatar={profile.avatar}
      followers={profile.followers}
    />
  );
}

export default ProfilePage;