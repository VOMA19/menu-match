import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { userEvent } from '@testing-library/user-event'
import { ThemeProvider } from '../theme/ThemeProvider'

/** Renderizza un componente dentro ThemeProvider (necessario per ScreenHeader/ThemeToggle). */
export function renderWithTheme(ui: ReactElement) {
    return {
        user: userEvent.setup(),
        ...render(<ThemeProvider>{ui}</ThemeProvider>),
    }
}
