import { obtenerRutaImagen } from '../../utils/assets';
import { useState } from 'react'
import alertTriangleIcon from '../../assets/icons/alert-triangle.svg'
import { DEFAULT_AVATAR } from '../../constants/index.js';
import styles from './ReviewCard.module.css'
/**
 * ReviewCard
 * Tarjeta reutilizable para mostrar una reseña.
 *
 * Props:
 *  - username: nombre del usuario.
 *  - rating: puntuación de 1 a 5.
 *  - text: texto principal de la reseña.
 *  - userImage: fotografía del usuario (opcional).
 *  - spoiler: indica si contiene spoilers.
 *  - spoilerText: contenido oculto de la reseña.
 *
 * Recursos predeterminados:
 *  - /images/user-pfp.svg (avatar predeterminado)
 *  - ../../assets/icons/alert-triangle.svg (icono de spoilers)
 */
export default function ReviewCard({
  username,
  rating,
  text,
  userImage = DEFAULT_AVATAR,
  spoiler = false,
  spoilerText = '',
}) {
  const [revealed, setRevealed] = useState(false)

  return (
    <article className={styles.card}>
      <div className={styles.header}>

        {/* Avatar del usuario.
            Si userImage no viene en las props, utiliza la imagen predeterminada.
            Si la imagen personalizada falla al cargar, también utiliza el avatar predeterminado. */}
        <img
          className={styles.avatar}
          src={obtenerRutaImagen(userImage)}
          alt={`${username}'s profile`}
          onError={(e) => {
            // Evita un bucle infinito si también falla la imagen predeterminada.
            e.currentTarget.onerror = null

            // Sustituye la imagen que ha fallado por el avatar por defecto.
            e.currentTarget.src = obtenerRutaImagen(DEFAULT_AVATAR)
          }}
        />

        <span className={styles.username}>
          {username}
        </span>

        <div
        className={styles.rating}
        role="img"
        aria-label={`${rating} de 5 estrellas`}
        >
        {Array.from({ length: 5 }, (_, index) => (
            <span
            key={index}
            className={
                index < rating
                ? `${styles.star} ${styles.starFilled}`
                : `${styles.star} ${styles.starEmpty}`
            }
            >
            {index < rating ? '★' : '☆'}
            </span>
        ))}
        </div>
      </div>

      <p className={styles.text}>{text}</p>

      {spoiler && (
        <div className={styles.spoiler}>
          <div className={styles.spoilerHeading}>
            <img
              src={alertTriangleIcon}
              alt=""
              className={styles.spoilerIcon}
            />

            <strong>This review may contain spoilers.</strong>
          </div>

          <p
            className={
              revealed
                ? `${styles.spoilerContent} ${styles.revealed}`
                : styles.spoilerContent
            }
          >
            {spoilerText}
          </p>

          <button
            className={styles.spoilerButton}
            type="button"
            onClick={() => setRevealed(!revealed)}
          >
            {revealed ? 'Hide review' : 'Reveal review'}
          </button>
        </div>
      )}
    </article>
  )
}
