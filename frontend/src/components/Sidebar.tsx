import { ImagePlus, LogOut, Menu, MessageSquareText, Moon, PanelLeftClose, PanelLeftOpen, Plus, Search, Settings2, Sun } from 'lucide-react'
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

  const handleSelect = (conversationId: string) => {
    onSelect(conversationId)
    onCloseMobile()
  }

  return (
    <aside className={`fixed inset-y-0 left-0 z-40 flex w-[278px] flex-col border-r border-ink/8 bg-panel/95 px-3 py-4 backdrop-blur-xl transition-[width,transform] duration-300 dark:border-paper/10 dark:bg-night-panel/95 lg:static lg:translate-x-0 ${collapsed ? 'lg:w-[84px]' : 'lg:w-[278px]'} ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className={`flex items-center pb-5 ${collapsed ? 'justify-center' : 'justify-between'}`}>
        <BrandMark compact={collapsed} />
        <div className="flex items-center gap-1">
          {!collapsed && (
            <button type="button" onClick={onToggleCollapsed} aria-label="Collapse sidebar" className="hidden h-8 w-8 place-items-center rounded-lg text-ink/40 transition hover:bg-ink/7 hover:text-ink dark:text-paper/40 dark:hover:bg-paper/8 dark:hover:text-paper lg:grid">
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
          <button type="button" onClick={onCloseMobile} aria-label="Close sidebar" className="grid h-8 w-8 place-items-center rounded-lg text-ink/40 hover:bg-ink/7 dark:text-paper/40 dark:hover:bg-paper/8 lg:hidden">
            <Menu className="h-4 w-4" />
          </button>
        </div>
      </div>

      {collapsed ? (
        <div className="hidden flex-col items-center gap-3 lg:flex">
          <button type="button" onClick={onNewChat} aria-label="New chat" className="grid h-10 w-10 place-items-center rounded-xl bg-ink text-paper shadow-sm transition hover:-translate-y-0.5 hover:bg-ink/90 dark:bg-mint dark:text-ink dark:hover:bg-mint/90">
            <Plus className="h-4 w-4" />
          </button>
          <button type="button" onClick={onToggleCollapsed} aria-label="Expand sidebar" className="grid h-9 w-9 place-items-center rounded-xl text-ink/45 transition hover:bg-ink/7 hover:text-ink dark:text-paper/45 dark:hover:bg-paper/8 dark:hover:text-paper">
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <>
          <button type="button" onClick={onNewChat} className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-ink px-4 text-sm font-semibold text-paper shadow-sm transition hover:-translate-y-0.5 hover:bg-ink/90 dark:bg-mint dark:text-ink dark:hover:bg-mint/90">
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            New chat
            <span className="ml-auto rounded-md bg-paper/10 px-1.5 py-0.5 text-[10px] font-medium text-paper/55 dark:bg-ink/10 dark:text-ink/55">⌘ K</span>
          </button>

          <div className="relative mt-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink/35 dark:text-paper/35" />
            <input
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search conversations"
              className="h-10 w-full rounded-xl border border-ink/8 bg-paper/65 pl-9 pr-3 text-xs text-ink outline-none transition placeholder:text-ink/35 focus:border-coral/45 focus:ring-2 focus:ring-coral/10 dark:border-paper/10 dark:bg-night/60 dark:text-paper dark:placeholder:text-paper/35"
            />
          </div>
        </>
      )}

      <nav className={`mt-4 space-y-1 ${collapsed ? 'lg:mt-6' : ''}`} aria-label="Workspace navigation">
        <NavLink to="/" end onClick={(event) => { event.preventDefault(); onCloseMobile(); navigate('/') }} className={({ isActive }) => `flex items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-xs font-semibold transition ${isActive ? 'bg-ink/8 text-ink dark:bg-paper/10 dark:text-paper' : 'text-ink/50 hover:bg-ink/5 hover:text-ink dark:text-paper/50 dark:hover:bg-paper/6 dark:hover:text-paper'} ${collapsed ? 'lg:justify-center lg:px-0' : ''}`}>
          <MessageSquareText className="h-4 w-4 shrink-0" />
          {!collapsed && 'Chat'}
        </NavLink>
        <NavLink to="/images" onClick={onCloseMobile} className={({ isActive }) => `flex items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-xs font-semibold transition ${isActive ? 'bg-ink/8 text-ink dark:bg-paper/10 dark:text-paper' : 'text-ink/50 hover:bg-ink/5 hover:text-ink dark:text-paper/50 dark:hover:bg-paper/6 dark:hover:text-paper'} ${collapsed ? 'lg:justify-center lg:px-0' : ''}`}>
          <ImagePlus className="h-4 w-4 shrink-0" />
          {!collapsed && 'Image studio'}
        </NavLink>
      </nav>

      <div className={`min-h-0 flex-1 ${collapsed ? 'hidden' : ''}`}>
        <ConversationList
          conversations={conversations}
          activeConversationId={activeConversationId}
          search={search}
          isLoading={isLoading}
          collapsed={collapsed}
          onSelect={handleSelect}
          onRename={onRename}
          onDelete={onDelete}
        />
      </div>

      <div className={`mt-auto border-t border-ink/8 pt-3 dark:border-paper/10 ${collapsed ? 'lg:flex lg:flex-col lg:items-center' : ''}`}>
        <div className={`flex items-center gap-2.5 rounded-xl px-2 py-2 ${collapsed ? 'lg:px-0' : ''}`}>
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-coral text-[11px] font-bold text-paper">AS</div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-ink dark:text-paper">{userName || 'Orbit guest'}</p>
              <p className="mt-0.5 truncate text-[10px] text-ink/40 dark:text-paper/40">{userEmail || 'Personal workspace'}</p>
            </div>
          )}
          {!collapsed && <Settings2 className="h-4 w-4 text-ink/35 dark:text-paper/35" />}
        </div>
        <button type="button" onClick={onToggleTheme} className={`mt-1 flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-medium text-ink/55 transition hover:bg-ink/6 hover:text-ink dark:text-paper/55 dark:hover:bg-paper/7 dark:hover:text-paper ${collapsed ? 'lg:w-9 lg:justify-center lg:px-0' : ''}`}>
          {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          {!collapsed && (theme === 'light' ? 'Dark mode' : 'Light mode')}
        </button>
        <button type="button" onClick={onLogout} className={`mt-1 flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-medium text-ink/45 transition hover:bg-coral/10 hover:text-coral dark:text-paper/45 ${collapsed ? 'lg:w-9 lg:justify-center lg:px-0' : ''}`}>
          <LogOut className="h-4 w-4" />
          {!collapsed && 'Log out'}
        </button>
      </div>
    </aside>
  )
}
