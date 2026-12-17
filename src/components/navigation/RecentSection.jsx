import { rutaObraExterna } from "../../utils/discover";
import ItemCover from "../molecules/ItemCover";
import styles from './RecentSection.module.css'

function RecentSection({obras}){
    return (
    <section>
      <h2 className="home-section__title">Recent activity</h2>

      {obras.length === 0 ? (
        <p>No recent activity yet</p>
      ) : (
        <ul className={styles['recent-section__list']}>
          {obras.map((obra) => (
            <li key={obra.id}>
              <ItemCover
                cover={obra.cover}
                title={obra.title}
                to={rutaObraExterna(obra)}
                fidelity={obra.fidelity}
                showFidelity
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
export default RecentSection;