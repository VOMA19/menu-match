import { Check, EyeOff, Users } from 'lucide-react'
import { useState } from 'react'
import { ScreenHeader } from '../components/ScreenHeader'
import type { Partecipante, PreferenzaAlimentare, ScreenId } from '../types/menuMatch'

interface JoinEveningScreenProps {
    nomeCreatore: string
    codiceInvito: string
    numeroInLobby: number
    onJoin: (partecipante: Partecipante) => void
    onNavigate: (screen: ScreenId) => void
}

const PREFERENZE: PreferenzaAlimentare[] = ['Vegetariana', 'Vegana', 'Senza glutine', 'Altro...']

/** MU-Fig.10 — Ingresso nella Serata */
export function JoinEveningScreen({
    nomeCreatore,
    codiceInvito,
    numeroInLobby,
    onJoin,
    onNavigate,
}: JoinEveningScreenProps) {
    const [nickname, setNickname] = useState('Giulia')
    const [preferenze, setPreferenze] = useState<PreferenzaAlimentare[]>([])
    const [nicknameMancante, setNicknameMancante] = useState(false)
    /** Testo libero mostrato solo quando è selezionato "Altro...". */
    const [altraPreferenza, setAltraPreferenza] = useState('')
    const altroSelezionato = preferenze.includes('Altro...')

    const togglePreferenza = (preferenza: PreferenzaAlimentare) => {
        setPreferenze((precedenti) =>
            precedenti.includes(preferenza)
                ? precedenti.filter((item) => item !== preferenza)
                : [...precedenti, preferenza],
        )
    }

    const handlePronto = () => {
        const nome = nickname.trim()
        if (!nome) {
            setNicknameMancante(true)
            return
        }
        onJoin({ id: `guest-${Date.now()}`, nome, stato: 'Pronto' })
        onNavigate('lobby')
    }

    return (
        <div className="flex min-h-full flex-col bg-canvas">
            <ScreenHeader
                title="Entra nella serata"
                subtitle={
                    <>
                        Serata di <span className="font-semibold text-white">{nomeCreatore}</span> ·{' '}
                        <span className="rounded-md bg-white/10 px-1.5 py-0.5 font-mono tracking-widest text-header-accent-soft">
                            {codiceInvito}
                        </span>
                    </>
                }
                onBack={() => onNavigate('home')}
                backLabel="Torna alla home"
            />

            <main className="flex flex-1 animate-fade-up flex-col gap-5 px-6 py-6">
                <div className="card flex items-center gap-4 p-4">
                    <span
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent-light to-accent text-lg font-bold text-white shadow-md shadow-accent/25"
                        aria-hidden="true"
                    >
                        {(nickname.trim().charAt(0) || '?').toUpperCase()}
                    </span>
                    <div className="flex-1">
                        <label htmlFor="nickname" className="section-title mb-1 block">
                            Nickname
                        </label>
                        <input
                            id="nickname"
                            type="text"
                            value={nickname}
                            maxLength={20}
                            autoComplete="nickname"
                            onChange={(event) => {
                                setNickname(event.target.value)
                                setNicknameMancante(false)
                            }}
                            aria-invalid={nicknameMancante ? true : undefined}
                            aria-describedby={nicknameMancante ? 'nickname-errore' : undefined}
                            className="field py-2.5 text-base font-medium"
                        />
                        {nicknameMancante && (
                            <p id="nickname-errore" role="alert" className="field-error">
                                Scegli un nickname per farti riconoscere dal gruppo.
                            </p>
                        )}
                    </div>
                </div>

                <fieldset className="card p-4">
                    <legend className="section-title float-left mb-3 w-full">Preferenze alimentari</legend>
                    <div className="clear-both flex flex-wrap gap-2" role="group" aria-label="Preferenze alimentari">
                        {PREFERENZE.map((preferenza) => {
                            const attiva = preferenze.includes(preferenza)
                            return (
                                <button
                                    key={preferenza}
                                    type="button"
                                    aria-pressed={attiva}
                                    onClick={() => togglePreferenza(preferenza)}
                                    className="option inline-flex items-center gap-1.5 rounded-full px-3.5"
                                >
                                    {attiva && <Check className="h-3.5 w-3.5 animate-pop" aria-hidden="true" />}
                                    {preferenza}
                                </button>
                            )
                        })}
                    </div>
                    {altroSelezionato && (
                        <div className="mt-3 animate-fade-up">
                            <label htmlFor="altra-preferenza" className="mb-1.5 block text-sm font-semibold text-ink">
                                Specifica
                            </label>
                            <input
                                id="altra-preferenza"
                                type="text"
                                value={altraPreferenza}
                                maxLength={40}
                                placeholder="Es. senza lattosio"
                                onChange={(event) => setAltraPreferenza(event.target.value)}
                                className="field"
                            />
                        </div>
                    )}
                    <p className="mt-3 flex items-start gap-1.5 text-xs text-muted">
                        <EyeOff className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        Usate solo per filtrare i locali: non mostrate agli altri partecipanti
                    </p>
                </fieldset>

                <div className="flex items-center gap-3 rounded-2xl border border-brand-fg/20 bg-brand-soft px-4 py-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surface shadow-sm">
                        <Users className="h-4 w-4 text-brand-fg" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-medium text-brand-fg">{numeroInLobby} partecipanti in lobby</span>
                </div>
            </main>

            <footer className="footer-bar">
                <button
                    type="button"
                    aria-label="Sono pronto, entra nella lobby"
                    onClick={handlePronto}
                    className="btn-primary"
                >
                    <Check className="h-5 w-5" aria-hidden="true" />
                    Sono Pronto
                </button>
            </footer>
        </div>
    )
}
