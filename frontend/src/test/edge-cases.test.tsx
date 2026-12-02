import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import App from '../App'
import { RISTORANTI_MOCK } from '../data/mockData'
import { ResultsScreen } from '../screens/ResultsScreen'
import { RestaurantDetailScreen } from '../screens/RestaurantDetailScreen'
import { VotingScreen } from '../screens/VotingScreen'
import type { Ristorante } from '../types/menuMatch'
import { renderWithTheme } from './utils'

const titolo = (nome: string | RegExp) => screen.getByRole('heading', { level: 1, name: nome })

describe('Campi vuoti e input non validi', () => {
    it('Home: codice invito vuoto mostra un errore e non naviga', async () => {
        const user = userEvent.setup()
        render(<App />)

        await user.click(screen.getByRole('button', { name: 'Entra come ospite con il codice invito' }))

        expect(screen.getByRole('alert')).toHaveTextContent('Inserisci il codice invito')
        expect(screen.getByLabelText('Codice Invito')).toHaveAttribute('aria-invalid', 'true')
        expect(titolo('Menu Match')).toBeInTheDocument()

        // Digitando l'errore scompare
        await user.type(screen.getByLabelText('Codice Invito'), 'A')
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    it('Home: codice inesistente mostra un errore', async () => {
        const user = userEvent.setup()
        render(<App />)

        await user.type(screen.getByLabelText('Codice Invito'), 'abc{Enter}')

        expect(screen.getByRole('alert')).toHaveTextContent('Nessuna serata trovata con il codice "ABC"')
        expect(titolo('Menu Match')).toBeInTheDocument()
    })

    it('Filtri: zona vuota blocca la generazione del link', async () => {
        const user = userEvent.setup()
        render(<App schermataIniziale="filters" />)

        await user.clear(screen.getByLabelText('Posizione'))
        await user.click(screen.getByRole('button', { name: /Genera il link della serata/ }))

        expect(screen.getByRole('alert')).toHaveTextContent('Indica una zona')
        expect(screen.getByLabelText('Posizione')).toHaveAttribute('aria-invalid', 'true')
        expect(titolo('Filtri Serata')).toBeInTheDocument()

        await user.type(screen.getByLabelText('Posizione'), 'Centro')
        await user.click(screen.getByRole('button', { name: /Genera il link della serata/ }))
        expect(titolo('Lobby Realtime')).toBeInTheDocument()
    })

    it('Mood IA: descrizione vuota disabilita il suggerimento', async () => {
        const user = userEvent.setup()
        render(<App schermataIniziale="aiMood" />)

        const suggerisci = screen.getByRole('button', { name: "Suggerisci filtri con l'intelligenza artificiale" })
        expect(suggerisci).toBeEnabled()

        await user.clear(screen.getByLabelText('Descrivi la serata a parole'))

        expect(suggerisci).toBeDisabled()
        expect(screen.getByText('Scrivi qualcosa per ricevere i suggerimenti')).toBeInTheDocument()
    })

    it('Mood IA: mostra lo stato di caricamento durante il suggerimento', async () => {
        const user = userEvent.setup()
        render(<App schermataIniziale="aiMood" />)

        const suggerisci = screen.getByRole('button', { name: "Suggerisci filtri con l'intelligenza artificiale" })
        await user.click(suggerisci)
        expect(suggerisci).toHaveAttribute('aria-busy', 'true')
        expect(suggerisci).toBeDisabled()

        await waitFor(() => expect(suggerisci).toHaveAttribute('aria-busy', 'false'))
        expect(suggerisci).toBeEnabled()
    })

    it('Accesso: campi vuoti mostrano gli errori e non navigano', async () => {
        const user = userEvent.setup()
        render(<App schermataIniziale="auth" />)

        await user.click(screen.getByRole('button', { name: 'Accedi' }))

        const errori = screen.getAllByRole('alert')
        expect(errori).toHaveLength(2)
        expect(errori[0]).toHaveTextContent("Inserisci l'indirizzo email")
        expect(errori[1]).toHaveTextContent('Inserisci la password')
        expect(titolo('Accesso')).toBeInTheDocument()
    })

    it('Accesso: email non valida e password corta in registrazione', async () => {
        const user = userEvent.setup()
        render(<App schermataIniziale="auth" />)

        await user.click(screen.getByRole('radio', { name: 'Registrati' }))
        await user.type(screen.getByLabelText('Email'), 'giulia@')
        await user.type(screen.getByLabelText('Password'), 'corta')
        await user.click(screen.getByRole('button', { name: 'Registrati' }))

        expect(screen.getByText(/indirizzo email valido/)).toBeInTheDocument()
        expect(screen.getByText(/almeno 8 caratteri/)).toBeInTheDocument()

        // Cambiando tab gli errori vengono azzerati
        await user.click(screen.getByRole('radio', { name: 'Accedi' }))
        expect(screen.queryAllByRole('alert')).toHaveLength(0)
    })

    it('Ingresso serata: nickname vuoto mostra un errore e non entra in lobby', async () => {
        const user = userEvent.setup()
        render(<App schermataIniziale="joinEvening" />)

        await user.clear(screen.getByLabelText('Nickname'))
        await user.type(screen.getByLabelText('Nickname'), '   ')
        await user.click(screen.getByRole('button', { name: 'Sono pronto, entra nella lobby' }))

        expect(screen.getByRole('alert')).toHaveTextContent('Scegli un nickname')
        expect(titolo('Entra nella serata')).toBeInTheDocument()
    })
})

describe('Votazione e risultati: stati limite', () => {
    it('nessun locale da votare: mostra lo stato vuoto e permette di modificare i filtri', async () => {
        const user = userEvent.setup()
        render(<App schermataIniziale="voting" ristorantiIniziali={[]} />)

        expect(titolo('Votazione')).toBeInTheDocument()
        expect(screen.getByRole('heading', { name: 'Nessun locale trovato' })).toBeInTheDocument()
        expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()

        await user.click(screen.getByRole('button', { name: 'Modifica filtri' }))
        expect(titolo('Filtri Serata')).toBeInTheDocument()
    })

    it('le frecce non fanno nulla senza locali da votare', async () => {
        const onVotoCompleto = vi.fn()
        const onNavigate = vi.fn()
        const { user } = renderWithTheme(
            <VotingScreen ristoranti={[]} onVotoCompleto={onVotoCompleto} onNavigate={onNavigate} />,
        )

        await user.keyboard('{ArrowRight}{ArrowLeft}')

        expect(onVotoCompleto).not.toHaveBeenCalled()
        expect(onNavigate).not.toHaveBeenCalled()
    })

    it('votazione completa con soli dislike: i risultati lo segnalano', async () => {
        const user = userEvent.setup()
        render(<App schermataIniziale="voting" />)

        for (let i = 0; i < RISTORANTI_MOCK.length; i++) {
            await user.click(screen.getByRole('button', { name: 'Scarta questo locale' }))
        }

        expect(titolo('Risultati Finali')).toBeInTheDocument()
        expect(screen.getByRole('note')).toHaveTextContent('Non hai messo like a nessun locale')
        expect(screen.queryByText('Ti piace')).not.toBeInTheDocument()
    })

    it('passa tutti i voti espressi a onVotoCompleto', async () => {
        const onVotoCompleto = vi.fn()
        const onNavigate = vi.fn()
        const due = RISTORANTI_MOCK.slice(0, 2)
        const { user } = renderWithTheme(
            <VotingScreen ristoranti={due} onVotoCompleto={onVotoCompleto} onNavigate={onNavigate} />,
        )

        await user.keyboard('{ArrowLeft}')
        await user.keyboard('{ArrowRight}')

        expect(onVotoCompleto).toHaveBeenCalledWith({ [due[0].id]: 'dislike', [due[1].id]: 'like' })
        expect(onNavigate).toHaveBeenCalledWith('results')
    })

    it('nessun risultato (nessun locale con consensi): mostra lo stato vuoto', async () => {
        const onNavigate = vi.fn()
        const { user } = renderWithTheme(
            <ResultsScreen ristoranti={[]} onSelezionaRistorante={vi.fn()} onNavigate={onNavigate} />,
        )

        expect(screen.getByRole('heading', { name: 'Nessun risultato disponibile' })).toBeInTheDocument()
        expect(screen.queryByRole('list')).not.toBeInTheDocument()

        await user.click(screen.getByRole('button', { name: 'Modifica filtri' }))
        expect(onNavigate).toHaveBeenCalledWith('filters')
    })

    it('accesso diretto ai risultati senza aver votato: nessun avviso né badge', () => {
        renderWithTheme(<ResultsScreen ristoranti={RISTORANTI_MOCK} onSelezionaRistorante={vi.fn()} onNavigate={vi.fn()} />)

        expect(screen.getAllByRole('listitem')).toHaveLength(3)
        expect(screen.queryByRole('note')).not.toBeInTheDocument()
        expect(screen.queryByText('Ti piace')).not.toBeInTheDocument()
    })
})

describe('Dati mancanti ed errori di sistema', () => {
    const locale: Ristorante = {
        id: 'x1',
        nome: 'Bistrot Senza Dati',
        distanzaKm: 2,
        prezzo: '$',
        fonte: 'OpenStreetMap',
        tags: [],
    }

    it('locale non selezionato: mostra lo stato dedicato', () => {
        renderWithTheme(<RestaurantDetailScreen ristorante={undefined} onAggiungiTag={vi.fn()} onNavigate={vi.fn()} />)

        expect(screen.getByRole('heading', { name: 'Locale non disponibile' })).toBeInTheDocument()
    })

    it('campi opzionali assenti: rating n.d., avviso allergeni di default, sito non disponibile, nessun tag', () => {
        renderWithTheme(<RestaurantDetailScreen ristorante={locale} onAggiungiTag={vi.fn()} onNavigate={vi.fn()} />)

        expect(screen.getByText('Rating: n.d. · Fonte: OpenStreetMap')).toBeInTheDocument()
        expect(screen.getByRole('note')).toHaveTextContent('Verificare direttamente con il locale')
        expect(screen.queryByRole('link', { name: /Sito Ufficiale/ })).not.toBeInTheDocument()
        expect(screen.getByText('Sito non disponibile')).toBeInTheDocument()
        // Senza indirizzo la mappa cerca comunque per nome
        expect(screen.getByRole('link', { name: /Apri Mappa/ })).toHaveAttribute(
            'href',
            'https://www.google.com/maps/search/?api=1&query=Bistrot%20Senza%20Dati',
        )
        expect(screen.getByText(/Nessun tag ancora/)).toBeInTheDocument()
    })

    it('lista locali vuota: anche il dettaglio gestisce l\'assenza di dati', () => {
        render(<App schermataIniziale="restaurantDetail" ristorantiIniziali={[]} />)

        expect(screen.getByRole('heading', { name: 'Locale non disponibile' })).toBeInTheDocument()
    })

    it('Lobby: se la copia negli appunti fallisce il link compare già selezionato da copiare a mano', async () => {
        const user = userEvent.setup()
        render(<App schermataIniziale="lobby" />)
        vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('NotAllowedError'))

        await user.click(screen.getByRole('button', { name: 'Copia il link della serata' }))

        const campo = await screen.findByLabelText('Copia il link manualmente')
        const link = `${window.location.origin}/?invito=XYZ`
        expect(campo).toHaveValue(link)
        expect(campo).toHaveAttribute('readonly')
        expect(campo).toHaveFocus()
        expect((campo as HTMLInputElement).selectionStart).toBe(0)
        expect((campo as HTMLInputElement).selectionEnd).toBe(link.length)
        expect(screen.getByRole('status')).toHaveTextContent('Impossibile copiare il link della serata')
    })
})

describe('Swipe: robustezza dei gesti', () => {
    it('uno swipe rapido (rilascio senza pointermove intermedio) registra comunque il voto', () => {
        const onVotoCompleto = vi.fn()
        renderWithTheme(
            <VotingScreen ristoranti={RISTORANTI_MOCK.slice(0, 1)} onVotoCompleto={onVotoCompleto} onNavigate={vi.fn()} />,
        )
        const card = screen.getByRole('group', { name: /trascina a destra per votare/ })

        fireEvent.pointerDown(card, { clientX: 100, pointerId: 1 })
        fireEvent.pointerUp(card, { clientX: 300, pointerId: 1 })

        expect(onVotoCompleto).toHaveBeenCalledWith({ [RISTORANTI_MOCK[0].id]: 'like' })
    })

    it('uscire dalla card senza aver premuto non registra voti', () => {
        const onVotoCompleto = vi.fn()
        renderWithTheme(<VotingScreen ristoranti={RISTORANTI_MOCK} onVotoCompleto={onVotoCompleto} onNavigate={vi.fn()} />)
        const card = screen.getByRole('group', { name: /trascina a destra per votare/ })

        fireEvent.pointerLeave(card, { clientX: 500, pointerId: 1 })

        expect(onVotoCompleto).not.toHaveBeenCalled()
        expect(screen.getByRole('heading', { level: 1, name: `Votazione (1/${RISTORANTI_MOCK.length})` })).toBeInTheDocument()
    })
})
