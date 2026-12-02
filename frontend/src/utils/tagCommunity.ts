import type { TagCommunity } from '../types/menuMatch'

/** Un tag community diventa pubblico quando lo hanno segnalato almeno 3 utenti distinti. */
export const SOGLIA_VISIBILITA_PUBBLICA = 3

/**
 * Registra il contributo di un utente su un tag: se il tag esiste ne incrementa il
 * conteggio (senza creare duplicati), altrimenti lo crea. Aggiorna `pubblico` in base alla soglia.
 */
export function aggiungiContributoTag(tags: TagCommunity[] | undefined, label: string): TagCommunity[] {
    const elenco = tags ?? []
    const esistente = elenco.find((tag) => tag.label === label)

    if (!esistente) {
        return [...elenco, { label, conteggio: 1, pubblico: SOGLIA_VISIBILITA_PUBBLICA <= 1 }]
    }

    return elenco.map((tag) => {
        if (tag.label !== label) return tag
        const conteggio = tag.conteggio + 1
        return { ...tag, conteggio, pubblico: conteggio >= SOGLIA_VISIBILITA_PUBBLICA }
    })
}
