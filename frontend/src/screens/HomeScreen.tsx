import { ArrowRight, LogIn, Sparkles, Users, UtensilsCrossed, Vote } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { ThemeToggle } from '../components/ThemeToggle'
import type { ScreenId } from '../types/menuMatch'

interface HomeScreenProps {
    /** Codice della serata demo: in assenza di backend è l'unico codice valido. */
    codiceAtteso?: string
    onNavigate: (screen: ScreenId) => void
}

const PASSI = [
    { icona: Users, testo: 'Invita il gruppo' },
    { icona: Vote, testo: 'Votate con uno swipe' },
    { icona: UtensilsCrossed, testo: 'Scoprite il match' },
]

/** MU-Fig.1 — Home */
export function HomeScreen({ codiceAtteso, onNavigate }: HomeScreenProps) {
    const [codice, setCodice] = useState('')
    const [errore, setErrore] = useState<string | null>(null)

    const handleEntra = (event: FormEvent) => {
        event.preventDefault()
        const pulito = codice.trim()
        if (!pulito) {
            setErrore('Inserisci il codice invito ricevuto dal creatore della serata.')
            return
        }
        if (codiceAtteso && pulito !== codiceAtteso) {
            setErrore(`Nessuna serata trovata con il codice "${pulito}".`)
            return
        }
        setErrore(null)
        onNavigate('joinEvening')
    }

    return (
        <div className="flex min-h-full flex-col bg-canvas">
            <header className="app-header app-header-glow rounded-b-[2.5rem] px-6 pb-12 pt-[calc(3.5rem+env(safe-area-inset-top))] text-center">
                <div className="absolute right-4 top-[calc(1rem+env(safe-area-inset-top))]">
                    <ThemeToggle />
                </div>
                <div
                    className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-accent-light to-accent text-2xl font-extrabold tracking-tight text-white shadow-xl shadow-accent/30"
                    aria-hidden="true"
                >
                    MM
                </div>
                <h1 className="text-3xl font-extrabold tracking-tight text-white">Menu Match</h1>
                <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-slate-300">
                    Meno discussioni su dove andare, più tempo per stare insieme
                </p>

                <ol className="mt-8 grid grid-cols-3 gap-2" aria-label="Come funziona">
                    {PASSI.map(({ icona: Icona, testo }, indice) => (
                        <li
                            key={testo}
                            className="flex flex-col items-center gap-2 rounded-2xl bg-white/5 px-2 py-3 ring-1 ring-white/10"
                        >
                            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10">
                                <Icona className="h-4 w-4 text-header-accent" aria-hidden="true" />
                            </span>
                            <span className="text-xs font-medium leading-tight text-slate-200">
                                <span className="sr-only">Passo {indice + 1}: </span>
                                {testo}
                            </span>
                        </li>
                    ))}
                </ol>
            </header>

            <main className="flex flex-1 animate-fade-up flex-col gap-5 px-6 py-8">
                <button
                    type="button"
                    aria-label="Crea una nuova serata"
                    onClick={() => onNavigate('filters')}
                    className="btn-primary group"
                >
                    <Sparkles className="h-5 w-5" aria-hidden="true" />
                    Crea Serata
                    <ArrowRight
                        className="h-5 w-5 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                    />
                </button>

                <div className="flex items-center gap-3 text-sm font-medium text-muted">
                    <span className="h-px flex-1 bg-line" />
                    Hai un invito?
                    <span className="h-px flex-1 bg-line" />
                </div>

                <form className="card p-4" onSubmit={handleEntra} noValidate>
                    <label htmlFor="codice-invito" className="mb-2 block text-sm font-semibold text-ink">
                        Codice Invito
                    </label>
                    <div className="flex flex-col gap-2">
                        <input
                            id="codice-invito"
                            type="text"
                            placeholder="XYZ"
                            autoComplete="off"
                            maxLength={8}
                            value={codice}
                            onChange={(event) => {
                                setCodice(event.target.value.toUpperCase())
                                setErrore(null)
                            }}
                            aria-invalid={errore ? true : undefined}
                            aria-describedby={errore ? 'codice-invito-errore' : undefined}
                            className="field font-mono text-base tracking-[0.3em]"
                        />
                        <button
                            type="submit"
                            aria-label="Entra come ospite con il codice invito"
                            className="min-h-11 rounded-xl border border-brand-fg px-4 py-3 text-sm font-semibold text-brand-fg transition-all hover:bg-brand-soft active:scale-[0.97] focus-ring"
                        >
                            Entra come ospite
                        </button>
                    </div>
                    {errore && (
                        <p id="codice-invito-errore" role="alert" className="field-error">
                            {errore}
                        </p>
                    )}
                </form>
            </main>

            <footer className="pb-screen-bottom px-6 text-center">
                <button
                    type="button"
                    aria-label="Vai alla pagina di accesso o registrazione"
                    onClick={() => onNavigate('auth')}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium text-brand-fg transition-colors hover:bg-brand-soft focus-ring"
                >
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    Accedi · Registrati
                </button>
            </footer>
        </div>
    )
}
