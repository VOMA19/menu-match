import { createContext, useContext } from 'react'

export type Theme = 'dark' | 'light'

/** Chiave in localStorage (letta anche dallo script inline in index.html). */
export const THEME_STORAGE_KEY = 'menu-match-theme'

/** La dark mode è il tema predefinito dell'app. */
export const DEFAULT_THEME: Theme = 'dark'

export interface ThemeContextValue {
    theme: Theme
    toggleTheme: () => void
    setTheme: (theme: Theme) => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)

/** Legge la preferenza salvata; in assenza (o se localStorage non è disponibile) usa il default. */
export function readStoredTheme(): Theme {
    try {
        const salvato = window.localStorage.getItem(THEME_STORAGE_KEY)
        return salvato === 'light' || salvato === 'dark' ? salvato : DEFAULT_THEME
    } catch {
        return DEFAULT_THEME
    }
}

export function applyTheme(theme: Theme) {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    root.style.colorScheme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0B0F19' : '#1A2634')
}

export function useTheme(): ThemeContextValue {
    const contesto = useContext(ThemeContext)
    if (!contesto) {
        throw new Error('useTheme deve essere usato dentro <ThemeProvider>')
    }
    return contesto
}
