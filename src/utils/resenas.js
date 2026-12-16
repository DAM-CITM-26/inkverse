/**
 * Estructura de una reseña (src/data/resenas.json):
 * {
 *   id: number,
 *   type: 'review',
 *   obraId: number,          // id local de la obra en obras.json
 *   props: {
 *     username: string,
 *     rating: number,        // de 1 a 5
 *     text: string,          // texto visible siempre
 *     userImage?: string,    // opcional
 *     spoiler: boolean,      // true = contiene spoilers (única fuente de verdad)
 *     spoilerText: string    // texto oculto; "" si spoiler es false
 *   }
 * }
 */

/**
 * Devuelve las reseñas de una obra concreta.
 */
export function filtrarResenasPorObra(resenas, obraId) {
  return resenas.filter(
    (resena) => resena.obraId === obraId
  )
}

/**
 * Devuelve las reseñas de una obra a partir de su ID de Wikidata.
 * Las reseñas guardan el id local de la obra (el "id" de obras.json),
 * así que primero buscamos la obra local que tiene ese ID de Wikidata.
 * Si la obra no está en obras.json, todavía no tiene reseñas: [].
 */
export function obtenerResenasDeObra(resenas, obras, wikidataId) {
  
  // find aplica esta función a cada obra y devuelve la primera cuyo Wikidata coincide.
  // `obra.externalIds?.wikidata` accede al ID opcional sin fallar si externalIds no existe;
  // `===` compara valores y tipos de forma estricta, y la comparación devuelve true o false.
  const obraLocal = obras.find(
    (obra) => obra.externalIds?.wikidata === wikidataId
  )

  if (!obraLocal) return []

  return filtrarResenasPorObra(resenas, obraLocal.id)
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

/**
 * Indica si una reseña contiene spoilers.
 * Solo cuenta como spoiler si props.spoiler es exactamente true:
 * false, undefined, "true" (string) o una reseña sin props NO son spoiler.
 */
export function tieneSpoiler(resena) {
  return resena?.props?.spoiler === true
}

/**
 * Devuelve solo las reseñas marcadas como spoiler, en el mismo orden.
 */
export function filtrarResenasConSpoiler(resenas) {
  return resenas.filter(tieneSpoiler)
}