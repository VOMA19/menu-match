import { ChevronRight, Link2, MapPin, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { ScreenHeader } from '../components/ScreenHeader'
import type { Atmosfera, Dieta, FiltriSerata, PriceRange, ScreenId } from '../types/menuMatch'

interface FiltersScreenProps {
    filtri: FiltriSerata
    onChangeFiltri: (filtri: FiltriSerata) => void
    onNavigate: (screen: ScreenId) => void
}

const PREZZI: PriceRange[] = ['$', '$$', '$$$']
const ATMOSFERE: Atmosfera[] = ['Informale', 'Romantico', 'Gruppi', 'Elegante']
const DIETE: Dieta[] = ['Nessuna', 'Vegetariana', 'Vegana', 'Senza glutine']

interface GruppoRadioProps<T extends string> {
    legenda: string
    nome: string
    opzioni: T[]
    valore: T
    onChange: (valore: T) => void
    /** Classi del contenitore delle opzioni (layout a griglia o riga). */
    layout: string
    classeOpzione?: string
}

/**
 * Gruppo di radio nativi con lo stile di `.option`: le frecce da tastiera spostano la
 * selezione senza codice aggiuntivo e il gruppo è annunciato tramite <fieldset>/<legend>.
 */
function GruppoRadio<T extends string>({
    legenda,
    nome,
    opzioni,
    valore,
    onChange,
    layout,
    classeOpzione = '',
}: GruppoRadioProps<T>) {
    return (
        <fieldset className="p-4">
            <legend className="section-title float-left mb-3 w-full">{legenda}</legend>
            <div className={`clear-both ${layout}`}>
                {opzioni.map((opzione) => (
                    <label key={opzione} className={`option ${classeOpzione}`}>
                        <input
                            type="radio"
                            name={nome}
                            value={opzione}
                            checked={valore === opzione}
                            onChange={() => onChange(opzione)}
                            className="sr-only"
                        />
                        {opzione}
                    </label>
                ))}
            </div>
        </fieldset>
    )
}

/** MU-Fig.2 — Filtri Serata */
export function FiltersScreen({ filtri, onChangeFiltri, onNavigate }: FiltersScreenProps) {
    const [zonaMancante, setZonaMancante] = useState(false)
    const zona = filtri.zonaLabel.trim()

    const handleGeneraLink = () => {
        if (!zona) {
            setZonaMancante(true)
            return
        }
        onNavigate('lobby')
    }
    return (
        <div className="flex min-h-full flex-col bg-canvas">
            <ScreenHeader
                title="Filtri Serata"
                subtitle="Scegli cosa cercate stasera"
                onBack={() => onNavigate('home')}
                backLabel="Torna alla home"
            />

            <main className="flex flex-1 animate-fade-up flex-col gap-4 px-6 py-6">
                <button
                    type="button"
                    aria-label="Descrivi la serata a parole con l'intelligenza artificiale"
                    onClick={() => onNavigate('aiMood')}
                    className="group flex w-full items-center justify-between rounded-2xl border border-ai-border bg-gradient-to-r from-ai-soft to-surface px-4 py-3.5 text-left text-sm font-semibold text-ai-fg shadow-sm transition-all hover:shadow-md hover:shadow-ai/10 active:scale-[0.99] focus-ring [--ring:var(--color-ai)]"
                >
                    <span className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ai text-white shadow-sm shadow-ai/30">
                            <Sparkles className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span>
                            Descrivi la serata a parole
                            <span className="block text-xs font-normal text-ai-fg">L'IA compila i filtri per te</span>
                        </span>
                    </span>
                    <ChevronRight
                        className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                    />
                </button>

                <fieldset className="card p-4">
                    <legend className="section-title float-left mb-3 w-full">Zona</legend>
                    {/* L'input interno non ha outline proprio: l'anello di focus è sul contenitore. */}
                    <div
                        className={`clear-both flex items-center gap-2 rounded-xl border bg-surface px-3 py-1.5 transition-colors focus-within:border-brand-fg has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-brand-fg dark:bg-raised ${
                            zonaMancante ? 'border-danger' : 'border-line-input'
                        }`}
                    >
                        <MapPin className="h-4 w-4 shrink-0 text-brand-fg" aria-hidden="true" />
                        <input
                            type="text"
                            aria-label="Posizione"
                            aria-invalid={zonaMancante ? true : undefined}
                            aria-describedby={zonaMancante ? 'zona-errore' : undefined}
                            value={filtri.zonaLabel}
                            onChange={(event) => {
                                onChangeFiltri({ ...filtri, zonaLabel: event.target.value, zonaDaVerificare: false })
                                setZonaMancante(false)
                            }}
                            className="min-h-11 w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted"
                            placeholder="Es. Trento centro"
                        />
                        <label htmlFor="raggio" className="sr-only">
                            Raggio in chilometri
                        </label>
                        <select
                            id="raggio"
                            value={filtri.raggioKm}
                            onChange={(event) =>
                                onChangeFiltri({ ...filtri, raggioKm: Number(event.target.value) })
                            }
                            className="min-h-11 shrink-0 rounded-lg border border-line-input bg-surface px-2 text-sm font-medium text-ink focus-ring dark:bg-raised"
                        >
                            {[1, 2, 3, 5, 10].map((km) => (
                                <option key={km} value={km}>
                                    {km} km
                                </option>
                            ))}
                        </select>
                    </div>
                    {zonaMancante && (
                        <p id="zona-errore" role="alert" className="field-error">
                            Indica una zona per cercare i locali vicini.
                        </p>
                    )}
                    {zona && (
                        <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">
                            {zona} · raggio {filtri.raggioKm} km
                            {filtri.zonaDaVerificare && <span className="tag-warn px-2 py-0.5">da verificare</span>}
                        </p>
                    )}
                </fieldset>

                <div className="card divide-y divide-line">
                    <GruppoRadio
                        legenda="Prezzo"
                        nome="prezzo"
                        opzioni={PREZZI}
                        valore={filtri.prezzo}
                        onChange={(prezzo) => onChangeFiltri({ ...filtri, prezzo })}
                        layout="flex gap-2"
                        classeOpzione="flex-1 font-semibold tracking-wider"
                    />
                    <GruppoRadio
                        legenda="Atmosfera"
                        nome="atmosfera"
                        opzioni={ATMOSFERE}
                        valore={filtri.atmosfera}
                        onChange={(atmosfera) => onChangeFiltri({ ...filtri, atmosfera })}
                        layout="grid grid-cols-2 gap-2"
                    />
                    <GruppoRadio
                        legenda="Dieta"
                        nome="dieta"
                        opzioni={DIETE}
                        valore={filtri.dieta}
                        onChange={(dieta) => onChangeFiltri({ ...filtri, dieta })}
                        layout="grid grid-cols-2 gap-2"
                    />
                </div>
            </main>

            <footer className="footer-bar">
                <button
                    type="button"
                    aria-label="Genera il link della serata e vai alla lobby"
                    onClick={handleGeneraLink}
                    className="btn-primary"
                >
                    <Link2 className="h-5 w-5" aria-hidden="true" />
                    Genera Link
                </button>
            </footer>
        </div>
    )
}
