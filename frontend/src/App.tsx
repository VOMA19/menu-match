import { ChevronDown, ChevronUp } from 'lucide-react'
import { useState } from 'react'
import type { CSSProperties } from 'react'
import {
    CODICE_INVITO_DEMO,
    FILTRI_DEFAULT,
    NOME_CREATORE_DEMO,
    PARTECIPANTI_INIZIALI,
    RISTORANTI_MOCK,
} from './data/mockData'
import { AiMoodScreen } from './screens/AiMoodScreen'
import { AuthScreen } from './screens/AuthScreen'
import { FiltersScreen } from './screens/FiltersScreen'
import { HomeScreen } from './screens/HomeScreen'
import { JoinEveningScreen } from './screens/JoinEveningScreen'
import { LobbyScreen } from './screens/LobbyScreen'
import { RestaurantDetailScreen } from './screens/RestaurantDetailScreen'
import { ResultsScreen } from './screens/ResultsScreen'
import { VotingScreen } from './screens/VotingScreen'
import { ThemeProvider } from './theme/ThemeProvider'
import type {
    FiltriSerata,
    Partecipante,
    Ristorante,
    ScreenId,
    VotiUtente,
} from './types/menuMatch'
import { aggiungiContributoTag } from './utils/tagCommunity'

/** Elenco delle schermate per il demo switcher (riferimento MU-Fig.1 ÷ MU-Fig.10). */
const SCREENS: { id: ScreenId; label: string }[] = [
    { id: 'home', label: 'MU-Fig.1 · Home' },
    { id: 'filters', label: 'MU-Fig.2 · Filtri Serata' },
    { id: 'lobby', label: 'MU-Fig.3 · Lobby Realtime' },
    { id: 'voting', label: 'MU-Fig.4/8 · Votazione + Sintesi IA' },
    { id: 'results', label: 'MU-Fig.5 · Risultati Finali' },
    { id: 'restaurantDetail', label: 'MU-Fig.6 · Dettaglio Locale' },
    { id: 'aiMood', label: 'MU-Fig.7 · Mood con IA' },
    { id: 'auth', label: 'MU-Fig.9 · Accesso / Registrazione' },
    { id: 'joinEvening', label: 'MU-Fig.10 · Ingresso Serata' },
]

/**
 * Altezza della barra chiusa del Demo Switcher: py-2 (2 × 0.5rem) + riga text-xs (1rem) + bordo superiore.
 * Le schermate la leggono da --switcher-h per non finire sotto la barra.
 */
const ALTEZZA_DEMO_SWITCHER = 'calc(2rem + 1px)'

interface MenuMatchAppProps {
    /** Dataset iniziale dei locali (iniettabile nei test per simulare liste vuote). */
    ristorantiIniziali?: Ristorante[]
    schermataIniziale?: ScreenId
    /** Stato di accesso iniziale: gli ospiti non possono aggiungere tag community. */
    utenteRegistratoIniziale?: boolean
    /** Mostra la barra di navigazione rapida per la revisione (non fa parte del design finale). */
    demoSwitcher?: boolean
}

function MenuMatchApp({
    ristorantiIniziali = RISTORANTI_MOCK,
    schermataIniziale = 'home',
    utenteRegistratoIniziale = false,
    demoSwitcher = true,
}: MenuMatchAppProps) {
    const [screen, setScreen] = useState<ScreenId>(schermataIniziale)
    const [filtri, setFiltri] = useState<FiltriSerata>(FILTRI_DEFAULT)
    const [partecipanti, setPartecipanti] = useState<Partecipante[]>(PARTECIPANTI_INIZIALI)
    const [ristoranti, setRistoranti] = useState<Ristorante[]>(ristorantiIniziali)
    const [idSelezionato, setIdSelezionato] = useState<string | undefined>(ristorantiIniziali[0]?.id)
    /** null = l'utente non ha ancora completato la votazione. */
    const [voti, setVoti] = useState<VotiUtente | null>(null)
    /** Tag community già segnalati dall'utente corrente, per locale (un contributo per tag). */
    const [mieiTag, setMieiTag] = useState<Record<string, string[]>>({})
    const [switcherAperto, setSwitcherAperto] = useState(false)
    const [utenteRegistrato, setUtenteRegistrato] = useState(utenteRegistratoIniziale)

    const ristoranteSelezionato = ristoranti.find((ristorante) => ristorante.id === idSelezionato) ?? ristoranti[0]

    const handleTogglePartecipante = (id: string) => {
        setPartecipanti((precedenti) =>
            precedenti.map((partecipante) =>
                partecipante.id === id && partecipante.stato === 'In attesa'
                    ? { ...partecipante, stato: 'Pronto' }
                    : partecipante,
            ),
        )
    }

    const handleJoin = (nuovoPartecipante: Partecipante) => {
        setPartecipanti((precedenti) => [...precedenti, nuovoPartecipante])
    }

    const handleAggiungiTag = (ristoranteId: string, label: string) => {
        if (mieiTag[ristoranteId]?.includes(label)) return
        setRistoranti((precedenti) =>
            precedenti.map((ristorante) =>
                ristorante.id === ristoranteId
                    ? { ...ristorante, tagCommunity: aggiungiContributoTag(ristorante.tagCommunity, label) }
                    : ristorante,
            ),
        )
        setMieiTag((precedenti) => ({
            ...precedenti,
            [ristoranteId]: [...(precedenti[ristoranteId] ?? []), label],
        }))
    }

    const cambiaScreen = (prossima: ScreenId) => {
        setScreen(prossima)
        window.scrollTo?.({ top: 0 })
    }

    const renderScreen = () => {
        switch (screen) {
            case 'home':
                return <HomeScreen codiceAtteso={CODICE_INVITO_DEMO} onNavigate={cambiaScreen} />
            case 'filters':
                return <FiltersScreen filtri={filtri} onChangeFiltri={setFiltri} onNavigate={cambiaScreen} />
            case 'aiMood':
                return <AiMoodScreen filtri={filtri} onChangeFiltri={setFiltri} onNavigate={cambiaScreen} />
            case 'auth':
                return <AuthScreen onAccesso={() => setUtenteRegistrato(true)} onNavigate={cambiaScreen} />
            case 'joinEvening':
                return (
                    <JoinEveningScreen
                        nomeCreatore={NOME_CREATORE_DEMO}
                        codiceInvito={CODICE_INVITO_DEMO}
                        numeroInLobby={partecipanti.length}
                        onJoin={handleJoin}
                        onNavigate={cambiaScreen}
                    />
                )
            case 'lobby':
                return (
                    <LobbyScreen
                        codiceInvito={CODICE_INVITO_DEMO}
                        partecipanti={partecipanti}
                        onTogglePartecipante={handleTogglePartecipante}
                        onNavigate={cambiaScreen}
                    />
                )
            case 'voting':
                return <VotingScreen ristoranti={ristoranti} onVotoCompleto={setVoti} onNavigate={cambiaScreen} />
            case 'results':
                return (
                    <ResultsScreen
                        ristoranti={ristoranti}
                        votiUtente={voti}
                        onSelezionaRistorante={(ristorante) => setIdSelezionato(ristorante.id)}
                        onNavigate={cambiaScreen}
                    />
                )
            case 'restaurantDetail':
                return (
                    <RestaurantDetailScreen
                        ristorante={ristoranteSelezionato}
                        mieiTag={ristoranteSelezionato ? (mieiTag[ristoranteSelezionato.id] ?? []) : []}
                        utenteRegistrato={utenteRegistrato}
                        onAggiungiTag={handleAggiungiTag}
                        onNavigate={cambiaScreen}
                    />
                )
            default:
                return <HomeScreen codiceAtteso={CODICE_INVITO_DEMO} onNavigate={cambiaScreen} />
        }
    }

    return (
        <div
            className="app-backdrop min-h-dvh sm:py-6"
            style={demoSwitcher ? ({ '--switcher-h': ALTEZZA_DEMO_SWITCHER } as CSSProperties) : undefined}
        >
            <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col overflow-clip bg-canvas shadow-2xl shadow-slate-900/15 dark:shadow-black/60 sm:min-h-[calc(100dvh-3rem)] sm:rounded-[2.5rem] sm:ring-1 sm:ring-slate-900/5 dark:sm:ring-white/10">
                <div className="flex flex-1 flex-col [&>*]:flex-1">{renderScreen()}</div>
            </div>

            {/* Demo Switcher: barra di navigazione rapida per la revisione (non fa parte del design UI finale). */}
            {demoSwitcher && (
                <div className="fixed inset-x-0 bottom-0 z-50 flex justify-center">
                    <div className="w-full max-w-md rounded-t-2xl border border-b-0 border-line bg-surface/90 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_30px_rgb(15_23_42/0.08)] backdrop-blur-md">
                        <button
                            type="button"
                            aria-expanded={switcherAperto}
                            aria-controls="demo-switcher-panel"
                            aria-label="Apri o chiudi il menu di navigazione rapida tra le schermate"
                            onClick={() => setSwitcherAperto((precedente) => !precedente)}
                            className="flex w-full items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-muted focus-ring"
                        >
                            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                            Demo Switcher · {screen}
                            {switcherAperto ? (
                                <ChevronDown className="h-3 w-3" aria-hidden="true" />
                            ) : (
                                <ChevronUp className="h-3 w-3" aria-hidden="true" />
                            )}
                        </button>
                        {switcherAperto && (
                            <nav
                                id="demo-switcher-panel"
                                aria-label="Navigazione rapida tra le schermate di Menu Match"
                                className="grid animate-fade-up grid-cols-1 gap-1 border-t border-line p-2"
                            >
                                {SCREENS.map((item) => (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => {
                                            cambiaScreen(item.id)
                                            setSwitcherAperto(false)
                                        }}
                                        aria-current={screen === item.id ? 'page' : undefined}
                                        className={`rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors focus-ring ${
                                            screen === item.id
                                                ? 'bg-brand-soft text-brand-fg'
                                                : 'text-muted hover:bg-raised'
                                        }`}
                                    >
                                        {item.label}
                                    </button>
                                ))}
                            </nav>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}

/** Radice dell'app: il ThemeProvider gestisce dark mode (predefinita) e tema chiaro. */
export default function App(props: MenuMatchAppProps) {
    return (
        <ThemeProvider>
            <MenuMatchApp {...props} />
        </ThemeProvider>
    )
}
