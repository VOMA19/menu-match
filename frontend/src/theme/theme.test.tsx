import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import App from '../App'
import { THEME_STORAGE_KEY, readStoredTheme } from './theme'

const html = () => document.documentElement

describe('Tema Dark/Light', () => {
    it('usa la dark mode come tema predefinito', () => {
        render(<App />)

        expect(html()).toHaveClass('dark')
        expect(html().style.colorScheme).toBe('dark')
        expect(screen.getByRole('button', { name: 'Passa al tema chiaro' })).toBeInTheDocument()
    })

    it('il toggle passa al tema chiaro e salva la preferenza in localStorage', async () => {
        const user = userEvent.setup()
        render(<App />)

        await user.click(screen.getByRole('button', { name: 'Passa al tema chiaro' }))

        expect(html()).not.toHaveClass('dark')
        expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')
        expect(screen.getByRole('button', { name: 'Passa al tema scuro' })).toBeInTheDocument()

        await user.click(screen.getByRole('button', { name: 'Passa al tema scuro' }))

        expect(html()).toHaveClass('dark')
        expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
    })

    it('ripristina la preferenza salvata al riavvio', () => {
        window.localStorage.setItem(THEME_STORAGE_KEY, 'light')
        render(<App />)

        expect(html()).not.toHaveClass('dark')
        expect(screen.getByRole('button', { name: 'Passa al tema scuro' })).toBeInTheDocument()
    })

    it('il tema resta coerente cambiando schermata', async () => {
        const user = userEvent.setup()
        render(<App />)

        await user.click(screen.getByRole('button', { name: 'Passa al tema chiaro' }))
        await user.click(screen.getByRole('button', { name: 'Crea una nuova serata' }))

        expect(screen.getByRole('heading', { level: 1, name: 'Filtri Serata' })).toBeInTheDocument()
        expect(html()).not.toHaveClass('dark')
        expect(screen.getByRole('button', { name: 'Passa al tema scuro' })).toBeInTheDocument()
    })

    it('ignora valori non validi in localStorage e torna al tema scuro', () => {
        window.localStorage.setItem(THEME_STORAGE_KEY, 'viola')
        expect(readStoredTheme()).toBe('dark')
    })

    it('funziona anche se localStorage non è disponibile', async () => {
        vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
            throw new Error('SecurityError')
        })
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new Error('SecurityError')
        })
        const user = userEvent.setup()
        render(<App />)

        expect(html()).toHaveClass('dark')
        await user.click(screen.getByRole('button', { name: 'Passa al tema chiaro' }))
        expect(html()).not.toHaveClass('dark')
    })
})
