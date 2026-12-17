import { AlertTriangle, Check, ExternalLink, Globe, Info, Lock, Map as MapIcon, Plus, SearchX, Star, Tags } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { RestaurantCover } from '../components/RestaurantCover'
import { ScreenHeader } from '../components/ScreenHeader'
import { useTimer } from '../hooks/useTimer'
import { VOCABOLARIO_TAG_COMMUNITY } from '../types/menuMatch'
import type { Ristorante, ScreenId } from '../types/menuMatch'
import { linkMappa } from '../utils/linkEsterni'
import { SOGLIA_VISIBILITA_PUBBLICA } from '../utils/tagCommunity'

interface RestaurantDetailScreenProps {
    /** Può mancare se la lista dei locali è vuota: in quel caso si mostra uno stato dedicato. */
    ristorante: Ristorante | undefined
    /** Tag già segnalati dall'utente corrente su questo locale (un solo contributo per tag). */
    mieiTag?: string[]
    /** Gli ospiti vedono i tag ma non possono aggiungerne (RF-08: solo utenti registrati). */
    utenteRegistrato?: boolean
    onAggiungiTag: (ristoranteId: string, label: string) => void
    onNavigate: (screen: ScreenId) => void
}

type TipoToast = 'successo' | 'info'

interface Toast {
    messaggio: string
    tipo: TipoToast
}

/** Icona coerente con il tipo di notifica. */
const ICONA_TOAST: Record<TipoToast, LucideIcon> = {
    successo: Check,
    info: Info,
}

const AVVISO_ALLERGENI_DEFAULT = 'Verificare direttamente con il locale in caso di intolleranze gravi'

/** MU-Fig.6 — Dettaglio Locale */
export function RestaurantDetailScreen({
    ristorante,
    mieiTag = [],
    utenteRegistrato = false,
    onAggiungiTag,
    onNavigate,
}: RestaurantDetailScreenProps) {
    const [toast, setToast] = useState<Toast | null>(null)
    const [selettoreAperto, setSelettoreAperto] = useState(false)
    const programma = useTimer()

    const mostraToast = (messaggio: string, tipo: TipoToast = 'info') => {
        setToast({ messaggio, tipo })
        programma(() => setToast(null), 2000)
    }

    if (!ristorante) {
        return (
            <div className="flex min-h-full flex-col bg-canvas">
                <ScreenHeader
                    title="Dettaglio Locale"
                    onBack={() => onNavigate('results')}
                    backLabel="Torna ai risultati finali"
                />
                <main className="flex flex-1 animate-fade-up flex-col items-center justify-center gap-4 px-8 py-10 text-center">
                    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-raised ring-1 ring-line">
                        <SearchX className="h-7 w-7 text-muted" aria-hidden="true" />
                    </span>
                    <h2 className="text-lg font-bold text-ink">Locale non disponibile</h2>
                    <p className="text-sm leading-relaxed text-muted">
                        Non è stato selezionato nessun locale. Torna ai risultati per sceglierne uno.
                    </p>
                </main>
            </div>
        )
    }

    const handleAggiungiTag = (label: string) => {
        if (!utenteRegistrato || mieiTag.includes(label)) return
        onAggiungiTag(ristorante.id, label)
        setSelettoreAperto(false)
        mostraToast(`Tag "${label}" aggiunto`, 'successo')
    }

    const tagCommunity = ristorante.tagCommunity ?? []
    const IconaToast = toast ? ICONA_TOAST[toast.tipo] : null

    return (
        <div className="flex min-h-full flex-col bg-canvas">
            <ScreenHeader
                title="Dettaglio Locale"
                onBack={() => onNavigate('results')}
                backLabel="Torna ai risultati finali"
            />

            <main className="pb-screen-bottom flex flex-1 animate-fade-up flex-col gap-5 px-6 pt-6">
                <div className="card overflow-hidden">
                    <RestaurantCover seed={ristorante.id} className="h-44" />
                    <div className="flex flex-col gap-3 p-4">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <h2 className="text-xl font-bold tracking-tight text-ink">{ristorante.nome}</h2>
                                <p className="mt-0.5 text-sm text-muted">
                                    Rating: {ristorante.ratingLabel ?? 'n.d.'} · Fonte: {ristorante.fonte}
                                </p>
                                {ristorante.indirizzo && (
                                    <p className="mt-0.5 text-sm text-muted">{ristorante.indirizzo}</p>
                                )}
                            </div>
                            {ristorante.ratingLabel && (
                                <span
                                    className="inline-flex shrink-0 items-center gap-1 rounded-full bg-warn-soft px-2.5 py-1 text-sm font-bold text-warn ring-1 ring-warn-border"
                                    aria-hidden="true"
                                >
                                    <Star className="h-3.5 w-3.5 fill-current" />
                                    {ristorante.ratingLabel}
                                </span>
                            )}
                        </div>

                        {ristorante.tags.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                                {ristorante.tags.map((tag) => (
                                    <span key={tag} className="tag">
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <div
                    role="note"
                    className="flex items-start gap-2.5 rounded-2xl border border-warn-border bg-warn-soft p-3.5"
                >
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warn" aria-hidden="true" />
                    <p className="text-sm text-warn-ink">{ristorante.allergeniAvviso || AVVISO_ALLERGENI_DEFAULT}</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <a
                        href={linkMappa(ristorante)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Apri Mappa (si apre in una nuova scheda)"
                        className="btn-secondary gap-1.5 whitespace-nowrap px-3"
                    >
                        <MapIcon className="h-4 w-4 text-brand-fg" aria-hidden="true" />
                        Apri Mappa
                        <ExternalLink className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                    </a>
                    {ristorante.sitoUfficiale ? (
                        <a
                            href={ristorante.sitoUfficiale}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Sito Ufficiale (si apre in una nuova scheda)"
                            className="btn-secondary gap-1.5 whitespace-nowrap px-3"
                        >
                            <Globe className="h-4 w-4 text-brand-fg" aria-hidden="true" />
                            Sito Ufficiale
                            <ExternalLink className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                        </a>
                    ) : (
                        <span className="btn-secondary gap-1.5 whitespace-nowrap px-3 cursor-not-allowed text-muted opacity-70 shadow-none hover:bg-surface">
                            <Globe className="h-4 w-4" aria-hidden="true" />
                            Sito non disponibile
                        </span>
                    )}
                </div>

                <section aria-labelledby="tag-community-titolo" className="card p-4">
                    <div className="flex items-center justify-between gap-2">
                        <h3 id="tag-community-titolo" className="flex items-center gap-2 text-sm font-semibold text-ink">
                            <Tags className="h-4 w-4 text-warn" aria-hidden="true" />
                            Tag Community
                        </h3>
                        <span className="rounded-full bg-canvas px-2 py-0.5 text-xs font-medium text-muted ring-1 ring-line">
                            Solo utenti registrati
                        </span>
                    </div>

                    {tagCommunity.length > 0 ? (
                        <ul className="mt-3 flex flex-wrap gap-2" aria-label="Tag segnalati dalla community">
                            {tagCommunity.map((tag) => {
                                const inAttesa = tag.conteggio < SOGLIA_VISIBILITA_PUBBLICA
                                return (
                                    <li key={tag.label} className="tag-warn animate-pop gap-1.5">
                                        {tag.label}
                                        {inAttesa && (
                                            <span className="rounded-full bg-surface/70 px-1.5 text-xs font-semibold tabular-nums text-warn-ink dark:bg-black/20">
                                                <span aria-hidden="true">
                                                    {tag.conteggio}/{SOGLIA_VISIBILITA_PUBBLICA}
                                                </span>
                                                <span className="sr-only">
                                                    : {tag.conteggio} su {SOGLIA_VISIBILITA_PUBBLICA} segnalazioni, non
                                                    ancora pubblico
                                                </span>
                                            </span>
                                        )}
                                    </li>
                                )
                            })}
                        </ul>
                    ) : (
                        <p className="mt-3 text-sm text-muted">Nessun tag ancora: sii il primo a segnalarne uno.</p>
                    )}

                    <button
                        type="button"
                        aria-label="Aggiungi un tag community"
                        onClick={() => setSelettoreAperto((precedente) => !precedente)}
                        disabled={!utenteRegistrato}
                        aria-expanded={utenteRegistrato ? selettoreAperto : undefined}
                        aria-controls={utenteRegistrato ? 'vocabolario-tag' : undefined}
                        aria-describedby={utenteRegistrato ? undefined : 'tag-solo-registrati'}
                        className="mt-3 flex min-h-11 items-center gap-2 rounded-xl border border-dashed border-warn/50 bg-warn-soft/60 px-3 py-2 text-sm font-semibold text-warn transition-all hover:bg-warn-soft active:scale-[0.97] focus-ring [--ring:var(--color-warn)] disabled:cursor-not-allowed disabled:border-line-strong disabled:bg-transparent disabled:text-muted disabled:active:scale-100"
                    >
                        {utenteRegistrato ? (
                            <Plus
                                className={`h-4 w-4 transition-transform ${selettoreAperto ? 'rotate-45' : ''}`}
                                aria-hidden="true"
                            />
                        ) : (
                            <Lock className="h-4 w-4" aria-hidden="true" />
                        )}
                        Aggiungi Tag
                    </button>

                    {!utenteRegistrato && (
                        <p id="tag-solo-registrati" className="mt-2 text-xs leading-relaxed text-muted">
                            Come ospite puoi vedere i tag ma non aggiungerne: è una funzione riservata agli utenti
                            registrati.{' '}
                            <button
                                type="button"
                                onClick={() => onNavigate('auth')}
                                className="rounded font-semibold text-brand-fg underline underline-offset-2 focus-ring"
                            >
                                Accedi o registrati
                            </button>
                        </p>
                    )}

                    {utenteRegistrato && selettoreAperto && (
                        <div
                            id="vocabolario-tag"
                            className="mt-3 flex animate-fade-up flex-wrap gap-2 rounded-xl bg-canvas p-3 ring-1 ring-line"
                            role="group"
                            aria-label="Vocabolario tag controllato"
                        >
                            {VOCABOLARIO_TAG_COMMUNITY.map((tag) => {
                                const giaAggiunto = mieiTag.includes(tag)
                                return (
                                    <button
                                        key={tag}
                                        type="button"
                                        onClick={() => handleAggiungiTag(tag)}
                                        disabled={giaAggiunto}
                                        aria-label={giaAggiunto ? `${tag} (già aggiunto)` : `Aggiungi il tag ${tag}`}
                                        className="inline-flex min-h-11 items-center gap-1 rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm font-medium text-ink shadow-sm transition-all hover:border-warn-border hover:bg-warn-soft hover:text-warn active:scale-95 disabled:cursor-not-allowed disabled:border-brand-fg/30 disabled:bg-brand-soft disabled:text-brand-fg disabled:shadow-none focus-ring dark:bg-raised"
                                    >
                                        {giaAggiunto && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                                        {tag}
                                    </button>
                                )
                            })}
                        </div>
                    )}

                    <p className="mt-3 text-xs leading-relaxed text-muted">
                        Un tag diventa pubblico quando lo segnalano {SOGLIA_VISIBILITA_PUBBLICA} utenti distinti: il
                        contatore (es. 2/{SOGLIA_VISIBILITA_PUBBLICA}) indica le segnalazioni raccolte.
                    </p>
                </section>
            </main>

            {toast && IconaToast && (
                <div
                    role="status"
                    aria-live="polite"
                    className="fixed bottom-[calc(1rem+var(--switcher-h,0px)+env(safe-area-inset-bottom))] left-1/2 z-40 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 animate-pop items-center gap-2 whitespace-nowrap rounded-full bg-ink px-4 py-2.5 text-sm font-medium text-canvas shadow-xl shadow-black/30"
                >
                    <IconaToast className="h-4 w-4" aria-hidden="true" />
                    {toast.messaggio}
                </div>
            )}
        </div>
    )
}
