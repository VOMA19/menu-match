import { Check, Copy, Crown, Play } from 'lucide-react'
import { useState } from 'react'
import { ScreenHeader } from '../components/ScreenHeader'
import { useTimer } from '../hooks/useTimer'
import type { Partecipante, ScreenId } from '../types/menuMatch'

interface LobbyScreenProps {
    codiceInvito: string
    partecipanti: Partecipante[]
    onTogglePartecipante: (id: string) => void
    onNavigate: (screen: ScreenId) => void
}

/** Colori avatar deterministici in base al nome. */
const COLORI_AVATAR = [
    'from-orange-400 to-orange-600',
    'from-emerald-400 to-emerald-700',
    'from-sky-400 to-sky-600',
    'from-violet-400 to-violet-600',
    'from-rose-400 to-rose-600',
    'from-amber-400 to-amber-600',
]

const coloreAvatar = (nome: string) => {
    const somma = [...nome].reduce((totale, carattere) => totale + carattere.charCodeAt(0), 0)
    return COLORI_AVATAR[somma % COLORI_AVATAR.length]
}

/** MU-Fig.3 — Lobby Realtime */
export function LobbyScreen({
    codiceInvito,
    partecipanti,
    onTogglePartecipante,
    onNavigate,
}: LobbyScreenProps) {
    const [copia, setCopia] = useState<'idle' | 'copiato' | 'errore'>('idle')
    const programma = useTimer()
    const pronti = partecipanti.filter((partecipante) => partecipante.stato === 'Pronto').length
    const linkSerata = `${window.location.origin}/?invito=${encodeURIComponent(codiceInvito)}`

    const handleCopia = async () => {
        try {
            await navigator.clipboard.writeText(linkSerata)
            setCopia('copiato')
        } catch {
            // Clipboard non disponibile (contesto non sicuro o permesso negato).
            setCopia('errore')
        }
        programma(() => setCopia('idle'), 2000)
    }

    return (
        <div className="flex min-h-full flex-col bg-canvas">
            <ScreenHeader
                title="Lobby Realtime"
                subtitle={
                    <span className="inline-flex items-center gap-2">
                        <span className="relative flex h-2 w-2" aria-hidden="true">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                        </span>
                        In attesa dei partecipanti
                    </span>
                }
                onBack={() => onNavigate('filters')}
                backLabel="Torna ai filtri serata"
            />

            <main className="flex flex-1 animate-fade-up flex-col gap-6 px-6 py-6">
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-dashed border-brand-fg/40 bg-brand-soft px-4 py-4">
                    <div>
                        <p className="text-xs font-medium uppercase tracking-wider text-brand-fg/70">Codice invito</p>
                        <p className="font-mono text-2xl font-bold tracking-[0.25em] text-brand-fg">
                            <span className="sr-only">Codice: </span>
                            {codiceInvito}
                        </p>
                    </div>
                    <button
                        type="button"
                        aria-label="Copia il link della serata"
                        onClick={handleCopia}
                        className="flex items-center gap-1.5 rounded-xl bg-brand px-3.5 py-2.5 text-sm font-semibold text-white shadow-md shadow-brand/25 transition-all hover:bg-brand-dark active:scale-[0.97] focus-ring"
                    >
                        {copia === 'copiato' ? (
                            <>
                                <Check className="h-4 w-4 animate-pop" aria-hidden="true" />
                                Copiato!
                            </>
                        ) : copia === 'errore' ? (
                            <>
                                <Copy className="h-4 w-4" aria-hidden="true" />
                                Copia non riuscita
                            </>
                        ) : (
                            <>
                                <Copy className="h-4 w-4" aria-hidden="true" />
                                Copia Link
                            </>
                        )}
                    </button>
                    <span role="status" className="sr-only">
                        {copia === 'copiato'
                            ? 'Link della serata copiato negli appunti'
                            : copia === 'errore'
                              ? 'Impossibile copiare il link della serata'
                              : ''}
                    </span>
                </div>

                <section aria-label="Elenco partecipanti">
                    <div className="mb-3 flex items-center justify-between">
                        <h2 className="section-title">Partecipanti ({partecipanti.length})</h2>
                        <span className="text-xs font-medium text-muted">
                            {pronti}/{partecipanti.length} pronti
                        </span>
                    </div>
                    <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-line" aria-hidden="true">
                        <div
                            className="h-full rounded-full bg-brand-fg transition-all duration-500"
                            style={{ width: `${partecipanti.length ? (pronti / partecipanti.length) * 100 : 0}%` }}
                        />
                    </div>
                    <ul className="flex flex-col gap-2">
                        {partecipanti.map((partecipante) => (
                            <li key={partecipante.id} className="animate-fade-up">
                                <button
                                    type="button"
                                    aria-label={`${partecipante.nome}: ${partecipante.stato}${
                                        partecipante.stato === 'In attesa' ? ', clicca per segnare come pronto' : ''
                                    }`}
                                    onClick={() => onTogglePartecipante(partecipante.id)}
                                    className="card flex w-full items-center justify-between px-4 py-3 text-left transition-all hover:border-line-strong hover:shadow-md active:scale-[0.99] focus-ring"
                                >
                                    <span className="flex items-center gap-3">
                                        <span
                                            className={`relative flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br text-sm font-bold text-white shadow-sm ${coloreAvatar(
                                                partecipante.nome,
                                            )}`}
                                            aria-hidden="true"
                                        >
                                            {partecipante.nome.charAt(0).toUpperCase()}
                                            {partecipante.isCreatore && (
                                                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-surface shadow">
                                                    <Crown className="h-3 w-3 text-accent" />
                                                </span>
                                            )}
                                        </span>
                                        <span className="text-sm font-semibold text-ink">
                                            {partecipante.nome}
                                            {partecipante.isCreatore && (
                                                <span className="ml-1.5 text-xs font-normal text-muted">(Creatore)</span>
                                            )}
                                        </span>
                                    </span>
                                    <span
                                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                                            partecipante.stato === 'Pronto'
                                                ? 'bg-brand-soft text-brand-fg'
                                                : 'bg-warn-soft text-warn'
                                        }`}
                                    >
                                        <span
                                            className={`h-1.5 w-1.5 rounded-full ${
                                                partecipante.stato === 'Pronto' ? 'bg-brand-fg' : 'animate-pulse bg-warn'
                                            }`}
                                            aria-hidden="true"
                                        />
                                        {partecipante.stato}
                                    </span>
                                </button>
                            </li>
                        ))}
                    </ul>
                </section>

                <p className="text-center text-xs italic text-muted">Solo il Creatore avvia la votazione</p>
            </main>

            <footer className="footer-bar">
                <button
                    type="button"
                    aria-label="Inizia la votazione"
                    onClick={() => onNavigate('voting')}
                    className="btn-primary"
                >
                    <Play className="h-5 w-5" aria-hidden="true" />
                    Inizia Votazione
                </button>
            </footer>
        </div>
    )
}
