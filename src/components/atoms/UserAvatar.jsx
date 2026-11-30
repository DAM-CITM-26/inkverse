const DEFAULT_AVATAR = "/images/user-pfp.svg";

function UserAvatar({ src, alt }) {
  return (
    <img
      className="user-avatar"
      src={src ?? DEFAULT_AVATAR}
      alt={alt}
    />
  );
}

export default UserAvatar;