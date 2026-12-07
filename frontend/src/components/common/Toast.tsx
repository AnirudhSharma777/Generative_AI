import { Info, X } from 'lucide-react'
import { useEffect } from 'react'

interface ToastProps {
  message: string
  onClose: () => void
  duration?: number
}

export function Toast({ message, onClose, duration = 4000 }: ToastProps) {
  useEffect(() => {
    const timeout = window.setTimeout(onClose, duration)
    return () => window.clearTimeout(timeout)
  }, [duration, message, onClose])

  return (
    <div role="status" aria-live="polite" className="fixed left-1/2 top-5 z-50 flex w-max max-w-[calc(100%-2rem)] -translate-x-1/2 animate-slide-down items-center gap-3 rounded-2xl border border-paper/10 bg-ink py-3 pl-3.5 pr-2.5 text-sm text-paper shadow-float dark:border-ink/10 dark:bg-paper dark:text-ink">
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-coral/20 text-coral dark:bg-coral/15 dark:text-coral-dark">
        <Info className="h-4 w-4" />
      </span>
      <span className="leading-5">{message}</span>
      <button type="button" onClick={onClose} aria-label="Dismiss" className="grid h-7 w-7 shrink-0 place-items-center rounded-lg opacity-60 transition hover:bg-paper/10 hover:opacity-100 dark:hover:bg-ink/10">
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}
