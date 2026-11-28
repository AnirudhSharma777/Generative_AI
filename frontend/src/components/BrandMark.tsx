import { Sparkles } from 'lucide-react'

interface BrandMarkProps {
  compact?: boolean
}

export function BrandMark({ compact = false }: BrandMarkProps) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-xl bg-ink text-paper shadow-sm dark:bg-mint dark:text-ink">
        <span className="absolute -right-2 -top-2 h-6 w-6 rounded-full bg-coral/90 blur-[1px]" />
        <Sparkles className="relative z-10 h-4 w-4" strokeWidth={2.3} />
      </div>
      {!compact && (
        <div className="leading-none">
          <p className="font-display text-[15px] font-semibold tracking-[-0.02em] text-ink dark:text-paper">Orbit</p>
          <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.18em] text-ink/45 dark:text-paper/40">AI workspace</p>
        </div>
      )}
    </div>
  )
}
