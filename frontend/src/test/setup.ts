import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'

beforeEach(() => {
    // Ogni test parte senza preferenza di tema salvata e senza classi residue su <html>.
    window.localStorage.clear()
    document.documentElement.className = ''
    document.documentElement.removeAttribute('style')
    // jsdom non implementa lo scroll: evita l'errore "Not implemented: window.scrollTo".
    window.scrollTo = vi.fn() as unknown as typeof window.scrollTo
})

afterEach(() => {
    cleanup()
})
