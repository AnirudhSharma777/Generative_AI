import { Clock3, Sparkles } from 'lucide-react'
import type { ImageUsage } from '../../types/images'

export function ImageUsageIndicator({ usage }: { usage: ImageUsage | null }) {
  if (!usage) {
    return (
      <div className="card p-4" aria-busy="true">
        <div className="flex items-center gap-2 text-[13px] font-semibold text-ink dark:text-paper"><Sparkles className="h-4 w-4 text-coral" /> Daily image credits</div>
        <div className="skeleton mt-3.5 h-2 rounded-full" />
        <p className="mt-2.5 text-xs text-ink/50 dark:text-paper/45">Checking today&apos;s usage…</p>
      </div>
    )
  }

  const used = usage.used
  const limit = usage.limit
  const remaining = usage.remaining
  const percentage = Math.min((used / limit) * 100, 100)
  const isExhausted = remaining <= 0
  const isLow = !isExhausted && remaining <= 1

  return (
    <div className="card p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[13px] font-semibold text-ink dark:text-paper"><Sparkles className="h-4 w-4 text-coral" /> Daily image credits</div>
          <p className="mt-1 text-xs text-ink/55 dark:text-paper/50">
            <span className="font-semibold text-ink dark:text-paper">{remaining}</span> of {limit} generations remaining
          </p>
        </div>
        <span className={`badge ${isExhausted ? 'badge-warning' : isLow ? 'badge-warning' : 'badge-success'}`}>
          {isExhausted ? 'Limit reached' : `${used} / ${limit} used`}
        </span>
      </div>
      <div className="mt-3.5 flex gap-1" role="meter" aria-label="Daily image credits used" aria-valuemin={0} aria-valuemax={limit} aria-valuenow={used}>
        {limit <= 12
          ? Array.from({ length: limit }, (_, index) => (
              <span key={index} className={`h-2 flex-1 rounded-full transition-colors duration-500 ${index < used ? (isExhausted ? 'bg-coral' : 'bg-ink dark:bg-mint') : 'bg-ink/8 dark:bg-paper/10'}`} />
            ))
          : <span className="h-2 flex-1 overflow-hidden rounded-full bg-ink/8 dark:bg-paper/10"><span className="block h-full rounded-full bg-coral transition-[width] duration-500" style={{ width: `${percentage}%` }} /></span>}
      </div>
      <p className="mt-2.5 flex items-center gap-1.5 text-xs text-ink/50 dark:text-paper/45"><Clock3 className="h-3.5 w-3.5" /> Resets at midnight UTC</p>
    </div>
  )
}
