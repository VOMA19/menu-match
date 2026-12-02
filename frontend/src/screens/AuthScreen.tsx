import { Lock, Mail } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { ScreenHeader } from '../components/ScreenHeader'
import type { ScreenId } from '../types/menuMatch'

interface AuthScreenProps {
    onNavigate: (screen: ScreenId) => void
}

type Tab = 'accedi' | 'registrati'

interface ErroriAuth {
    email?: string
    password?: string
}

const EMAIL_VALIDA = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const LUNGHEZZA_MINIMA_PASSWORD = 8

function validaCredenziali(email: string, password: string, tab: Tab): ErroriAuth {
    const errori: ErroriAuth = {}
    if (!email.trim()) {
        errori.email = "Inserisci l'indirizzo email."
    } else if (!EMAIL_VALIDA.test(email.trim())) {
        errori.email = 'Inserisci un indirizzo email valido (es. nome@esempio.it).'
    }
    if (!password) {
        errori.password = 'Inserisci la password.'
    } else if (tab === 'registrati' && password.length < LUNGHEZZA_MINIMA_PASSWORD) {
        errori.password = `La password deve avere almeno ${LUNGHEZZA_MINIMA_PASSWORD} caratteri.`
    }
    return errori
}

/** MU-Fig.9 — Accesso / Registrazione */
export function AuthScreen({ onNavigate }: AuthScreenProps) {
    const [tab, setTab] = useState<Tab>('accedi')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [errori, setErrori] = useState<ErroriAuth>({})

    const cambiaTab = (prossimo: Tab) => {
        setTab(prossimo)
        setErrori({})
    }

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault()
        const trovati = validaCredenziali(email, password, tab)
        setErrori(trovati)
        if (!trovati.email && !trovati.password) {
            onNavigate('joinEvening')
        }
    }

    const classeTab = (attivo: boolean) =>
        `relative z-10 flex-1 rounded-xl py-2.5 text-sm font-semibold transition-colors focus-ring ${
            attivo ? 'text-brand-fg' : 'text-muted hover:text-ink'
        }`

    return (
        <div className="flex min-h-full flex-col bg-canvas">
            <ScreenHeader
                title="Accesso"
                subtitle={tab === 'accedi' ? 'Bentornato su Menu Match' : 'Crea il tuo account'}
                onBack={() => onNavigate('home')}
                backLabel="Torna alla home"
            />

            <main className="flex flex-1 animate-fade-up flex-col gap-6 px-6 py-8">
                <div
                    role="tablist"
                    aria-label="Seleziona accesso o registrazione"
                    className="relative flex rounded-2xl border border-line bg-surface p-1 shadow-sm"
                >
                    <span
                        className={`absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-xl bg-brand-soft shadow-sm transition-transform duration-300 ${
                            tab === 'registrati' ? 'translate-x-full' : ''
                        }`}
                        aria-hidden="true"
                    />
                    <button
                        type="button"
                        role="tab"
                        aria-selected={tab === 'accedi'}
                        onClick={() => cambiaTab('accedi')}
                        className={classeTab(tab === 'accedi')}
                    >
                        Accedi
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={tab === 'registrati'}
                        onClick={() => cambiaTab('registrati')}
                        className={classeTab(tab === 'registrati')}
                    >
                        Registrati
                    </button>
                </div>

                <form className="flex flex-col gap-6" onSubmit={handleSubmit} noValidate>
                    <div className="flex flex-col gap-4">
                        <div>
                            <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-ink">
                                Email
                            </label>
                            <div className="relative">
                                <Mail
                                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                                    aria-hidden="true"
                                />
                                <input
                                    id="email"
                                    type="email"
                                    autoComplete="email"
                                    placeholder="nome@esempio.it"
                                    value={email}
                                    onChange={(event) => {
                                        setEmail(event.target.value)
                                        setErrori((precedenti) => ({ ...precedenti, email: undefined }))
                                    }}
                                    aria-invalid={errori.email ? true : undefined}
                                    aria-describedby={errori.email ? 'email-errore' : undefined}
                                    className="field pl-10"
                                />
                            </div>
                            {errori.email && (
                                <p id="email-errore" role="alert" className="field-error">
                                    {errori.email}
                                </p>
                            )}
                        </div>
                        <div>
                            <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-ink">
                                Password
                            </label>
                            <div className="relative">
                                <Lock
                                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                                    aria-hidden="true"
                                />
                                <input
                                    id="password"
                                    type="password"
                                    autoComplete={tab === 'accedi' ? 'current-password' : 'new-password'}
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(event) => {
                                        setPassword(event.target.value)
                                        setErrori((precedenti) => ({ ...precedenti, password: undefined }))
                                    }}
                                    aria-invalid={errori.password ? true : undefined}
                                    aria-describedby={errori.password ? 'password-errore' : undefined}
                                    className="field pl-10"
                                />
                            </div>
                            {errori.password && (
                                <p id="password-errore" role="alert" className="field-error">
                                    {errori.password}
                                </p>
                            )}
                        </div>
                    </div>

                    <button type="submit" className="btn-primary">
                        {tab === 'accedi' ? 'Accedi' : 'Registrati'}
                    </button>
                </form>

                <div className="flex items-center gap-3 text-xs font-medium uppercase tracking-wider text-muted">
                    <span className="h-px flex-1 bg-line" />
                    oppure
                    <span className="h-px flex-1 bg-line" />
                </div>

                <button
                    type="button"
                    aria-label="Continua come ospite"
                    onClick={() => onNavigate('home')}
                    className="btn-secondary w-full"
                >
                    Continua come ospite
                </button>
            </main>

            <footer className="px-6 pb-16 text-center">
                <p className="text-xs text-muted">Metodi di accesso: credenziali locali (CLAR-03)</p>
            </footer>
        </div>
    )
}
