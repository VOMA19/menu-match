import type { Ristorante } from '../types/menuMatch'

/** Link di ricerca su Google Maps per nome + indirizzo del locale. */
export function linkMappa(ristorante: Pick<Ristorante, 'nome' | 'indirizzo'>): string {
    const query = `${ristorante.nome} ${ristorante.indirizzo ?? ''}`.trim()
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
}
