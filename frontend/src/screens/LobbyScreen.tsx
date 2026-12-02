import { Check, Copy, Crown, Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { ScreenHeader } from '../components/ScreenHeader'
import { useTimer } from '../hooks/useTimer'
import type { Partecipante, ScreenId } from '../types/menuMatch'

interface LobbyScreenProps {
    codiceInvito: string
    partecipanti: Partecipante[]
    onTogglePartecipante: (id: string) => void
    onNavigate: (screen: ScreenId) => void
}

/** Colori avatar deterministici in base al nome (token --color-avatar-* in index.css). */
const COLORI_AVATAR = [
    'from-avatar-1-from to-avatar-1-to',
    'from-avatar-2-from to-avatar-2-to',
    'from-avatar-3-from to-avatar-3-to',
    'from-avatar-4-from to-avatar-4-to',
    'from-avatar-5-from to-avatar-5-to',
    'from-avatar-6-from to-avatar-6-to',
]

const coloreAvatar = (nome: string) => {
    const somma = [...nome].reduce((totale, carattere) => totale + carattere.charCodeAt(0), 0)
    return COLORI_AVATAR[somma % COLORI_AVATAR.length]
}

/** Nome come appare a schermo, incluso il ruolo di creatore. */
const nomeVisibile = (partecipante: Partecipante) =>
    partecipante.isCreatore ? `${partecipante.nome} (Creatore)` : partecipante.nome

/** MU-Fig.3 — Lobby Realtime */
export function LobbyScreen({
    codiceInvito,
    partecipanti,
    onTogglePartecipante,
    onNavigate,
}: LobbyScreenProps) {
    const [copia, setCopia] = useState<'idle' | 'copiato' | 'errore'>('idle')
    const programma = useTimer()
    const campoLink = useRef<HTMLInputElement>(null)
    const pronti = partecipanti.filter((partecipante) => partecipante.stato === 'Pronto').length
    const linkSerata = `${window.location.origin}/?invito=${encodeURIComponent(codiceInvito)}`

    // Se la copia automatica fallisce, il link resta in un campo già selezionato da copiare a mano.
    useEffect(() => {
        if (copia !== 'errore') return
        campoLink.current?.focus()
        campoLink.current?.select()
    }, [copia])

    const handleCopia = async () => {
        try {
            await navigator.clipboard.writeText(linkSerata)
            setCopia('copiato')
            programma(() => setCopia('idle'), 2000)
        } catch {
            // Clipboard non disponibile (contesto non sicuro o permesso negato): fallback manuale.
            setCopia('errore')
        }
    }

    return (
        <div className="flex min-h-full flex-col bg-canvas">
            <ScreenHeader
                title="Lobby Realtime"
                subtitle={
                    <span className="inline-flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-live" aria-hidden="true" />
                        In attesa dei partecipanti
                    </span>
                }
                onBack={() => onNavigate('filters')}
                backLabel="Torna ai filtri serata"
            />

            <main className="flex flex-1 animate-fade-up flex-col gap-6 px-6 py-6">
                <div className="rounded-2xl border border-dashed border-brand-fg/40 bg-brand-soft px-4 py-4">
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <p className="text-sm font-semibold text-brand-fg">Codice invito</p>
                            <p className="font-mono text-2xl font-bold tracking-[0.25em] text-brand-fg">
                                <span className="sr-only">Codice: </span>
                                {codiceInvito}
                            </p>
                        </div>
                        <button
                            type="button"
                            aria-label="Copia il link della serata"
                            onClick={handleCopia}
                            className="flex min-h-11 items-center gap-1.5 rounded-xl bg-brand px-3.5 py-2.5 text-sm font-semibold text-white shadow-md shadow-brand/25 transition-all hover:bg-brand-dark active:scale-[0.97] focus-ring"
                        >
                            {copia === 'copiato' ? (
                                <>
                                    <Check className="h-4 w-4 animate-pop" aria-hidden="true" />
                                    Copiato!
                                </>
                            ) : (
                                <>
                                    <Copy className="h-4 w-4" aria-hidden="true" />
                                    Copia Link
                                </>
                            )}
                        </button>
                    </div>
                    {copia === 'errore' && (
                        <div className="mt-3 animate-fade-up">
                            <label htmlFor="link-serata" className="mb-1.5 block text-sm font-semibold text-ink">
                                Copia il link manualmente
                            </label>
                            <input
                                id="link-serata"
                                ref={campoLink}
                                type="text"
                                readOnly
                                value={linkSerata}
                                onFocus={(event) => event.currentTarget.select()}
                                aria-describedby="link-serata-aiuto"
                                className="field font-mono text-xs"
                            />
                            <p id="link-serata-aiuto" className="mt-1.5 text-xs text-muted">
                                La copia automatica non è disponibile: il link è già selezionato.
                            </p>
                        </div>
                    )}
                    <span role="status" className="sr-only">
                        {copia === 'copiato'
                            ? 'Link della serata copiato negli appunti'
                            : copia === 'errore'
                              ? 'Impossibile copiare il link della serata: copialo manualmente dal campo selezionato'
                              : ''}
                    </span>
                </div>

                <section aria-labelledby="partecipanti-titolo">
                    <div className="mb-3 flex items-center justify-between">
                        <h2 id="partecipanti-titolo" className="section-title">
                            Partecipanti ({partecipanti.length})
                        </h2>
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
                                {partecipante.stato === 'In attesa' ? (
                                    <button
                                        type="button"
                                        aria-label={`${nomeVisibile(partecipante)}: In attesa, segna come pronto`}
                                        onClick={() => onTogglePartecipante(partecipante.id)}
                                        className="card flex w-full items-center justify-between px-4 py-3 text-left transition-all hover:border-line-strong hover:shadow-md active:scale-[0.99] focus-ring"
                                    >
                                        <RigaPartecipante partecipante={partecipante} />
                                    </button>
                                ) : (
                                    <div className="card flex w-full items-center justify-between px-4 py-3">
                                        <RigaPartecipante partecipante={partecipante} />
                                    </div>
                                )}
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

function RigaPartecipante({ partecipante }: { partecipante: Partecipante }) {
    const pronto = partecipante.stato === 'Pronto'
    return (
        <>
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
                <span className="flex flex-col">
                    <span className="text-sm font-semibold text-ink">
                        {partecipante.nome}
                        {partecipante.isCreatore && (
                            <span className="ml-1.5 text-xs font-normal text-muted">(Creatore)</span>
                        )}
                    </span>
                    {!pronto && <span className="text-xs text-muted">Segna come pronto</span>}
                </span>
            </span>
            <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                    pronto ? 'bg-brand-soft text-brand-fg' : 'bg-warn-soft text-warn'
                }`}
            >
                <span
                    className={`h-1.5 w-1.5 rounded-full ${pronto ? 'bg-brand-fg' : 'bg-warn'}`}
                    aria-hidden="true"
                />
                {partecipante.stato}
            </span>
        </>
    )
}
