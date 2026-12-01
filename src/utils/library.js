/* Filtra la biblioteca según el estado (Want, In progress, Paused, Finished, Dropped, All) */
export function filtrarBibliotecaPorEstado(library, status)
{
    if (status === "All") return library;
    return library.filter((item) => item.status === status);
}

/* Contar el número de obras que se muestra por cada estado */
export function contarObraPorEstado(library, status)
{
    return filtrarBibliotecaPorEstado(library, status).length;
}