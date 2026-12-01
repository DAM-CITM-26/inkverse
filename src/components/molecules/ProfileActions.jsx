import { Link } from "react-router-dom";

function ProfileActions() {
  return (
    <nav className="profile-actions" aria-label="Profile actions">
      <Link
        to="/notifications"
        className="profile-actions__link"
        aria-label="Notifications"
      >
        <span aria-hidden="true">🔔</span>
      </Link>

      <Link
        to="/settings"
        className="profile-actions__link"
        aria-label="Settings"
      >
        <span aria-hidden="true">⚙️</span>
      </Link>
    </nav>
  );
}

export default ProfileActions;