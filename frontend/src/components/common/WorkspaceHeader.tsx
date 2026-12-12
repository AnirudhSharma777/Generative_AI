import { Menu } from 'lucide-react'
import type { ReactNode } from 'react'
import { UserMenu } from './UserMenu'

interface WorkspaceHeaderProps {
  icon: ReactNode
  title: string
  subtitle: string
  onOpenSidebar: () => void
  actions?: ReactNode
}

/** Shared top bar for every workspace page: mobile menu, page identity and optional actions. */
export function WorkspaceHeader({ icon, title, subtitle, onOpenSidebar, actions }: WorkspaceHeaderProps) {
  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-ink/8 bg-night/85 px-3 backdrop-blur-xl dark:border-line sm:px-6">
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
        <button type="button" onClick={onOpenSidebar} aria-label="Open sidebar" className="icon-btn lg:hidden">
          <Menu className="h-[18px] w-[18px]" />
        </button>
        <div className="hidden h-9 w-9 shrink-0 place-items-center rounded-xl border border-ink/8 bg-card text-ink/70 shadow-soft dark:border-line dark:bg-night-card dark:text-paper/75 sm:grid">
          {icon}
        </div>
        <div className="min-w-0">
          <h1 className="truncate text-sm font-semibold text-ink dark:text-paper">{title}</h1>
          <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-ink/50 dark:text-muted">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-mint-dark dark:bg-mint" aria-hidden="true" />
            {subtitle}
          </p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {actions}
        <span className="mx-1 hidden h-6 w-px bg-line sm:block" aria-hidden="true" />
        <UserMenu />
      </div>
    </header>
  )
}
