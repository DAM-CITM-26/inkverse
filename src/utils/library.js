/* Filtra la biblioteca según el estado (Want, In progress, Paused, Finished, Dropped, All) */
export function flitrarObraPorEstado(library, status)
{
    if (status === "All") return library;
    return library.filter((item) => item.status === status);
}