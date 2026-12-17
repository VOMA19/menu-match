import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../theme/theme'

interface ThemeToggleProps {
    className?: string
}

/** Pulsante discreto per passare tra tema scuro e chiaro (pensato per l'header scuro). */
export function ThemeToggle({ className = '' }: ThemeToggleProps) {
    const { theme, toggleTheme } = useTheme()
    const scuro = theme === 'dark'

    return (
        <button
            type="button"
            onClick={toggleTheme}
            aria-label={scuro ? 'Passa al tema chiaro' : 'Passa al tema scuro'}
            title={scuro ? 'Tema chiaro' : 'Tema scuro'}
            className={`touch-target relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/10 text-slate-200 transition-colors hover:bg-white/20 hover:text-white focus-ring [--ring:white] ${className}`}
        >
            {scuro ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
            )}
        </button>
    )
}
