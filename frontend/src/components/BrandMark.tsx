import { Sparkles } from 'lucide-react'

interface BrandMarkProps {
  compact?: boolean
}

export function BrandMark({ compact = false }: BrandMarkProps) {
  return (
    <div className="flex items-center gap-3">
      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-mint text-ink shadow-glow">
        <Sparkles className="h-4 w-4" strokeWidth={2.4} />
      </div>
      {!compact && (
        <div className="leading-none">
          <p className="text-[16px] font-semibold tracking-[-0.02em] text-paper">Orbit</p>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">AI workspace</p>
        </div>
      )}
    </div>
  )
}
