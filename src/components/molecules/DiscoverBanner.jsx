import { Link } from "react-router-dom";

function DiscoverBanner({ to }) {
  return (
    <Link to={to} className="discover-banner">
      <span className="discover-banner__icon" aria-hidden="true">🧭</span>

      <span className="discover-banner__text">
        <span className="discover-banner__title">Find your next universe</span>
        <span className="discover-banner__description">
          Explore more in Discovery
        </span>
      </span>

      <span className="discover-banner__arrow" aria-hidden="true">→</span>
    </Link>
  );
}

export default DiscoverBanner;