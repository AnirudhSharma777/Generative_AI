import { Clock3, Sparkles } from 'lucide-react'
import type { ImageUsage } from '../../types/images'

export function ImageUsageIndicator({ usage }: { usage: ImageUsage | null }) {
  if (!usage) {
    return (
      <div className="rounded-2xl border border-ink/8 bg-paper/60 p-4 dark:border-paper/10 dark:bg-night-panel/60">
        <div className="flex items-center gap-2 text-xs font-semibold text-ink dark:text-paper"><Sparkles className="h-3.5 w-3.5 text-coral" /> Daily image credits</div>
        <div className="mt-3 h-1.5 animate-pulse rounded-full bg-ink/8 dark:bg-paper/10" />
        <p className="mt-2 text-[10px] text-ink/35 dark:text-paper/35">Checking today&apos;s usage...</p>
      </div>
    )
  }

  const used = usage.used
  const limit = usage.limit
  const remaining = usage.remaining
  const percentage = Math.min((used / limit) * 100, 100)

  return (
    <div className="rounded-2xl border border-ink/8 bg-paper/60 p-4 dark:border-paper/10 dark:bg-night-panel/60">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-ink dark:text-paper"><Sparkles className="h-3.5 w-3.5 text-coral" /> Daily image credits</div>
          <p className="mt-1.5 text-[11px] text-ink/45 dark:text-paper/45">{remaining} of {limit} generations remaining</p>
        </div>
        <span className="text-sm font-semibold text-ink dark:text-paper">{used} / {limit}</span>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink/8 dark:bg-paper/10"><div className="h-full rounded-full bg-coral transition-[width] duration-500" style={{ width: `${percentage}%` }} /></div>
      <p className="mt-2 flex items-center gap-1.5 text-[10px] text-ink/35 dark:text-paper/35"><Clock3 className="h-3 w-3" /> Resets at midnight UTC</p>
    </div>
  )
}
