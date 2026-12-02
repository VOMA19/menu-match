import { render, screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { MockInstance } from 'vitest'
import App from '../App'
import type { ScreenId } from '../types/menuMatch'

/** Ogni schermata (MU-Fig.1 ÷ MU-Fig.10) con il titolo atteso e un elemento chiave. */
const SCHERMATE: { id: ScreenId; titolo: string | RegExp; elementoChiave: () => HTMLElement }[] = [
    { id: 'home', titolo: 'Menu Match', elementoChiave: () => screen.getByRole('button', { name: 'Crea una nuova serata' }) },
    { id: 'filters', titolo: 'Filtri Serata', elementoChiave: () => screen.getByRole('group', { name: 'Prezzo' }) },
    { id: 'lobby', titolo: 'Lobby Realtime', elementoChiave: () => screen.getByRole('list') },
    { id: 'voting', titolo: /Votazione \(1\/\d+\)/, elementoChiave: () => screen.getByRole('progressbar') },
    { id: 'results', titolo: 'Risultati Finali', elementoChiave: () => screen.getByText('Match!') },
    { id: 'restaurantDetail', titolo: 'Dettaglio Locale', elementoChiave: () => screen.getByRole('region', { name: 'Tag Community' }) },
    { id: 'aiMood', titolo: 'Descrivi la serata', elementoChiave: () => screen.getByLabelText('Descrivi la serata a parole') },
    { id: 'auth', titolo: 'Accesso', elementoChiave: () => screen.getByRole('group', { name: 'Seleziona accesso o registrazione' }) },
    { id: 'joinEvening', titolo: 'Entra nella serata', elementoChiave: () => screen.getByLabelText('Nickname') },
]

describe('Rendering delle 9 schermate', () => {
    let consoleError: MockInstance

    beforeEach(() => {
        consoleError = vi.spyOn(console, 'error')
    })

    afterEach(() => {
        // Nessun warning di React (chiavi duplicate, prop non valide, act…) durante il rendering.
        expect(consoleError).not.toHaveBeenCalled()
    })

    it.each(SCHERMATE)('$id si renderizza senza errori', ({ id, titolo, elementoChiave }) => {
        render(<App schermataIniziale={id} />)

        expect(screen.getByRole('heading', { level: 1, name: titolo })).toBeInTheDocument()
        expect(elementoChiave()).toBeInTheDocument()
        // Ogni schermata offre il toggle del tema nell'header.
        expect(screen.getByRole('button', { name: /Passa al tema (chiaro|scuro)/ })).toBeInTheDocument()
    })

    it('il Demo Switcher raggiunge tutte le schermate', async () => {
        const user = userEvent.setup()
        render(<App />)

        for (const { id, titolo } of SCHERMATE) {
            await user.click(screen.getByRole('button', { name: /Apri o chiudi il menu di navigazione rapida/ }))
            const menu = screen.getByRole('navigation', { name: /Navigazione rapida/ })
            expect(within(menu).getAllByRole('button')).toHaveLength(SCHERMATE.length)

            await user.click(within(menu).getByRole('button', { name: new RegExp(etichettaSwitcher(id)) }))

            expect(screen.getByRole('heading', { level: 1, name: titolo })).toBeInTheDocument()
            expect(screen.queryByRole('navigation', { name: /Navigazione rapida/ })).not.toBeInTheDocument()
        }
    })
})

function etichettaSwitcher(id: ScreenId): string {
    const mappa: Record<ScreenId, string> = {
        home: 'Home',
        filters: 'Filtri Serata',
        lobby: 'Lobby Realtime',
        voting: 'Votazione',
        results: 'Risultati Finali',
        restaurantDetail: 'Dettaglio Locale',
        aiMood: 'Mood con IA',
        auth: 'Accesso / Registrazione',
        joinEvening: 'Ingresso Serata',
    }
    return mappa[id]
}
