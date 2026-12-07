import { BookOpenCheck, ImagePlus, LogOut, MessageSquareText, Moon, PanelLeftClose, PanelLeftOpen, Plus, Search, Sun, X } from 'lucide-react'
import type { ComponentType } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { BrandMark } from './BrandMark'
import { ConversationList } from './ConversationList'
import type { Conversation } from '../types/chat'

interface SidebarProps {
  conversations: Conversation[]
  activeConversationId?: string
  search: string
  collapsed: boolean
  isOpen: boolean
  isLoading: boolean
  theme: 'light' | 'dark'
  onSearchChange: (value: string) => void
  onSelect: (conversationId: string) => void
  onNewChat: () => void
  onRename: (conversationId: string, title: string) => Promise<void>
  onDelete: (conversationId: string) => Promise<void>
  onToggleCollapsed: () => void
  onToggleTheme: () => void
  onLogout: () => void
  onCloseMobile: () => void
  userName?: string
  userEmail?: string
}

function getInitials(name?: string, email?: string) {
  const source = name?.trim() || email?.split('@')[0] || ''
  const parts = source.split(/[\s._-]+/).filter(Boolean)
  if (parts.length === 0) return 'O'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

interface NavItemProps {
  to: string
  label: string
  hint: string
  icon: ComponentType<{ className?: string }>
  collapsed: boolean
  end?: boolean
  onClick: (event: React.MouseEvent<HTMLAnchorElement>) => void
}

function NavItem({ to, label, hint, icon: Icon, collapsed, end, onClick }: NavItemProps) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClick}
      title={collapsed ? `${label} — ${hint}` : hint}
      aria-label={collapsed ? label : undefined}
      className={({ isActive }) => `group relative flex h-10 items-center gap-3 rounded-xl px-3 text-[13px] font-semibold transition duration-200 ${
        isActive
          ? 'bg-card text-ink shadow-soft ring-1 ring-ink/6 dark:bg-paper/8 dark:text-paper dark:shadow-none dark:ring-paper/8'
          : 'text-ink/60 hover:bg-ink/5 hover:text-ink dark:text-paper/55 dark:hover:bg-paper/6 dark:hover:text-paper'
      } ${collapsed ? 'lg:justify-center lg:px-0' : ''}`}
    >
      {({ isActive }) => (
        <>
          {isActive && <span className="absolute -left-3 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-coral" aria-hidden="true" />}
          <Icon className={`h-[18px] w-[18px] shrink-0 transition ${isActive ? 'text-coral-dark dark:text-coral' : ''}`} />
          <span className={collapsed ? 'lg:sr-only' : ''}>{label}</span>
        </>
      )}
    </NavLink>
  )
}

export function Sidebar({
  conversations,
  activeConversationId,
  search,
  collapsed,
  isOpen,
  isLoading,
  theme,
  onSearchChange,
  onSelect,
  onNewChat,
  onRename,
  onDelete,
  onToggleCollapsed,
  onToggleTheme,
  onLogout,
  onCloseMobile,
  userName,
  userEmail,
}: SidebarProps) {
  const navigate = useNavigate()
  const themeLabel = theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'

  const handleSelect = (conversationId: string) => {
    onSelect(conversationId)
    onCloseMobile()
  }

  return (
    <aside
      aria-label="Sidebar"
      className={`fixed inset-y-0 left-0 z-40 flex w-[288px] max-w-[85vw] flex-col border-r border-ink/8 bg-panel px-3 py-4 transition-[width,transform] duration-300 ease-out dark:border-paper/10 dark:bg-night-panel lg:static lg:max-w-none lg:translate-x-0 ${collapsed ? 'lg:w-[76px]' : 'lg:w-[288px]'} ${isOpen ? 'translate-x-0 shadow-float dark:shadow-float-dark' : '-translate-x-full'}`}
    >
      {/* Brand + collapse controls */}
      <div className={`flex items-center px-1 pb-5 ${collapsed ? 'lg:justify-center' : 'justify-between'}`}>
        <BrandMark compact={collapsed} />
        <div className={`flex items-center gap-1 ${collapsed ? 'lg:hidden' : ''}`}>
          <button type="button" onClick={onToggleCollapsed} aria-label="Collapse sidebar" title="Collapse sidebar" className="icon-btn hidden h-8 w-8 lg:grid">
            <PanelLeftClose className="h-4 w-4" />
          </button>
          <button type="button" onClick={onCloseMobile} aria-label="Close sidebar" className="icon-btn h-8 w-8 lg:hidden">
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Primary action */}
      {collapsed ? (
        <div className="hidden flex-col items-center gap-2 lg:flex">
          <button type="button" onClick={onNewChat} aria-label="New chat" title="New chat" className="btn btn-primary h-10 w-10 rounded-xl p-0">
            <Plus className="h-[18px] w-[18px]" strokeWidth={2.5} />
          </button>
          <button type="button" onClick={onToggleCollapsed} aria-label="Expand sidebar" title="Expand sidebar" className="icon-btn">
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        </div>
      ) : null}
      <button type="button" onClick={onNewChat} className={`btn btn-primary btn-md w-full justify-start ${collapsed ? 'lg:hidden' : ''}`}>
        <Plus className="h-4 w-4" strokeWidth={2.5} />
        New chat
      </button>

      {/* Workspace navigation */}
      <nav className={`mt-5 ${collapsed ? 'lg:mt-4' : ''}`} aria-label="Workspace navigation">
        <p className={`section-label mb-2 px-3 ${collapsed ? 'lg:hidden' : ''}`}>Workspace</p>
        <div className="space-y-1">
          <NavItem to="/" end label="Chat" hint="Ask anything and think out loud" icon={MessageSquareText} collapsed={collapsed} onClick={(event) => { event.preventDefault(); onCloseMobile(); navigate('/') }} />
          <NavItem to="/images" label="Image studio" hint="Turn a prompt into an image" icon={ImagePlus} collapsed={collapsed} onClick={onCloseMobile} />
          <NavItem to="/documents" label="Document assistant" hint="Ask questions about your files" icon={BookOpenCheck} collapsed={collapsed} onClick={onCloseMobile} />
        </div>
      </nav>

      {/* Conversation history */}
      <div className={`mt-6 flex min-h-0 flex-1 flex-col ${collapsed ? 'lg:hidden' : ''}`}>
        <div className="flex items-center justify-between px-3">
          <p className="section-label">Recent chats</p>
          {conversations.length > 0 && <span className="badge badge-neutral px-1.5">{conversations.length}</span>}
        </div>
        <div className="relative mt-2.5 px-0.5">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink/40 dark:text-paper/40" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search chats"
            aria-label="Search conversations"
            className="field h-9 pl-9 pr-3 text-[13px]"
          />
        </div>
        <div className="mt-2 min-h-0 flex-1">
          <ConversationList
            conversations={conversations}
            activeConversationId={activeConversationId}
            search={search}
            isLoading={isLoading}
            collapsed={false}
            onSelect={handleSelect}
            onRename={onRename}
            onDelete={onDelete}
          />
        </div>
      </div>
      {collapsed && <div className="hidden flex-1 lg:block" />}

      {/* Account */}
      <div className={`mt-3 border-t border-ink/8 pt-3 dark:border-paper/10 ${collapsed ? 'lg:flex lg:flex-col lg:items-center lg:gap-1' : ''}`}>
        <div className={`flex items-center gap-2.5 rounded-xl p-1.5 ${collapsed ? 'lg:p-0' : ''}`}>
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-coral text-xs font-bold text-paper ring-2 ring-paper dark:ring-night-panel" title={collapsed ? userName || userEmail || 'Orbit guest' : undefined} aria-hidden="true">
            {getInitials(userName, userEmail)}
          </div>
          <div className={`min-w-0 flex-1 ${collapsed ? 'lg:hidden' : ''}`}>
            <p className="truncate text-[13px] font-semibold text-ink dark:text-paper">{userName || 'Orbit guest'}</p>
            <p className="mt-0.5 truncate text-xs text-ink/50 dark:text-paper/45">{userEmail || 'Personal workspace'}</p>
          </div>
          <div className={`flex items-center ${collapsed ? 'lg:hidden' : ''}`}>
            <button type="button" onClick={onToggleTheme} aria-label={themeLabel} title={themeLabel} className="icon-btn h-8 w-8">
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
            <button type="button" onClick={onLogout} aria-label="Log out" title="Log out" className="icon-btn h-8 w-8 hover:bg-coral/10 hover:text-coral-dark dark:hover:bg-coral/10 dark:hover:text-coral">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
        {collapsed && (
          <div className="hidden flex-col items-center gap-1 pt-1 lg:flex">
            <button type="button" onClick={onToggleTheme} aria-label={themeLabel} title={themeLabel} className="icon-btn">
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
            <button type="button" onClick={onLogout} aria-label="Log out" title="Log out" className="icon-btn hover:bg-coral/10 hover:text-coral-dark dark:hover:text-coral">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </aside>
  )
}
