import { ChevronRight, Heart, Info, MapPin, PartyPopper, SearchX, SlidersHorizontal, Trophy } from 'lucide-react'
import { RestaurantCover } from '../components/RestaurantCover'
import { ScreenHeader } from '../components/ScreenHeader'
import type { Ristorante, ScreenId, VotiUtente } from '../types/menuMatch'

interface ResultsScreenProps {
    ristoranti: Ristorante[]
    /** Voti dell'utente corrente; null se non ha ancora votato (es. accesso diretto dal demo switcher). */
    votiUtente?: VotiUtente | null
    onSelezionaRistorante: (ristorante: Ristorante) => void
    onNavigate: (screen: ScreenId) => void
}

/**
 * Classifica deterministica di esempio (RF-06): i primi 3 ristoranti del
 * dataset mock rappresentano il podio con i consensi indicati dal D1.
 */
const CONSENSI_PODIO = [
    { ristoranteId: 'r1', consensi: 4, totale: 4 },
    { ristoranteId: 'r2', consensi: 3, totale: 4 },
    { ristoranteId: 'r3', consensi: 2, totale: 4 },
]

/** Oro, argento, bronzo: token --color-medal-* in index.css. */
const STILE_MEDAGLIA = [
    'bg-medal-gold text-medal-ink',
    'bg-medal-silver text-medal-ink',
    'bg-medal-bronze text-medal-ink',
]

/** MU-Fig.5 — Risultati Finali */
export function ResultsScreen({ ristoranti, votiUtente = null, onSelezionaRistorante, onNavigate }: ResultsScreenProps) {
    const podio = CONSENSI_PODIO.map((voto) => ({
        voto,
        ristorante: ristoranti.find((r) => r.id === voto.ristoranteId),
    })).filter((item): item is { voto: (typeof CONSENSI_PODIO)[number]; ristorante: Ristorante } =>
        Boolean(item.ristorante) && item.voto.consensi > 0,
    )
    const haVotato = votiUtente !== null && Object.keys(votiUtente).length > 0
    const nessunLike = haVotato && !Object.values(votiUtente).includes('like')

    const apriDettaglio = (ristorante: Ristorante) => {
        onSelezionaRistorante(ristorante)
        onNavigate('restaurantDetail')
    }

    if (podio.length === 0) {
        return (
            <div className="flex min-h-full flex-col bg-canvas">
                <ScreenHeader title="Risultati Finali" subtitle="Nessun match questa volta" />
                <main className="flex flex-1 animate-fade-up flex-col items-center justify-center gap-4 px-8 py-10 text-center">
                    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-raised ring-1 ring-line">
                        <SearchX className="h-7 w-7 text-muted" aria-hidden="true" />
                    </span>
                    <h2 className="text-lg font-bold text-ink">Nessun risultato disponibile</h2>
                    <p className="text-sm leading-relaxed text-muted">
                        Nessun locale ha ricevuto consensi dal gruppo. Modificate i filtri e avviate una nuova
                        votazione.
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
            <ScreenHeader title="Risultati Finali" subtitle="Ecco dove andrete stasera" />

            <main className="flex flex-1 animate-fade-up flex-col gap-4 px-6 py-6">
                <div className="flex items-center justify-center gap-2 py-1">
                    <PartyPopper className="h-7 w-7 text-accent" aria-hidden="true" />
                    <h2 className="text-3xl font-extrabold tracking-tight text-brand-fg">Match!</h2>
                </div>

                {nessunLike && (
                    <div
                        role="note"
                        className="flex items-start gap-2.5 rounded-2xl border border-line bg-raised p-3.5 text-sm text-muted"
                    >
                        <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                        Non hai messo like a nessun locale: ecco comunque la classifica del gruppo.
                    </div>
                )}

                <ol className="flex flex-col gap-3">
                    {podio.map(({ voto, ristorante }, posizione) => {
                        const percentuale = (voto.consensi / voto.totale) * 100
                        const vincitore = posizione === 0
                        return (
                            <li
                                key={ristorante.id}
                                className="animate-fade-up"
                                style={{ animationDelay: `${posizione * 80}ms` }}
                            >
                                <button
                                    type="button"
                                    aria-label={`Apri il dettaglio di ${ristorante.nome}, posizione ${posizione + 1}`}
                                    onClick={() => apriDettaglio(ristorante)}
                                    className={`group w-full overflow-hidden text-left transition-all hover:-translate-y-0.5 hover:shadow-md active:scale-[0.99] focus-ring ${
                                        vincitore
                                            ? 'rounded-3xl border-2 border-brand-fg bg-surface shadow-lg shadow-brand/15'
                                            : 'card'
                                    }`}
                                >
                                    {vincitore && (
                                        <RestaurantCover seed={ristorante.id} className="h-28">
                                            <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-brand px-2.5 py-1 text-xs font-semibold text-white shadow">
                                                <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                                                Vincitore
                                            </span>
                                        </RestaurantCover>
                                    )}
                                    <div className="flex items-center gap-3 px-4 py-3.5">
                                        <span
                                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold shadow-sm ${STILE_MEDAGLIA[posizione]}`}
                                            aria-hidden="true"
                                        >
                                            {posizione + 1}
                                        </span>
                                        <div className="min-w-0 flex-1">
                                            <p
                                                className={`flex items-center gap-2 text-ink ${
                                                    vincitore ? 'text-base font-bold' : 'text-sm font-semibold'
                                                }`}
                                            >
                                                <span className="truncate">{ristorante.nome}</span>
                                                {votiUtente?.[ristorante.id] === 'like' && (
                                                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-soft px-2 py-0.5 text-xs font-semibold text-brand-fg">
                                                        <Heart className="h-3 w-3 fill-current" aria-hidden="true" />
                                                        Ti piace
                                                    </span>
                                                )}
                                            </p>
                                            <div className="mt-1.5 flex items-center gap-2">
                                                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                                                    <div
                                                        className="h-full rounded-full bg-brand-fg"
                                                        style={{ width: `${percentuale}%` }}
                                                    />
                                                </div>
                                                <span className="shrink-0 text-xs font-semibold text-muted">
                                                    Consensi: {voto.consensi}/{voto.totale}
                                                </span>
                                            </div>
                                            {!vincitore && (
                                                <p className="mt-1 flex items-center gap-1 text-xs text-muted">
                                                    <MapPin className="h-3 w-3" aria-hidden="true" />
                                                    {ristorante.distanzaKm.toString().replace('.', ',')} km
                                                </p>
                                            )}
                                        </div>
                                        <ChevronRight
                                            className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5"
                                            aria-hidden="true"
                                        />
                                    </div>
                                </button>
                            </li>
                        )
                    })}
                </ol>

                <p className="text-center text-xs italic text-muted">
                    In caso di parità vince il locale più vicino al punto centrale
                </p>
            </main>

            <footer className="footer-bar">
                <button
                    type="button"
                    aria-label="Vedi il vincitore: apri il dettaglio del locale primo classificato"
                    onClick={() => {
                        const vincitore = podio[0]?.ristorante
                        if (vincitore) {
                            onSelezionaRistorante(vincitore)
                        }
                        onNavigate('restaurantDetail')
                    }}
                    className="btn-primary"
                >
                    <Trophy className="h-5 w-5" aria-hidden="true" />
                    Vedi il vincitore
                </button>
            </footer>
        </div>
    )
}
