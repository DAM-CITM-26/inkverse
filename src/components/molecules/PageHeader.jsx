import { Link } from "react-router-dom";

function PageHeader({ title, backTo }) {
  return (
    <header className="page-header">
      <Link to={backTo} className="page-header__back" aria-label="Back">
        <span aria-hidden="true">←</span>
      </Link>
      <h1 className="page-header__title">{title}</h1>
    </header>
  );
}

export default PageHeader;