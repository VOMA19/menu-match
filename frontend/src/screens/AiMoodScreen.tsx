import { AlertTriangle, Check, Leaf, Loader2, MapPin, Smile, Sparkles, Sun } from 'lucide-react'
import { useState } from 'react'
import { ScreenHeader } from '../components/ScreenHeader'
import { useTimer } from '../hooks/useTimer'
import type { FiltriSerata, ScreenId } from '../types/menuMatch'

interface AiMoodScreenProps {
    filtri: FiltriSerata
    onChangeFiltri: (filtri: FiltriSerata) => void
    onNavigate: (screen: ScreenId) => void
}

const ESEMPIO_DESCRIZIONE =
    'Pranzo informale con colleghi, vegetariani e spazio esterno vicino al campus'

/** MU-Fig.7 — Configurazione Mood con IA */
export function AiMoodScreen({ filtri, onChangeFiltri, onNavigate }: AiMoodScreenProps) {
    const [descrizione, setDescrizione] = useState(ESEMPIO_DESCRIZIONE)
    const [caricamento, setCaricamento] = useState(false)
    const programma = useTimer()
    const descrizioneVuota = descrizione.trim().length === 0
    const [suggeriti, setSuggeriti] = useState({
        mood: 'Informale',
        dieta: 'Vegetariana',
        zona: 'Campus',
        spazio: "All'aperto" as 'Interno' | "All'aperto",
    })

    const handleSuggerisci = () => {
        if (descrizioneVuota) return
        setCaricamento(true)
        programma(() => {
            setSuggeriti({
                mood: 'Informale',
                dieta: 'Vegetariana',
                zona: 'Campus',
                spazio: "All'aperto",
            })
            setCaricamento(false)
        }, 400)
    }

    const handleConferma = () => {
        const nuoviFiltri: FiltriSerata = {
            ...filtri,
            atmosfera: 'Informale',
            dieta: 'Vegetariano',
            zonaLabel: suggeriti.zona,
            zonaDaVerificare: true,
            spazio: suggeriti.spazio,
        }
        onChangeFiltri(nuoviFiltri)
        onNavigate('filters')
    }

    const righe = [
        { etichetta: 'Mood', valore: suggeriti.mood, icona: Smile },
        { etichetta: 'Dieta', valore: suggeriti.dieta, icona: Leaf },
    ]

    return (
        <div className="flex min-h-full flex-col bg-canvas">
            <ScreenHeader
                title="Filtri Serata"
                subtitle="Configurazione mood con IA"
                onBack={() => onNavigate('filters')}
                backLabel="Torna ai filtri serata"
            />

            <main className="flex flex-1 animate-fade-up flex-col gap-5 px-6 py-6">
                <section className="rounded-2xl border border-ai-border bg-gradient-to-br from-ai-soft via-surface to-surface p-4 shadow-sm">
                    <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-ink">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ai text-white">
                            <Sparkles className="h-4 w-4" aria-hidden="true" />
                        </span>
                        Descrivi la serata
                    </h2>
                    <label htmlFor="descrizione-serata" className="sr-only">
                        Descrivi la serata a parole
                    </label>
                    <textarea
                        id="descrizione-serata"
                        value={descrizione}
                        onChange={(event) => setDescrizione(event.target.value)}
                        rows={4}
                        placeholder="Es. cena tranquilla per 4, vegetariani, zona centro"
                        aria-describedby="descrizione-aiuto"
                        className="field resize-none leading-relaxed [--ring:var(--color-ai)] focus:border-ai-border"
                    />
                    <p id="descrizione-aiuto" className="mt-1.5 flex justify-between text-[11px] text-muted">
                        <span>{descrizioneVuota ? 'Scrivi qualcosa per ricevere i suggerimenti' : ''}</span>
                        <span>{descrizione.length} caratteri</span>
                    </p>

                    <button
                        type="button"
                        aria-label="Suggerisci filtri con l'intelligenza artificiale"
                        onClick={handleSuggerisci}
                        disabled={caricamento || descrizioneVuota}
                        aria-busy={caricamento}
                        className="btn-ai mt-2"
                    >
                        {caricamento ? (
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        ) : (
                            <Sparkles className="h-4 w-4" aria-hidden="true" />
                        )}
                        Suggerisci filtri IA
                    </button>
                </section>

                <section aria-label="Filtri estratti dall'IA" className="flex flex-col gap-2">
                    <h2 className="section-title mb-1">Filtri estratti</h2>
                    <div
                        className={`card divide-y divide-line overflow-hidden transition-opacity ${
                            caricamento ? 'opacity-50' : ''
                        }`}
                    >
                        {righe.map(({ etichetta, valore, icona: Icona }) => (
                            <div key={etichetta} className="flex items-center justify-between px-4 py-3">
                                <span className="flex items-center gap-2.5 text-sm font-medium text-ink">
                                    <Icona className="h-4 w-4 text-ai-fg" aria-hidden="true" />
                                    {etichetta}
                                </span>
                                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-muted">
                                    {valore}
                                    <Check className="h-3.5 w-3.5 text-brand-fg" aria-hidden="true" />
                                </span>
                            </div>
                        ))}
                        <div className="flex items-center justify-between bg-warn-soft px-4 py-3">
                            <span className="flex items-center gap-2.5 text-sm font-medium text-ink">
                                <MapPin className="h-4 w-4 text-warn" aria-hidden="true" />
                                Zona
                            </span>
                            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-warn">
                                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                                {suggeriti.zona} · verifica
                            </span>
                        </div>
                        <div className="flex items-center justify-between px-4 py-3">
                            <span className="flex items-center gap-2.5 text-sm font-medium text-ink">
                                <Sun className="h-4 w-4 text-ai-fg" aria-hidden="true" />
                                Spazio
                            </span>
                            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-muted">
                                {suggeriti.spazio}
                                <Check className="h-3.5 w-3.5 text-brand-fg" aria-hidden="true" />
                            </span>
                        </div>
                    </div>
                </section>
            </main>

            <footer className="footer-bar">
                <button
                    type="button"
                    aria-label="Conferma o modifica i filtri suggeriti"
                    onClick={handleConferma}
                    className="btn-primary"
                >
                    <Check className="h-5 w-5" aria-hidden="true" />
                    Conferma / modifica
                </button>
            </footer>
        </div>
    )
}
