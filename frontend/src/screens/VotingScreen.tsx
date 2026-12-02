import { Heart, Info, MapPin, SearchX, SlidersHorizontal, Sparkles, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { RestaurantCover } from '../components/RestaurantCover'
import { ScreenHeader } from '../components/ScreenHeader'
import type { Ristorante, ScreenId, VotiUtente } from '../types/menuMatch'

interface VotingScreenProps {
    ristoranti: Ristorante[]
    onVotoCompleto: (voti: VotiUtente) => void
    onNavigate: (screen: ScreenId) => void
}

const SOGLIA_SWIPE = 100

/** Le frecce non votano se l'utente sta usando un controllo che le gestisce già. */
const SELETTORE_CONTROLLI_CON_FRECCE = 'nav, select, input, textarea, [contenteditable="true"]'

/** MU-Fig.4 & MU-Fig.8 — Votazione Swipe + Sintesi IA */
export function VotingScreen({ ristoranti, onVotoCompleto, onNavigate }: VotingScreenProps) {
    const [indice, setIndice] = useState(0)
    const [voti, setVoti] = useState<VotiUtente>({})
    const [trascinamento, setTrascinamento] = useState(0)
    const [inTrascinamento, setInTrascinamento] = useState(false)
    const puntoInizio = useRef<number | null>(null)

    const ristoranteCorrente = ristoranti[indice]
    const totale = ristoranti.length
    // Stessa grandezza di aria-valuenow: la card corrente conta come già raggiunta.
    const progressoPercentuale = totale ? ((indice + 1) / totale) * 100 : 0
    const intensitaLike = Math.min(Math.max(trascinamento / SOGLIA_SWIPE, 0), 1)
    const intensitaDislike = Math.min(Math.max(-trascinamento / SOGLIA_SWIPE, 0), 1)

    const registraVoto = (voto: 'like' | 'dislike') => {
        if (!ristoranteCorrente) return
        const nuoviVoti = { ...voti, [ristoranteCorrente.id]: voto }
        setVoti(nuoviVoti)
        setTrascinamento(0)
        if (indice + 1 >= totale) {
            onVotoCompleto(nuoviVoti)
            onNavigate('results')
        } else {
            setIndice((precedente) => precedente + 1)
        }
    }

    // Scorciatoie da tastiera: ← scarta, → vota.
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return
            if (event.target instanceof Element && event.target.closest(SELETTORE_CONTROLLI_CON_FRECCE)) return
            if (event.key === 'ArrowRight') registraVoto('like')
            if (event.key === 'ArrowLeft') registraVoto('dislike')
        }
        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    })

    const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
        puntoInizio.current = event.clientX
        setInTrascinamento(true)
        // Continua a ricevere gli eventi anche se il dito/mouse esce dalla card.
        try {
            event.currentTarget.setPointerCapture?.(event.pointerId)
        } catch {
            // Puntatore non più attivo (o eventi sintetici): lo swipe funziona comunque.
        }
    }

    const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
        if (puntoInizio.current === null) return
        setTrascinamento(event.clientX - puntoInizio.current)
    }

    const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
        if (puntoInizio.current === null) return
        // Lo spostamento si calcola dall'evento: con uno "flick" rapido lo stato potrebbe non essere aggiornato.
        const spostamento = event.clientX - puntoInizio.current
        if (spostamento > SOGLIA_SWIPE) {
            registraVoto('like')
        } else if (spostamento < -SOGLIA_SWIPE) {
            registraVoto('dislike')
        } else {
            setTrascinamento(0)
        }
        puntoInizio.current = null
        setInTrascinamento(false)
    }

    /**
     * Il sistema ha interrotto il gesto (es. scroll verticale preso dal browser, chiamata in arrivo):
     * la card torna al centro e nessun voto viene registrato, qualunque fosse lo spostamento.
     */
    const handlePointerCancel = () => {
        puntoInizio.current = null
        setTrascinamento(0)
        setInTrascinamento(false)
    }

    if (!ristoranteCorrente) {
        return (
            <div className="flex min-h-full flex-col bg-canvas">
                <ScreenHeader
                    title="Votazione"
                    subtitle="Nessun locale da votare"
                    onBack={() => onNavigate('filters')}
                    backLabel="Torna ai filtri serata"
                />
                <main className="flex flex-1 animate-fade-up flex-col items-center justify-center gap-4 px-8 py-10 text-center">
                    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-raised ring-1 ring-line">
                        <SearchX className="h-7 w-7 text-muted" aria-hidden="true" />
                    </span>
                    <h2 className="text-lg font-bold text-ink">Nessun locale trovato</h2>
                    <p className="text-sm leading-relaxed text-muted">
                        Nessun locale corrisponde ai filtri della serata. Prova ad allargare il raggio o a cambiare
                        fascia di prezzo.
                    </p>
                </main>
                <footer className="footer-bar">
                    <button type="button" onClick={() => onNavigate('filters')} className="btn-primary">
                        <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
                        Modifica filtri
                    </button>
                </footer>
            </div>
        )
    }

    return (
        <div className="flex min-h-full flex-col bg-canvas">
            <ScreenHeader
                title={`Votazione (${indice + 1}/${totale})`}
                subtitle={
                    <>
                        Trascina la card o usa i pulsanti
                        {/* Il suggerimento sulle frecce ha senso solo con mouse/trackpad. */}
                        <span className="hidden pointer-fine:inline"> · frecce ← → da tastiera</span>
                    </>
                }
            >
                <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/15">
                    <div
                        className="h-full rounded-full bg-gradient-to-r from-live to-brand transition-all duration-500"
                        style={{ width: `${progressoPercentuale}%` }}
                        role="progressbar"
                        aria-valuenow={indice + 1}
                        aria-valuemin={1}
                        aria-valuemax={totale}
                        aria-label="Avanzamento votazione"
                    />
                </div>
            </ScreenHeader>

            <main className="flex flex-1 flex-col items-center justify-center px-6 py-6">
                <div key={ristoranteCorrente.id} className="relative w-full max-w-sm animate-pop">
                    {indice + 1 < totale && (
                        <div
                            className="absolute inset-x-4 -bottom-3 top-3 rounded-3xl border border-line bg-surface/80 shadow-sm"
                            aria-hidden="true"
                        />
                    )}
                    <div
                        role="group"
                        aria-label={`${ristoranteCorrente.nome}: trascina a destra per votare, a sinistra per scartare`}
                        onPointerDown={handlePointerDown}
                        onPointerMove={handlePointerMove}
                        onPointerUp={handlePointerUp}
                        onPointerCancel={handlePointerCancel}
                        onPointerLeave={handlePointerUp}
                        style={{
                            transform: `translateX(${trascinamento}px) rotate(${trascinamento / 20}deg)`,
                            touchAction: 'pan-y',
                        }}
                        className={`relative w-full cursor-grab select-none overflow-hidden rounded-3xl border border-line bg-surface shadow-xl shadow-slate-900/10 active:cursor-grabbing dark:shadow-black/50 ${
                            inTrascinamento ? '' : 'transition-transform duration-300'
                        }`}
                    >
                        <RestaurantCover seed={ristoranteCorrente.id} className="h-48">
                            <span className="absolute left-4 top-4 rounded-full bg-surface/90 px-2.5 py-1 text-xs font-bold tracking-wider text-ink ring-1 ring-line shadow-sm backdrop-blur">
                                {ristoranteCorrente.prezzo}
                            </span>
                            <span
                                className="absolute left-4 top-14 -rotate-12 rounded-lg border-[3px] border-brand-fg bg-surface/95 px-3 py-1 text-lg font-extrabold uppercase tracking-wider text-brand-fg"
                                style={{ opacity: intensitaLike }}
                                aria-hidden="true"
                            >
                                Mi piace
                            </span>
                            <span
                                className="absolute right-4 top-14 rotate-12 rounded-lg border-[3px] border-danger bg-surface/95 px-3 py-1 text-lg font-extrabold uppercase tracking-wider text-danger"
                                style={{ opacity: intensitaDislike }}
                                aria-hidden="true"
                            >
                                Scarta
                            </span>
                        </RestaurantCover>
                        <div className="flex flex-col gap-3 p-5">
                            <div>
                                <h2 className="text-xl font-bold tracking-tight text-ink">{ristoranteCorrente.nome}</h2>
                                <p className="mt-0.5 flex items-center gap-1 text-sm text-muted">
                                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                                    {ristoranteCorrente.distanzaKm.toString().replace('.', ',')} km ·{' '}
                                    {ristoranteCorrente.prezzo} · Fonte: {ristoranteCorrente.fonte}
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                {ristoranteCorrente.tags.map((tag) => (
                                    <span key={tag} className="tag">
                                        {tag}
                                    </span>
                                ))}
                            </div>

                            {ristoranteCorrente.sintesiIA ? (
                                <div className="rounded-2xl border border-ai-border bg-gradient-to-br from-ai-soft to-surface p-3.5">
                                    <p className="flex items-center gap-1.5 text-xs font-semibold text-ai-fg">
                                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                                        Sintesi IA
                                    </p>
                                    <p className="mt-1.5 text-sm leading-relaxed text-ink">
                                        {ristoranteCorrente.sintesiIA.testo}
                                    </p>
                                    <p className="mt-1 text-xs text-muted">{ristoranteCorrente.sintesiIA.fonte}</p>
                                </div>
                            ) : (
                                <div className="flex items-center gap-2 rounded-2xl border border-line bg-canvas p-3.5">
                                    <Info className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                                    <p className="text-sm text-muted">
                                        Sintesi IA non disponibile per questo locale.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>

            <footer className="pb-screen-bottom flex items-center justify-center gap-10 px-6 pt-2">
                <button
                    type="button"
                    aria-label="Scarta questo locale"
                    onClick={() => registraVoto('dislike')}
                    className="flex h-16 w-16 items-center justify-center rounded-full bg-surface text-danger shadow-lg shadow-danger/15 ring-1 ring-danger/25 transition-all hover:-translate-y-0.5 hover:bg-danger/10 active:scale-90 focus-ring [--ring:var(--color-danger)] dark:shadow-black/40"
                >
                    <X className="h-7 w-7" strokeWidth={2.5} aria-hidden="true" />
                </button>
                <button
                    type="button"
                    aria-label="Mi piace, vota questo locale"
                    onClick={() => registraVoto('like')}
                    className="flex h-20 w-20 items-center justify-center rounded-full bg-brand text-white shadow-xl shadow-brand/30 transition-all hover:-translate-y-0.5 hover:bg-brand-dark active:scale-90 focus-ring"
                >
                    <Heart className="h-8 w-8 fill-current" aria-hidden="true" />
                </button>
            </footer>
        </div>
    )
}
