import { Link } from "react-router-dom";
import styles from './PageHeader.module.css'

function PageHeader({ title, backTo }) {
  return (
    <header className={styles.header}>
      <Link to={backTo} className={styles.back} aria-label="Back">
        <span aria-hidden="true">←</span>
      </Link>
      <h1 className={styles.title}>{title}</h1>
    </header>
  );
}

export default PageHeader;
