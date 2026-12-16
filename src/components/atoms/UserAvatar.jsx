import { DEFAULT_AVATAR } from '../../constants/index.js';

function UserAvatar({ src, alt }) {
  return (
    <img
      className="user-avatar"
      src={import.meta.env.BASE_URL + (src ?? DEFAULT_AVATAR)}
      alt={alt}
    />
  );
}

export default UserAvatar;
