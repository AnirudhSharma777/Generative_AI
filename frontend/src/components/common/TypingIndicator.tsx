import type { ReactNode } from 'react'

/** "Assistant is thinking" row shown while a response is pending. */
export function TypingIndicator({ avatar, label = 'Thinking' }: { avatar: ReactNode; label?: string }) {
  return (
    <div className="flex animate-fade-up gap-3 py-5" role="status" aria-live="polite">
      {avatar}
      <div className="flex items-center gap-3 rounded-2xl rounded-tl-md border border-ink/8 bg-card px-4 py-3 shadow-soft dark:border-paper/10 dark:bg-night-panel">
        <span className="flex gap-1" aria-hidden="true">
          <i className="typing-dot" />
          <i className="typing-dot [animation-delay:0.15s]" />
          <i className="typing-dot [animation-delay:0.3s]" />
        </span>
        <span className="text-xs font-medium text-ink/50 dark:text-paper/50">{label}…</span>
      </div>
    </div>
  )
}
