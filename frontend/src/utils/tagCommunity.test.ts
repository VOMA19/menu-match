import { describe, expect, it } from 'vitest'
import { SOGLIA_VISIBILITA_PUBBLICA, aggiungiContributoTag } from './tagCommunity'

describe('aggiungiContributoTag', () => {
    it('crea un nuovo tag non pubblico con una segnalazione', () => {
        expect(aggiungiContributoTag(undefined, 'Veloce')).toEqual([{ label: 'Veloce', conteggio: 1, pubblico: false }])
    })

    it('incrementa il conteggio di un tag esistente senza duplicarlo', () => {
        const risultato = aggiungiContributoTag([{ label: 'Gruppi', conteggio: 1, pubblico: false }], 'Gruppi')
        expect(risultato).toEqual([{ label: 'Gruppi', conteggio: 2, pubblico: false }])
    })

    it(`rende pubblico il tag al raggiungimento di ${SOGLIA_VISIBILITA_PUBBLICA} segnalazioni`, () => {
        const risultato = aggiungiContributoTag(
            [{ label: 'Economico', conteggio: SOGLIA_VISIBILITA_PUBBLICA - 1, pubblico: false }],
            'Economico',
        )
        expect(risultato[0]).toMatchObject({ conteggio: SOGLIA_VISIBILITA_PUBBLICA, pubblico: true })
    })

    it('non modifica gli altri tag né l\'array originale', () => {
        const originale = [
            { label: 'A', conteggio: 1, pubblico: false },
            { label: 'B', conteggio: 5, pubblico: true },
        ]
        const risultato = aggiungiContributoTag(originale, 'A')
        expect(risultato[1]).toBe(originale[1])
        expect(originale[0].conteggio).toBe(1)
    })
})
