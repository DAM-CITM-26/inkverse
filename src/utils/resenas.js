
/**
 * Devuelve las reseñas de una obra concreta.
 */
export function filtrarResenasPorObra(resenas, obraId) {
  return resenas.filter(
    (resena) => resena.obraId === obraId
  )
}
/**
 * Devuelve la reseña destacada de un usuario: la de mayor valoración.
 * Si hay empate, la primera del fichero. Si no tiene reseñas, null.
 */
export function obtenerResenaDestacada(resenas, username) {
  const delUsuario = resenas.filter(
    (resena) => resena.props.username === username
  )

  return [...delUsuario].sort(
    (a, b) => b.props.rating - a.props.rating
  )[0] ?? null
}