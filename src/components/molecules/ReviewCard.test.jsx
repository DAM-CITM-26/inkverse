import { describe, it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import ReviewCard from './ReviewCard.jsx'
import { obraTerminada } from '../../utils/library.js'

// Reseña de ejemplo con spoilers
const resena = {
    username: 'gabby',
    rating: 3,
    text: 'Book to movie adaptations never quite convinced me',
    spoiler: true,
    spoilerText: 'Peeta cosplaying as a rock will never be funny to me'
}

// Pinta la tarjeta como lo hace WorkPage según la entrada de la biblioteca
// y devuelve el HTML resultante.
function pintarReseña(entrada, datos = resena) {
    return renderToStaticMarkup(
        <ReviewCard {...datos} hideSpoilers={!obraTerminada(entrada)} />
    )
}

// ----------------------------------------
// Spoilers según los tres estados de biblioteca
// ----------------------------------------

describe('ReviewCard con spoilers y estado de la obra', () => {

    it('obra fuera de la biblioteca: muestra el aviso y no el texto', () => {
        const html = pintarReseña(null)

        expect(html).toContain('This review may contain spoilers.')
        expect(html).toContain('Reveal review')
        expect(html).not.toContain(resena.text)
        expect(html).not.toContain(resena.spoilerText)
    })

    it('obra en la biblioteca sin terminar: muestra el aviso y no el texto', () => {
        const html = pintarReseña({ obraId: 'Q1', status: 'In progress', progress: 40 })

        expect(html).toContain('This review may contain spoilers.')
        expect(html).not.toContain(resena.text)
        expect(html).not.toContain(resena.spoilerText)
    })

    it('obra terminada: muestra todo el texto sin aviso', () => {
        const html = pintarReseña({ obraId: 'Q1', status: 'Finished', progress: 100 })

        expect(html).not.toContain('This review may contain spoilers.')
        expect(html).toContain(resena.text)
        expect(html).toContain(resena.spoilerText)
    })

    it('una reseña sin spoilers se ve siempre, aunque la obra no esté terminada', () => {
        const sinSpoiler = { ...resena, spoiler: false, spoilerText: '' }

        const html = pintarReseña(null, sinSpoiler)

        expect(html).not.toContain('This review may contain spoilers.')
        expect(html).toContain(resena.text)
    })

})
