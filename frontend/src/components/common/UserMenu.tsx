import { ChevronDown, Clock3, Cloud, LogOut } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { UserAvatar } from './UserAvatar'

/** Header account control: profile menu when signed in, login/sign-up when browsing as a guest. */
export function UserMenu() {
  const navigate = useNavigate()
  const { user, isAuthenticated, logout } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen) return
    const handlePointerDown = (event: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setIsOpen(false)
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  if (!isAuthenticated) {
    return (
      <div className="flex items-center gap-2">
        <span className="badge hidden border border-line bg-night-card text-muted md:inline-flex" title="Guest chats are kept for this browser tab only">
          <Clock3 className="h-3 w-3 text-mint" /> Guest · temporary
        </span>
        <Link to="/login" className="btn btn-ghost btn-sm">Log in</Link>
        <Link to="/register" className="btn btn-primary btn-sm hidden sm:inline-flex">Sign up</Link>
      </div>
    )
  }

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label="Account menu"
        className={`flex items-center gap-1.5 rounded-full p-0.5 pr-1.5 transition hover:bg-paper/[0.06] ${isOpen ? 'bg-paper/[0.06]' : ''}`}
      >
        <UserAvatar name={user?.name} email={user?.email} size="sm" />
        <ChevronDown className={`h-3.5 w-3.5 text-muted transition ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && (
        <div role="menu" className="popover absolute right-0 top-11 z-30 w-64 origin-top-right">
          <div className="flex items-center gap-3 px-2.5 py-2">
            <UserAvatar name={user?.name} email={user?.email} />
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-paper">{user?.name || 'Signed in'}</p>
              <p className="truncate text-xs text-muted">{user?.email}</p>
            </div>
          </div>
          <p className="mx-2.5 mb-1.5 flex items-center gap-2 rounded-lg bg-mint/[0.07] px-2.5 py-2 text-xs text-mint/90">
            <Cloud className="h-3.5 w-3.5 shrink-0" /> Your chats are saved to your account.
          </p>
          <div className="mx-1 my-1 h-px bg-line" />
          <button
            type="button"
            role="menuitem"
            onClick={() => { setIsOpen(false); logout(); navigate('/') }}
            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium text-paper/80 transition hover:bg-danger/10 hover:text-danger"
          >
            <LogOut className="h-4 w-4" /> Log out
          </button>
        </div>
      )}
    </div>
  )
}
