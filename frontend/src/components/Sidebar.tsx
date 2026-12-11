import { BookMarked, BookOpenCheck, Clock3, ImagePlus, LogIn, LogOut, MessageSquareText, PanelLeftClose, PanelLeftOpen, Plus, Search, UserPlus, X } from 'lucide-react'
import type { ComponentType } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { BrandMark } from './BrandMark'
import { ConversationList } from './ConversationList'
import { UserAvatar } from './common/UserAvatar'
import type { Conversation } from '../types/chat'

interface SidebarProps {
  conversations: Conversation[]
  activeConversationId?: string
  search: string
  collapsed: boolean
  isOpen: boolean
  isLoading: boolean
  isAuthenticated: boolean
  onSearchChange: (value: string) => void
  onSelect: (conversationId: string) => void
  onNewChat: () => void
  onRename: (conversationId: string, title: string) => Promise<void>
  onDelete: (conversationId: string) => Promise<void>
  onToggleCollapsed: () => void
  onLogout: () => void
  onCloseMobile: () => void
  userName?: string
  userEmail?: string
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
      className={({ isActive }) => `relative flex h-10 items-center gap-3 rounded-xl px-3 text-[13px] font-medium transition duration-200 ${
        isActive ? 'bg-mint/10 text-mint' : 'text-muted hover:bg-paper/[0.04] hover:text-paper'
      } ${collapsed ? 'lg:justify-center lg:px-0' : ''}`}
    >
      {({ isActive }) => (
        <>
          {isActive && <span className="absolute -left-3 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-mint" aria-hidden="true" />}
          <Icon className="h-[18px] w-[18px] shrink-0" />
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
  isAuthenticated,
  onSearchChange,
  onSelect,
  onNewChat,
  onRename,
  onDelete,
  onToggleCollapsed,
  onLogout,
  onCloseMobile,
  userName,
  userEmail,
}: SidebarProps) {
  const navigate = useNavigate()

  const handleSelect = (conversationId: string) => {
    onSelect(conversationId)
    onCloseMobile()
  }

  return (
    <aside
      aria-label="Sidebar"
      className={`fixed inset-y-0 left-0 z-40 flex w-[288px] max-w-[85vw] flex-col border-r border-line bg-night-panel px-3 py-4 transition-[width,transform] duration-300 ease-out lg:static lg:max-w-none lg:translate-x-0 ${collapsed ? 'lg:w-[76px]' : 'lg:w-[288px]'} ${isOpen ? 'translate-x-0 shadow-float' : '-translate-x-full'}`}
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
      {collapsed && (
        <div className="hidden flex-col items-center gap-2 lg:flex">
          <button type="button" onClick={onNewChat} aria-label="New chat" title="New chat" className="btn btn-primary h-10 w-10 rounded-xl p-0">
            <Plus className="h-[18px] w-[18px]" strokeWidth={2.5} />
          </button>
          <button type="button" onClick={onToggleCollapsed} aria-label="Expand sidebar" title="Expand sidebar" className="icon-btn">
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        </div>
      )}
      <button type="button" onClick={onNewChat} className={`btn btn-primary btn-md w-full justify-start ${collapsed ? 'lg:hidden' : ''}`}>
        <Plus className="h-4 w-4" strokeWidth={2.5} />
        New chat
      </button>

      {/* Workspace navigation */}
      <nav className="mt-4" aria-label="Workspace navigation">
        <div className="space-y-1">
          <NavItem to="/" end label="Chat" hint="Ask anything and think out loud" icon={MessageSquareText} collapsed={collapsed} onClick={(event) => { event.preventDefault(); onCloseMobile(); navigate('/') }} />
          <NavItem to="/images" label="Image studio" hint="Turn a prompt into an image (requires login)" icon={ImagePlus} collapsed={collapsed} onClick={onCloseMobile} />
          <NavItem to="/documents" label="Document assistant" hint="Ask questions about your files (requires login)" icon={BookOpenCheck} collapsed={collapsed} onClick={onCloseMobile} />
          <NavItem to="/docs" label="Docs" hint="How every feature works" icon={BookMarked} collapsed={collapsed} onClick={onCloseMobile} />
        </div>
      </nav>

      {/* Conversation history */}
      <div className={`mt-6 flex min-h-0 flex-1 flex-col ${collapsed ? 'lg:hidden' : ''}`}>
        <div className="flex items-center justify-between px-3">
          <p className="section-label">{isAuthenticated ? 'Your chats' : 'Temporary chats'}</p>
          {conversations.length > 0 && <span className="badge badge-neutral px-1.5">{conversations.length}</span>}
        </div>
        <div className="relative mt-2.5 px-0.5">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search conversations"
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
            emptyHint={isAuthenticated ? undefined : 'Guest chats last for this browser tab only.'}
            onSelect={handleSelect}
            onRename={onRename}
            onDelete={onDelete}
          />
        </div>
      </div>
      {collapsed && <div className="hidden flex-1 lg:block" />}

      {/* Account */}
      <div className={`mt-3 border-t border-line pt-3 ${collapsed ? 'lg:flex lg:flex-col lg:items-center lg:gap-1' : ''}`}>
        {isAuthenticated ? (
          <>
            <div className={`flex items-center gap-2.5 rounded-xl p-1.5 ${collapsed ? 'lg:p-0' : ''}`}>
              <UserAvatar name={userName} email={userEmail} title={collapsed ? userName || userEmail : undefined} />
              <div className={`min-w-0 flex-1 ${collapsed ? 'lg:hidden' : ''}`}>
                <p className="truncate text-[13px] font-semibold text-paper">{userName || 'Signed in'}</p>
                <p className="mt-0.5 truncate text-xs text-muted">{userEmail}</p>
              </div>
              <button type="button" onClick={onLogout} aria-label="Log out" title="Log out" className={`icon-btn h-8 w-8 hover:bg-danger/10 hover:text-danger dark:hover:bg-danger/10 dark:hover:text-danger ${collapsed ? 'lg:hidden' : ''}`}>
                <LogOut className="h-4 w-4" />
              </button>
            </div>
            {collapsed && (
              <button type="button" onClick={onLogout} aria-label="Log out" title="Log out" className="icon-btn mt-1 hidden hover:bg-danger/10 hover:text-danger dark:hover:text-danger lg:grid">
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </>
        ) : (
          <>
            <div className={`rounded-xl border border-line bg-night-card p-3 ${collapsed ? 'lg:hidden' : ''}`}>
              <p className="flex items-center gap-2 text-[13px] font-semibold text-paper"><Clock3 className="h-4 w-4 text-mint" /> Guest mode</p>
              <p className="mt-1 text-xs leading-5 text-muted">Chats are temporary. Log in to save them — we&apos;ll keep the ones from this tab.</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Link to="/login" onClick={onCloseMobile} className="btn btn-secondary btn-sm"><LogIn className="h-3.5 w-3.5" /> Log in</Link>
                <Link to="/register" onClick={onCloseMobile} className="btn btn-primary btn-sm"><UserPlus className="h-3.5 w-3.5" /> Sign up</Link>
              </div>
            </div>
            {collapsed && (
              <div className="hidden flex-col items-center gap-1 lg:flex">
                <Link to="/login" aria-label="Log in" title="Log in" className="icon-btn"><LogIn className="h-4 w-4" /></Link>
                <Link to="/register" aria-label="Create account" title="Create account" className="icon-btn text-mint dark:text-mint"><UserPlus className="h-4 w-4" /></Link>
              </div>
            )}
          </>
        )}
      </div>
    </aside>
  )
}
