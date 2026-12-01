// Caché en memoria compartida por useWork y useWorks: id de obra -> obra enriquecida.
// Se vacía al recargar la página. Solo guarda los aciertos de la API.
// Home necesita muchas obras a la vez y la página de detalle necesita una. 
// Si las dos comparten caché, al entrar en el detalle de una obra que ya se cargó en Home no se repite la petición.
export const cacheObras = new Map();