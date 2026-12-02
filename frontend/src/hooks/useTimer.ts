import { useCallback, useEffect, useRef } from 'react'

/**
 * Restituisce `programma(fn, ms)`: esegue `fn` dopo `ms` millisecondi, annullando il timer
 * precedente e quello pendente allo smontaggio del componente (niente setState "orfani").
 */
export function useTimer() {
    const timer = useRef<number | undefined>(undefined)

    useEffect(() => () => window.clearTimeout(timer.current), [])

    return useCallback((fn: () => void, ms: number) => {
        window.clearTimeout(timer.current)
        timer.current = window.setTimeout(fn, ms)
    }, [])
}
