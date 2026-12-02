import { UtensilsCrossed } from 'lucide-react'
import type { ReactNode } from 'react'

const SFUMATURE = [
    'from-orange-300 via-amber-200 to-rose-200',
    'from-emerald-300 via-teal-200 to-sky-200',
    'from-rose-300 via-orange-200 to-amber-100',
    'from-sky-300 via-indigo-200 to-violet-200',
]

interface RestaurantCoverProps {
    /** Seme per scegliere la sfumatura (es. id del ristorante). */
    seed: string
    className?: string
    children?: ReactNode
}

/** Segnaposto illustrato per la foto del locale, finché non arrivano immagini reali. */
export function RestaurantCover({ seed, className = '', children }: RestaurantCoverProps) {
    const indice = [...seed].reduce((totale, carattere) => totale + carattere.charCodeAt(0), 0) % SFUMATURE.length

    return (
        <div
            className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br ${SFUMATURE[indice]} ${className}`}
        >
            <div
                className="absolute inset-0 opacity-40 [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:14px_14px]"
                aria-hidden="true"
            />
            {/* In dark mode la sfumatura pastello viene attenuata per non abbagliare. */}
            <div className="absolute inset-0 hidden bg-gradient-to-b from-canvas/25 to-canvas/60 dark:block" aria-hidden="true" />
            <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-white/60 shadow-lg shadow-black/5 backdrop-blur dark:bg-surface/70 dark:ring-1 dark:ring-white/10">
                <UtensilsCrossed className="h-7 w-7 text-slate-700 dark:text-slate-200" aria-hidden="true" />
            </span>
            {children}
        </div>
    )
}
