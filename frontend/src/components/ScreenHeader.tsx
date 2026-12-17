import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { ThemeToggle } from './ThemeToggle'

interface ScreenHeaderProps {
    title: string
    subtitle?: ReactNode
    /** Se presente mostra il pulsante "indietro" con questa etichetta accessibile. */
    onBack?: () => void
    backLabel?: string
    children?: ReactNode
}

/** Header scuro condiviso da tutte le schermate di Menu Match. */
export function ScreenHeader({ title, subtitle, onBack, backLabel = 'Torna indietro', children }: ScreenHeaderProps) {
    return (
        <header className="app-header">
            <div className="flex items-center gap-3">
                {onBack && (
                    <button
                        type="button"
                        aria-label={backLabel}
                        onClick={onBack}
                        className="touch-target relative -ml-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-ring [--ring:white]"
                    >
                        <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                    </button>
                )}
                <div className="min-w-0 flex-1">
                    <h1 className="truncate text-xl font-bold tracking-tight text-white">{title}</h1>
                    {subtitle && <p className="mt-0.5 text-sm text-slate-300">{subtitle}</p>}
                </div>
                <ThemeToggle />
            </div>
            {children}
        </header>
    )
}
