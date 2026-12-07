import { useEffect, useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { Sidebar } from '../components/Sidebar'
import { useAuth } from '../context/AuthContext'
import { useChat } from '../hooks/useChat'
import type { Conversation } from '../types/chat'

type Theme = 'light' | 'dark'

export interface WorkspaceContext {
  activeConversation: Conversation | null
  messages: ReturnType<typeof useChat>['messages']
  isLoadingMessages: boolean
  isSending: boolean
  error: string | null
  sendMessage: ReturnType<typeof useChat>['sendMessage']
  clearError: ReturnType<typeof useChat>['clearError']
  setSidebarOpen: (open: boolean) => void
}

function getInitialTheme(): Theme {
  const storedTheme = localStorage.getItem('orbit-theme')
  if (storedTheme === 'dark' || storedTheme === 'light') return storedTheme
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function WorkspaceLayout() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [theme, setTheme] = useState<Theme>(getInitialTheme)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [search, setSearch] = useState('')
  const chat = useChat()

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    localStorage.setItem('orbit-theme', theme)
  }, [theme])

  const handleNewChat = async () => {
    try {
      await chat.createConversation()
      setSidebarOpen(false)
      navigate('/')
    } catch {
      // The chat hook owns the user-facing error state.
    }
  }

  return (
    <div className="app-shell flex overflow-hidden bg-paper text-ink dark:bg-night dark:text-paper">
      <Sidebar
        conversations={chat.conversations}
        activeConversationId={chat.activeConversation?._id}
        search={search}
        collapsed={sidebarCollapsed}
        isOpen={sidebarOpen}
        isLoading={chat.isLoadingConversations}
        theme={theme}
        userName={user?.name}
        userEmail={user?.email}
        onSearchChange={setSearch}
        onSelect={(conversationId) => void chat.selectConversation(conversationId)}
        onNewChat={() => void handleNewChat()}
        onRename={chat.renameConversation}
        onDelete={chat.deleteConversation}
        onToggleCollapsed={() => setSidebarCollapsed((collapsed) => !collapsed)}
        onToggleTheme={() => setTheme((current) => current === 'light' ? 'dark' : 'light')}
        onLogout={() => { logout(); navigate('/register') }}
        onCloseMobile={() => setSidebarOpen(false)}
      />
      {sidebarOpen && <button type="button" aria-label="Close sidebar overlay" onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-30 animate-fade-in bg-ink/40 backdrop-blur-[2px] lg:hidden" />}
      <main className="flex min-h-0 min-w-0 flex-1">
        <Outlet context={{
          activeConversation: chat.activeConversation,
          messages: chat.messages,
          isLoadingMessages: chat.isLoadingMessages,
          isSending: chat.isSending,
          error: chat.error,
          sendMessage: chat.sendMessage,
          clearError: chat.clearError,
          setSidebarOpen,
        } satisfies WorkspaceContext} />
      </main>
    </div>
  )
}
