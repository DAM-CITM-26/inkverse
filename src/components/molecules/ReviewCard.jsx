import { obtenerRutaImagen } from '../../utils/assets';
import { useState } from 'react'
import alertTriangleIcon from '../../assets/icons/alert-triangle.svg'
import { DEFAULT_AVATAR } from '../../constants/index.js';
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
 *  - hideSpoilers: si es true, oculta el contenido de las reseñas con spoilers (por defecto true).
 *  - spoilerWarning: texto del aviso anti-spoiler (opcional). 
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
  hideSpoilers = true,
  spoilerWarning = 'This review may contain spoilers.',
}) {
  const [revealed, setRevealed] = useState(false)

  // Se oculta si tiene spoilers, hay que ocultarlos
  // y el usuario todavía no ha pulsado "Reveal review".
  const ocultarContenido = spoiler && hideSpoilers && !revealed

  return (
    <article className="review-card">
      <div className="review-card__header">

        {/* Avatar del usuario.
            Si userImage no viene en las props, utiliza la imagen predeterminada.
            Si la imagen personalizada falla al cargar, también utiliza el avatar predeterminado. */}
        <img
          className="review-card__avatar"
          src={obtenerRutaImagen(userImage)}
          alt={`${username}'s profile`}
          onError={(e) => {
            // Evita un bucle infinito si también falla la imagen predeterminada.
            e.currentTarget.onerror = null

            // Sustituye la imagen que ha fallado por el avatar por defecto.
            e.currentTarget.src = obtenerRutaImagen(DEFAULT_AVATAR)
          }}
        />

        <span className="review-card__username">
          {username}
        </span>

        <div
        className="review-card__rating"
        role="img"
        aria-label={`${rating} de 5 estrellas`}
        >
        {Array.from({ length: 5 }, (_, index) => (
            <span
            key={index}
            className={
                index < rating
                ? 'review-card__star review-card__star--filled'
                : 'review-card__star review-card__star--empty'
            }
            >
            {index < rating ? '★' : '☆'}
            </span>
        ))}
        </div>
      </div>

      {!ocultarContenido && <p className="review-card__text">{text}</p>}

      {/* Obra terminada: el texto con spoilers se muestra sin aviso. */}
      {spoiler && !hideSpoilers && (
        <p className="review-card__text">{spoilerText}</p>
      )}

      {spoiler && hideSpoilers && (
        <div className="spoiler-box" role="note" aria-label="Spoiler warning">
          <div className="spoiler-box__heading">
            <img
              src={alertTriangleIcon}
              alt=""
              className="spoiler-box__icon"
            />

            <strong>{spoilerWarning}</strong>
          </div>

          {/* El texto con spoilers solo existe en la página después de
              pulsar "Reveal review": no queda escondido detrás del aviso. */}
          {revealed && (
            <p className="spoiler-box__content">
              {spoilerText}
            </p>
          )}

          <button
            className="spoiler-box__button"
            type="button"
            onClick={() => setRevealed(!revealed)}
            aria-expanded={revealed}
          >
            {revealed ? 'Hide review' : 'Reveal review'}
          </button>
        </div>
      )}
    </article>
  )
}
