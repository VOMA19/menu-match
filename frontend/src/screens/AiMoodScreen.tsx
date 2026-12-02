import { AlertTriangle, Check, Leaf, Loader2, MapPin, Smile, Sparkles, Sun } from 'lucide-react'
import { useState } from 'react'
import { ScreenHeader } from '../components/ScreenHeader'
import { useTimer } from '../hooks/useTimer'
import type { Atmosfera, Dieta, FiltriSerata, ScreenId } from '../types/menuMatch'

interface AiMoodScreenProps {
    filtri: FiltriSerata
    onChangeFiltri: (filtri: FiltriSerata) => void
    onNavigate: (screen: ScreenId) => void
}

interface FiltriSuggeriti {
    atmosfera: Atmosfera
    dieta: Dieta
    zona: string
    spazio: 'Interno' | "All'aperto"
}

const ESEMPIO_DESCRIZIONE =
    'Pranzo informale con colleghi, vegetariani e spazio esterno vicino al campus'

/*
 * Generazione SIMULATA: in attesa del backend IA i filtri estratti sono fissi e arrivano
 * dopo un breve ritardo. Quando l'endpoint sarà disponibile, sostituire questa costante
 * e il timer in handleSuggerisci con la chiamata reale (passando `descrizione`).
 */
const SUGGERIMENTO_SIMULATO: FiltriSuggeriti = {
    atmosfera: 'Informale',
    dieta: 'Vegetariana',
    zona: 'Campus',
    spazio: "All'aperto",
}
const RITARDO_SIMULATO_MS = 400

/** MU-Fig.7 — Configurazione Mood con IA */
export function AiMoodScreen({ filtri, onChangeFiltri, onNavigate }: AiMoodScreenProps) {
    const [descrizione, setDescrizione] = useState(ESEMPIO_DESCRIZIONE)
    const [caricamento, setCaricamento] = useState(false)
    /** null finché l'utente non ha chiesto i suggerimenti. */
    const [suggeriti, setSuggeriti] = useState<FiltriSuggeriti | null>(null)
    const programma = useTimer()
    const descrizioneVuota = descrizione.trim().length === 0

    const handleSuggerisci = () => {
        if (descrizioneVuota) return
        setCaricamento(true)
        programma(() => {
            setSuggeriti(SUGGERIMENTO_SIMULATO)
            setCaricamento(false)
        }, RITARDO_SIMULATO_MS)
    }

    const handleApplica = () => {
        if (!suggeriti) return
        onChangeFiltri({
            ...filtri,
            atmosfera: suggeriti.atmosfera,
            dieta: suggeriti.dieta,
            zonaLabel: suggeriti.zona,
            zonaDaVerificare: true,
            spazio: suggeriti.spazio,
        })
        onNavigate('filters')
    }

    return (
        <div className="flex min-h-full flex-col bg-canvas">
            <ScreenHeader
                title="Descrivi la serata"
                subtitle="L'IA trasforma la descrizione in filtri"
                onBack={() => onNavigate('filters')}
                backLabel="Torna ai filtri serata"
            />

            <main className="flex flex-1 animate-fade-up flex-col gap-5 px-6 py-6">
                <section
                    aria-label="Descrizione della serata"
                    className="rounded-2xl border border-ai-border bg-gradient-to-br from-ai-soft via-surface to-surface p-4 shadow-sm"
                >
                    {/* Il titolo visibile è l'<h1> dell'header: qui basta un'etichetta per gli screen reader. */}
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
                        className="field resize-none leading-relaxed [--ring:var(--color-ai)] focus:border-ai-fg"
                    />
                    <p id="descrizione-aiuto" className="mt-1.5 flex justify-between text-xs text-muted">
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
                            <>
                                <Loader2 className="spinner h-4 w-4 animate-spin" aria-hidden="true" />
                                <span className="spinner-text">Elaborazione…</span>
                            </>
                        ) : (
                            <Sparkles className="h-4 w-4" aria-hidden="true" />
                        )}
                        Suggerisci filtri IA
                    </button>
                </section>

                <section aria-labelledby="filtri-estratti-titolo" className="flex flex-col gap-2">
                    <h2 id="filtri-estratti-titolo" className="section-title mb-1">
                        Filtri estratti
                    </h2>
                    {suggeriti ? (
                        <div
                            className={`card divide-y divide-line overflow-hidden transition-opacity ${
                                caricamento ? 'opacity-50' : ''
                            }`}
                        >
                            <RigaFiltro icona={Smile} etichetta="Atmosfera" valore={suggeriti.atmosfera} />
                            <RigaFiltro icona={Leaf} etichetta="Dieta" valore={suggeriti.dieta} />
                            <div className="flex items-center justify-between bg-warn-soft px-4 py-3">
                                <span className="flex items-center gap-2.5 text-sm font-medium text-ink">
                                    <MapPin className="h-4 w-4 text-warn" aria-hidden="true" />
                                    Zona
                                </span>
                                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-warn">
                                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                                    {suggeriti.zona} · da verificare
                                </span>
                            </div>
                            <RigaFiltro icona={Sun} etichetta="Spazio" valore={suggeriti.spazio} />
                        </div>
                    ) : (
                        <p className="rounded-2xl border border-dashed border-line-strong px-4 py-6 text-center text-sm text-muted">
                            Descrivi la serata e premi Suggerisci: i filtri compariranno qui
                        </p>
                    )}
                </section>
            </main>

            {suggeriti && (
                <footer className="footer-bar">
                    <button type="button" onClick={handleApplica} className="btn-primary">
                        <Check className="h-5 w-5" aria-hidden="true" />
                        Applica ai filtri
                    </button>
                </footer>
            )}
        </div>
    )
}

interface RigaFiltroProps {
    icona: typeof Smile
    etichetta: string
    valore: string
}

function RigaFiltro({ icona: Icona, etichetta, valore }: RigaFiltroProps) {
    return (
        <div className="flex items-center justify-between px-4 py-3">
            <span className="flex items-center gap-2.5 text-sm font-medium text-ink">
                <Icona className="h-4 w-4 text-ai-fg" aria-hidden="true" />
                {etichetta}
            </span>
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-muted">
                {valore}
                <Check className="h-3.5 w-3.5 text-brand-fg" aria-hidden="true" />
            </span>
        </div>
    )
}
