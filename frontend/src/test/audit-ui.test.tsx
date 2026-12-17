/**
 * Test di regressione per l'audit UI/UX e accessibilità (GitHub Issue #23).
 */
import { fireEvent, render, screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import App from '../App'
import { RISTORANTI_MOCK } from '../data/mockData'
import { RestaurantDetailScreen } from '../screens/RestaurantDetailScreen'
import { VotingScreen } from '../screens/VotingScreen'
import { linkMappa } from '../utils/linkEsterni'
import { renderWithTheme } from './utils'

const titolo = (nome: string | RegExp) => screen.getByRole('heading', { level: 1, name: nome })

describe('Dettaglio locale: link esterni reali', () => {
    const locale = RISTORANTI_MOCK[0]

    it('linkMappa codifica nome e indirizzo nella ricerca di Google Maps', () => {
        expect(linkMappa({ nome: 'Trattoria A', indirizzo: 'Via Belenzani 12, Trento' })).toBe(
            'https://www.google.com/maps/search/?api=1&query=Trattoria%20A%20Via%20Belenzani%2012%2C%20Trento',
        )
        expect(linkMappa({ nome: 'Caffè & Co' })).toBe(
            'https://www.google.com/maps/search/?api=1&query=Caff%C3%A8%20%26%20Co',
        )
    })

    it('"Apri Mappa" e "Sito Ufficiale" sono link che si aprono in una nuova scheda', () => {
        renderWithTheme(<RestaurantDetailScreen ristorante={locale} onAggiungiTag={vi.fn()} onNavigate={vi.fn()} />)

        const mappa = screen.getByRole('link', { name: /Apri Mappa/ })
        expect(mappa).toHaveAttribute('href', linkMappa(locale))
        expect(mappa).toHaveAttribute('target', '_blank')
        expect(mappa.getAttribute('rel')).toContain('noopener')
        expect(mappa).toHaveAccessibleName('Apri Mappa (si apre in una nuova scheda)')

        const sito = screen.getByRole('link', { name: /Sito Ufficiale/ })
        expect(sito).toHaveAttribute('href', locale.sitoUfficiale)
        expect(sito).toHaveAttribute('target', '_blank')
        expect(sito.getAttribute('rel')).toContain('noopener')

        // Nessun pulsante "finto" che mostra solo un toast
        expect(screen.queryByRole('button', { name: /mappa|sito/i })).not.toBeInTheDocument()
    })

    it('il footer dei risultati porta al vincitore con un\'etichetta coerente', async () => {
        const user = userEvent.setup()
        render(<App schermataIniziale="results" />)

        const cta = screen.getByRole('button', { name: /Vedi il vincitore/ })
        expect(cta).toHaveTextContent('Vedi il vincitore')
        await user.click(cta)

        expect(titolo('Dettaglio Locale')).toBeInTheDocument()
        expect(screen.getByRole('heading', { level: 2, name: RISTORANTI_MOCK[0].nome })).toBeInTheDocument()
    })
})

describe('Dettaglio locale: tag community', () => {
    it('gli ospiti vedono il pulsante "Aggiungi Tag" disabilitato con il motivo', async () => {
        const onNavigate = vi.fn()
        const { user } = renderWithTheme(
            <RestaurantDetailScreen ristorante={RISTORANTI_MOCK[0]} onAggiungiTag={vi.fn()} onNavigate={onNavigate} />,
        )

        const aggiungi = screen.getByRole('button', { name: 'Aggiungi un tag community' })
        expect(aggiungi).toBeDisabled()
        expect(aggiungi).toHaveAccessibleDescription(/riservata agli utenti registrati/)

        await user.click(screen.getByRole('button', { name: 'Accedi o registrati' }))
        expect(onNavigate).toHaveBeenCalledWith('auth')
    })

    it('dopo l\'accesso l\'utente registrato può aggiungere tag', async () => {
        const user = userEvent.setup()
        render(<App schermataIniziale="auth" />)

        await user.type(screen.getByLabelText('Email'), 'giulia@esempio.it')
        await user.type(screen.getByLabelText('Password'), 'segreta123')
        await user.click(screen.getByRole('button', { name: 'Accedi' }))

        await user.click(screen.getByRole('button', { name: /Apri o chiudi il menu di navigazione rapida/ }))
        await user.click(screen.getByRole('button', { name: /Dettaglio Locale/ }))

        expect(screen.getByRole('button', { name: 'Aggiungi un tag community' })).toBeEnabled()
    })

    it('il toast "Tag aggiunto" usa un\'icona di conferma, non di link esterno', async () => {
        const { user, container } = renderWithTheme(
            <RestaurantDetailScreen ristorante={RISTORANTI_MOCK[1]} utenteRegistrato onAggiungiTag={vi.fn()} onNavigate={vi.fn()} />,
        )

        await user.click(screen.getByRole('button', { name: 'Aggiungi un tag community' }))
        await user.click(screen.getByRole('button', { name: 'Aggiungi il tag Veloce' }))

        const toast = screen.getByRole('status')
        expect(toast).toHaveTextContent('Tag "Veloce" aggiunto')
        expect(toast.querySelector('svg.lucide-check')).not.toBeNull()
        expect(container.querySelector('[role="status"] svg.lucide-external-link')).toBeNull()
    })
})

describe('Mood IA: stato iniziale', () => {
    it('parte senza filtri estratti e senza CTA, poi li mostra dopo il suggerimento', async () => {
        const user = userEvent.setup()
        render(<App schermataIniziale="aiMood" />)

        expect(titolo('Descrivi la serata')).toBeInTheDocument()
        expect(screen.queryByRole('heading', { level: 2, name: 'Descrivi la serata' })).not.toBeInTheDocument()
        expect(
            screen.getByText('Descrivi la serata e premi Suggerisci: i filtri compariranno qui'),
        ).toBeInTheDocument()
        expect(screen.queryByRole('button', { name: 'Applica ai filtri' })).not.toBeInTheDocument()

        await user.click(screen.getByRole('button', { name: "Suggerisci filtri con l'intelligenza artificiale" }))

        expect(await screen.findByRole('button', { name: 'Applica ai filtri' })).toBeInTheDocument()
        const filtri = screen.getByRole('region', { name: 'Filtri estratti' })
        expect(within(filtri).getByText('Atmosfera')).toBeInTheDocument()
        expect(within(filtri).queryByText('Mood')).not.toBeInTheDocument()
        expect(within(filtri).getByText('Vegetariana')).toBeInTheDocument()
        expect(screen.queryByText(/i filtri compariranno qui/)).not.toBeInTheDocument()
    })

    it('durante l\'elaborazione prepara il testo alternativo allo spinner (movimento ridotto)', async () => {
        const user = userEvent.setup()
        render(<App schermataIniziale="aiMood" />)

        await user.click(screen.getByRole('button', { name: "Suggerisci filtri con l'intelligenza artificiale" }))
        expect(screen.getByText('Elaborazione…')).toHaveClass('spinner-text')
    })
})

describe('Votazione: robustezza e coerenza', () => {
    const card = () => screen.getByRole('group', { name: /trascina a destra per votare/ })

    it('pointercancel riporta la card al centro senza registrare voti', () => {
        const onVotoCompleto = vi.fn()
        renderWithTheme(<VotingScreen ristoranti={RISTORANTI_MOCK} onVotoCompleto={onVotoCompleto} onNavigate={vi.fn()} />)

        fireEvent.pointerDown(card(), { clientX: 100, pointerId: 1 })
        fireEvent.pointerMove(card(), { clientX: 400, pointerId: 1 })
        expect(card().style.transform).toContain('translateX(300px)')

        fireEvent.pointerCancel(card(), { clientX: 400, pointerId: 1 })

        expect(card().style.transform).toContain('translateX(0px)')
        expect(onVotoCompleto).not.toHaveBeenCalled()
        expect(titolo(`Votazione (1/${RISTORANTI_MOCK.length})`)).toBeInTheDocument()

        // Un pointerup tardivo dopo l'annullamento non vota
        fireEvent.pointerUp(card(), { clientX: 400, pointerId: 1 })
        expect(titolo(`Votazione (1/${RISTORANTI_MOCK.length})`)).toBeInTheDocument()
    })

    it('la card lascia lo scroll verticale al browser (niente touch-none)', () => {
        renderWithTheme(<VotingScreen ristoranti={RISTORANTI_MOCK} onVotoCompleto={vi.fn()} onNavigate={vi.fn()} />)

        expect(card()).not.toHaveClass('touch-none')
        expect(card().style.touchAction).toBe('pan-y')
    })

    it('la barra di avanzamento ha la stessa grandezza di aria-valuenow', async () => {
        const { user } = renderWithTheme(
            <VotingScreen ristoranti={RISTORANTI_MOCK} onVotoCompleto={vi.fn()} onNavigate={vi.fn()} />,
        )
        const totale = RISTORANTI_MOCK.length
        const barra = screen.getByRole('progressbar')

        expect(barra).toHaveAttribute('aria-valuenow', '1')
        expect(barra.style.width).toBe(`${(1 / totale) * 100}%`)

        await user.keyboard('{ArrowRight}')
        expect(barra).toHaveAttribute('aria-valuenow', '2')
        expect(barra.style.width).toBe(`${(2 / totale) * 100}%`)
    })

    it('le frecce non votano quando il focus è in un campo o nella navigazione', async () => {
        const onVotoCompleto = vi.fn()
        const { user } = renderWithTheme(
            <>
                <input aria-label="Campo di prova" />
                <nav aria-label="Navigazione di prova">
                    <button type="button">Voce</button>
                </nav>
                <VotingScreen ristoranti={RISTORANTI_MOCK.slice(0, 1)} onVotoCompleto={onVotoCompleto} onNavigate={vi.fn()} />
            </>,
        )

        await user.click(screen.getByLabelText('Campo di prova'))
        await user.keyboard('{ArrowRight}')
        screen.getByRole('button', { name: 'Voce' }).focus()
        await user.keyboard('{ArrowLeft}')
        expect(onVotoCompleto).not.toHaveBeenCalled()

        screen.getByRole('button', { name: 'Mi piace, vota questo locale' }).focus()
        await user.keyboard('{ArrowRight}')
        expect(onVotoCompleto).toHaveBeenCalledWith({ [RISTORANTI_MOCK[0].id]: 'like' })
    })

    it('usa il glossario italiano: "Mi piace" e "Scarta"', () => {
        renderWithTheme(<VotingScreen ristoranti={RISTORANTI_MOCK} onVotoCompleto={vi.fn()} onNavigate={vi.fn()} />)

        expect(screen.getByRole('button', { name: 'Mi piace, vota questo locale' })).toBeInTheDocument()
        expect(screen.getByRole('button', { name: 'Scarta questo locale' })).toBeInTheDocument()
        expect(screen.queryByText(/^(Like|Nope|Dislike)$/)).not.toBeInTheDocument()
    })
})

describe('Filtri serata', () => {
    it('la zona parte vuota con placeholder e il riepilogo compare solo dopo averla indicata', async () => {
        const user = userEvent.setup()
        render(<App schermataIniziale="filters" />)

        const posizione = screen.getByLabelText('Posizione')
        expect(posizione).toHaveValue('')
        expect(posizione).toHaveAttribute('placeholder', 'Es. Trento centro')
        expect(screen.queryByText(/raggio \d+ km/)).not.toBeInTheDocument()

        await user.type(posizione, 'Trento centro')
        expect(screen.getByText('Trento centro · raggio 2 km')).toBeInTheDocument()
    })

    it('le opzioni sono radio nativi: le frecce spostano la selezione nel gruppo', async () => {
        const user = userEvent.setup()
        render(<App schermataIniziale="filters" />)

        const prezzo = screen.getByRole('group', { name: 'Prezzo' })
        await user.click(within(prezzo).getByRole('radio', { name: '$' }))
        expect(within(prezzo).getByRole('radio', { name: '$' })).toHaveFocus()

        await user.keyboard('{ArrowRight}')
        expect(within(prezzo).getByRole('radio', { name: '$$' })).toBeChecked()
        expect(within(prezzo).getByRole('radio', { name: '$$' })).toHaveFocus()
    })

    it('Prezzo, Atmosfera e Dieta stanno in un\'unica card con etichette al femminile uniformi', () => {
        render(<App schermataIniziale="filters" />)

        const prezzo = screen.getByRole('group', { name: 'Prezzo' })
        const card = prezzo.parentElement as HTMLElement
        expect(within(card).getByRole('group', { name: 'Atmosfera' })).toBeInTheDocument()
        expect(within(card).getByRole('group', { name: 'Dieta' })).toBeInTheDocument()
        expect(screen.getByRole('radio', { name: 'Vegetariana' })).toBeChecked()
        expect(screen.getByRole('radio', { name: 'Vegana' })).toBeInTheDocument()
    })
})

describe('Accesso, Lobby e Ingresso serata', () => {
    it('Accedi/Registrati è un gruppo di radio navigabile con le frecce', async () => {
        const user = userEvent.setup()
        render(<App schermataIniziale="auth" />)

        await user.click(screen.getByRole('radio', { name: 'Accedi' }))
        await user.keyboard('{ArrowRight}')

        expect(screen.getByRole('radio', { name: 'Registrati' })).toBeChecked()
        expect(screen.getByRole('button', { name: 'Registrati' })).toHaveAttribute('type', 'submit')
        expect(screen.getByRole('button', { name: 'Entra come ospite' })).toBeInTheDocument()
    })

    it('Lobby: solo i partecipanti "In attesa" sono interattivi e le etichette rispecchiano il testo', () => {
        render(<App schermataIniziale="lobby" />)

        const elenco = screen.getByRole('list')
        const pulsanti = within(elenco).getAllByRole('button')
        expect(pulsanti).toHaveLength(1)
        expect(pulsanti[0]).toHaveAccessibleName('Luca: In attesa, segna come pronto')
        expect(within(elenco).getByText('(Creatore)').closest('li')).toHaveTextContent('Marco')
        expect(screen.queryByText(/clicca/i)).not.toBeInTheDocument()
    })

    it('Ingresso: "Altro..." mostra il campo "Specifica"', async () => {
        const user = userEvent.setup()
        render(<App schermataIniziale="joinEvening" />)

        expect(screen.queryByLabelText('Specifica')).not.toBeInTheDocument()
        await user.click(screen.getByRole('button', { name: 'Altro...' }))
        await user.type(screen.getByLabelText('Specifica'), 'Senza lattosio')
        expect(screen.getByLabelText('Specifica')).toHaveValue('Senza lattosio')

        await user.click(screen.getByRole('button', { name: 'Altro...' }))
        expect(screen.queryByLabelText('Specifica')).not.toBeInTheDocument()
    })

    it('Home: il pulsante ospite usa "Entra come ospite"', () => {
        render(<App />)
        expect(screen.getByRole('button', { name: 'Entra come ospite con il codice invito' })).toHaveTextContent(
            'Entra come ospite',
        )
    })
})

describe('Layout: spazio per il Demo Switcher', () => {
    it('imposta --switcher-h quando il Demo Switcher è presente', () => {
        const { container } = render(<App />)
        expect((container.firstElementChild as HTMLElement).style.getPropertyValue('--switcher-h')).not.toBe('')
    })

    it('senza Demo Switcher la variabile non è impostata (fallback a 0px)', () => {
        const { container } = render(<App demoSwitcher={false} />)
        expect((container.firstElementChild as HTMLElement).style.getPropertyValue('--switcher-h')).toBe('')
        expect(screen.queryByRole('button', { name: /Apri o chiudi il menu di navigazione rapida/ })).not.toBeInTheDocument()
    })
})
