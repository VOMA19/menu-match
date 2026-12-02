import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from '../App'
import { PARTECIPANTI_INIZIALI, RISTORANTI_MOCK } from '../data/mockData'

const titolo = (nome: string | RegExp) => screen.getByRole('heading', { level: 1, name: nome })

/** Simula uno swipe orizzontale sulla card corrente (dx > 0 = like, dx < 0 = dislike). */
function swipe(dx: number) {
    const card = screen.getByRole('group', { name: /trascina a destra per votare/ })
    act(() => {
        fireEvent.pointerDown(card, { clientX: 200, pointerId: 1 })
    })
    act(() => {
        fireEvent.pointerMove(card, { clientX: 200 + dx, pointerId: 1 })
    })
    act(() => {
        fireEvent.pointerUp(card, { clientX: 200 + dx, pointerId: 1 })
    })
}

describe('Flusso principale del creatore', () => {
    it('Home → Filtri → Lobby → Votazione (swipe, pulsanti, tastiera) → Risultati → Dettaglio', async () => {
        const user = userEvent.setup()
        render(<App />)

        // Home → Filtri
        expect(titolo('Menu Match')).toBeInTheDocument()
        await user.click(screen.getByRole('button', { name: 'Crea una nuova serata' }))
        expect(titolo('Filtri Serata')).toBeInTheDocument()

        // Imposta i filtri (la zona parte vuota)
        await user.type(screen.getByLabelText('Posizione'), 'Trento centro')
        await user.click(screen.getByRole('radio', { name: '$$$' }))
        expect(screen.getByRole('radio', { name: '$$$' })).toBeChecked()
        await user.click(screen.getByRole('radio', { name: 'Romantico' }))
        expect(screen.getByRole('radio', { name: 'Romantico' })).toBeChecked()
        await user.selectOptions(screen.getByLabelText('Raggio in chilometri'), '5')
        expect(screen.getByText('Trento centro · raggio 5 km')).toBeInTheDocument()

        // Filtri → Lobby
        await user.click(screen.getByRole('button', { name: /Genera il link della serata/ }))
        expect(titolo('Lobby Realtime')).toBeInTheDocument()
        expect(screen.getByText(`Partecipanti (${PARTECIPANTI_INIZIALI.length})`)).toBeInTheDocument()

        // Un partecipante in attesa diventa pronto (e la sua riga smette di essere interattiva)
        await user.click(screen.getByRole('button', { name: 'Luca: In attesa, segna come pronto' }))
        expect(screen.queryByRole('button', { name: /Luca/ })).not.toBeInTheDocument()
        expect(within(screen.getByRole('list')).getByText('Luca').closest('li')).toHaveTextContent('Pronto')
        expect(screen.getByText(`${PARTECIPANTI_INIZIALI.length}/${PARTECIPANTI_INIZIALI.length} pronti`)).toBeInTheDocument()

        // Lobby → Votazione
        await user.click(screen.getByRole('button', { name: 'Inizia la votazione' }))
        const totale = RISTORANTI_MOCK.length
        expect(titolo(`Votazione (1/${totale})`)).toBeInTheDocument()
        expect(screen.getByRole('heading', { level: 2, name: RISTORANTI_MOCK[0].nome })).toBeInTheDocument()

        // Swipe a destra = like
        swipe(160)
        expect(titolo(`Votazione (2/${totale})`)).toBeInTheDocument()

        // Swipe corto: la card torna al centro senza votare
        swipe(40)
        expect(titolo(`Votazione (2/${totale})`)).toBeInTheDocument()

        // Swipe a sinistra = dislike
        swipe(-160)
        expect(titolo(`Votazione (3/${totale})`)).toBeInTheDocument()

        // Tastiera: freccia destra = like
        await user.keyboard('{ArrowRight}')
        expect(titolo(`Votazione (4/${totale})`)).toBeInTheDocument()

        // Pulsanti per i restanti locali
        for (let i = 4; i <= totale; i++) {
            await user.click(screen.getByRole('button', { name: 'Mi piace, vota questo locale' }))
        }

        // Risultati
        expect(titolo('Risultati Finali')).toBeInTheDocument()
        const podio = screen.getAllByRole('listitem')
        expect(podio).toHaveLength(3)
        expect(within(podio[0]).getByText(RISTORANTI_MOCK[0].nome)).toBeInTheDocument()
        // Il primo locale è stato votato con like: compare il badge
        expect(within(podio[0]).getByText('Ti piace')).toBeInTheDocument()
        expect(screen.queryByRole('note')).not.toBeInTheDocument()

        // Risultati → Dettaglio del secondo classificato
        await user.click(screen.getByRole('button', { name: new RegExp(`dettaglio di ${RISTORANTI_MOCK[1].nome}`) }))
        expect(titolo('Dettaglio Locale')).toBeInTheDocument()
        expect(screen.getByRole('heading', { level: 2, name: RISTORANTI_MOCK[1].nome })).toBeInTheDocument()

        // Indietro ai risultati
        await user.click(screen.getByRole('button', { name: 'Torna ai risultati finali' }))
        expect(titolo('Risultati Finali')).toBeInTheDocument()

        // "Vedi il vincitore" porta al dettaglio del primo classificato
        await user.click(screen.getByRole('button', { name: /Vedi il vincitore/ }))
        expect(screen.getByRole('heading', { level: 2, name: RISTORANTI_MOCK[0].nome })).toBeInTheDocument()
    })

    it('aggiunge un tag community, ne aggiorna il conteggio e impedisce i duplicati', async () => {
        const user = userEvent.setup()
        render(<App schermataIniziale="restaurantDetail" utenteRegistratoIniziale />)

        const tagRegion = screen.getByRole('region', { name: 'Tag Community' })
        // "Economico" ha 2 segnalazioni su 3: non ancora pubblico, con contatore esplicito
        expect(within(tagRegion).getByText('2/3')).toBeInTheDocument()
        expect(within(tagRegion).getByText(/2 su 3 segnalazioni/)).toBeInTheDocument()

        await user.click(screen.getByRole('button', { name: 'Aggiungi un tag community' }))
        await user.click(screen.getByRole('button', { name: 'Aggiungi il tag Economico' }))

        // Il terzo contributo rende il tag pubblico (nessun indicatore "in attesa") e non crea duplicati
        const elenco = within(tagRegion).getByRole('list', { name: 'Tag segnalati dalla community' })
        expect(within(elenco).getAllByRole('listitem')).toHaveLength(1)
        expect(within(tagRegion).queryByText(/su 3 segnalazioni/)).not.toBeInTheDocument()
        expect(screen.getByRole('status')).toHaveTextContent('Tag "Economico" aggiunto')

        // Un nuovo tag viene creato con 1 segnalazione
        await user.click(screen.getByRole('button', { name: 'Aggiungi un tag community' }))
        expect(screen.getByRole('button', { name: 'Economico (già aggiunto)' })).toBeDisabled()
        await user.click(screen.getByRole('button', { name: 'Aggiungi il tag Veloce' }))
        expect(within(elenco).getAllByRole('listitem')).toHaveLength(2)
        expect(within(tagRegion).getByText('1/3')).toBeInTheDocument()
    })
})

describe('Flusso ospite', () => {
    it('Home → codice invito → Ingresso serata → Lobby con il nuovo partecipante', async () => {
        const user = userEvent.setup()
        render(<App />)

        await user.type(screen.getByLabelText('Codice Invito'), 'xyz')
        expect(screen.getByLabelText('Codice Invito')).toHaveValue('XYZ')
        await user.click(screen.getByRole('button', { name: 'Entra come ospite con il codice invito' }))

        expect(titolo('Entra nella serata')).toBeInTheDocument()
        expect(screen.getByText(`${PARTECIPANTI_INIZIALI.length} partecipanti in lobby`)).toBeInTheDocument()

        const nickname = screen.getByLabelText('Nickname')
        await user.clear(nickname)
        await user.type(nickname, '  Sara  ')
        await user.click(screen.getByRole('button', { name: 'Vegana' }))
        expect(screen.getByRole('button', { name: 'Vegana' })).toHaveAttribute('aria-pressed', 'true')
        await user.click(screen.getByRole('button', { name: 'Vegana' }))
        expect(screen.getByRole('button', { name: 'Vegana' })).toHaveAttribute('aria-pressed', 'false')

        await user.click(screen.getByRole('button', { name: 'Sono pronto, entra nella lobby' }))

        expect(titolo('Lobby Realtime')).toBeInTheDocument()
        expect(screen.getByText(`Partecipanti (${PARTECIPANTI_INIZIALI.length + 1})`)).toBeInTheDocument()
        // Il nickname viene salvato senza spazi superflui; chi è pronto non è cliccabile
        expect(within(screen.getByRole('list')).getByText('Sara')).toBeInTheDocument()
        expect(screen.queryByRole('button', { name: /Sara/ })).not.toBeInTheDocument()
    })

    it('Accesso con credenziali valide porta all\'ingresso serata', async () => {
        const user = userEvent.setup()
        render(<App schermataIniziale="auth" />)

        await user.type(screen.getByLabelText('Email'), 'giulia@esempio.it')
        await user.type(screen.getByLabelText('Password'), 'segreta123')
        await user.click(screen.getByRole('button', { name: 'Accedi' }))

        expect(titolo('Entra nella serata')).toBeInTheDocument()
    })

    it('copia il link della serata negli appunti', async () => {
        const user = userEvent.setup()
        render(<App schermataIniziale="lobby" />)

        await user.click(screen.getByRole('button', { name: 'Copia il link della serata' }))

        expect(await navigator.clipboard.readText()).toBe(`${window.location.origin}/?invito=XYZ`)
        expect(screen.getByText('Copiato!')).toBeInTheDocument()
        expect(screen.getByRole('status')).toHaveTextContent('Link della serata copiato negli appunti')
    })
})

describe('Configurazione mood con IA', () => {
    it('suggerisce e applica i filtri ai Filtri Serata', async () => {
        const user = userEvent.setup()
        render(<App schermataIniziale="filters" />)

        await user.click(screen.getByRole('button', { name: /Descrivi la serata a parole con l'intelligenza/ }))
        expect(screen.getByLabelText('Descrivi la serata a parole')).toHaveValue(
            'Pranzo informale con colleghi, vegetariani e spazio esterno vicino al campus',
        )

        await user.click(screen.getByRole('button', { name: "Suggerisci filtri con l'intelligenza artificiale" }))
        await user.click(await screen.findByRole('button', { name: 'Applica ai filtri' }))

        expect(titolo('Filtri Serata')).toBeInTheDocument()
        expect(screen.getByLabelText('Posizione')).toHaveValue('Campus')
        expect(screen.getByText('da verificare')).toBeInTheDocument()
        expect(screen.getByRole('radio', { name: 'Informale' })).toBeChecked()
        expect(screen.getByRole('radio', { name: 'Vegetariana' })).toBeChecked()

        // Modificando la zona a mano l'avviso "da verificare" scompare
        await user.type(screen.getByLabelText('Posizione'), ' Nord')
        expect(screen.queryByText('da verificare')).not.toBeInTheDocument()
    })
})
