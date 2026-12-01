import UserAvatar from "../atoms/UserAvatar";

function ProfileHeader({ name, username, avatar, followers }) {
  return (
    <header className="profile-header">
      <UserAvatar src={avatar} alt={`Foto de perfil de ${name}`} />
      <div className="profile-info">
        <h1 className="profile-name">{name}</h1>
        <p className="profile-username">@{username}</p>
        <p className="profile-followers">{followers} followers</p>
      </div>
    </header>
  );
}

export default ProfileHeader;