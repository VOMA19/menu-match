import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { THEME_STORAGE_KEY, ThemeContext, applyTheme, readStoredTheme } from './theme'
import type { Theme } from './theme'

/** Gestisce il tema (dark predefinito) e salva la preferenza in localStorage. */
export function ThemeProvider({ children }: { children: ReactNode }) {
    const [theme, setThemeState] = useState<Theme>(readStoredTheme)

    useEffect(() => {
        applyTheme(theme)
    }, [theme])

    const setTheme = useCallback((prossimo: Theme) => {
        setThemeState(prossimo)
        try {
            window.localStorage.setItem(THEME_STORAGE_KEY, prossimo)
        } catch {
            // localStorage non disponibile (es. navigazione privata): il tema vale solo per la sessione.
        }
    }, [])

    const toggleTheme = useCallback(() => setTheme(theme === 'dark' ? 'light' : 'dark'), [theme, setTheme])

    const valore = useMemo(() => ({ theme, toggleTheme, setTheme }), [theme, toggleTheme, setTheme])

    return <ThemeContext.Provider value={valore}>{children}</ThemeContext.Provider>
}
