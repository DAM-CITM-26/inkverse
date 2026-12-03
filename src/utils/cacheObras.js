// Caché en memoria compartida por useWork, useWorks y useSaga:
// ID de Wikidata de la obra -> obra (o null si Wikidata no la tiene).
// Se vacía al recargar la página. Así, al entrar en el detalle de una obra
// que ya se cargó en Home o en un universo, no se repite la petición.
export const cacheObras = new Map();