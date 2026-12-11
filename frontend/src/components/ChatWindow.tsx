import { CircleAlert, MessageSquareText, Sparkles, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import { ChatInput } from './ChatInput'
import { MessageBubble } from './MessageBubble'
import { WelcomePanel } from './WelcomePanel'
import { TypingIndicator } from './common/TypingIndicator'
import { WorkspaceHeader } from './common/WorkspaceHeader'
import type { ChatMessage, Conversation } from '../types/chat'

interface ChatWindowProps {
  conversation: Conversation | null
  messages: ChatMessage[]
  isLoadingMessages: boolean
  isSending: boolean
  error: string | null
  onSend: (message: string) => void
  onClearError: () => void
  onOpenSidebar: () => void
}

export function AssistantAvatar() {
  return (
    <div className="assistant-avatar" aria-hidden="true">
      <Sparkles className="relative h-3.5 w-3.5" strokeWidth={2.3} />
    </div>
  )
}

export function ChatWindow({
  conversation,
  messages,
  isLoadingMessages,
  isSending,
  error,
  onSend,
  onClearError,
  onOpenSidebar,
}: ChatWindowProps) {
  const bottomRef = useRef<HTMLDivElement>(null)
  const { isAuthenticated } = useAuth()

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isSending])

  return (
    <section className="flex min-h-0 min-w-0 flex-1 flex-col bg-paper dark:bg-night">
      <WorkspaceHeader
        icon={<MessageSquareText className="h-4 w-4" />}
        title={conversation?.title ?? 'New conversation'}
        subtitle={isAuthenticated ? 'Saved to your account' : 'Guest chat · not saved after this tab'}
        onOpenSidebar={onOpenSidebar}
        actions={<span className="status-pill"><Sparkles className="h-3.5 w-3.5 text-mint" /> Gemini powered</span>}
      />

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        {isLoadingMessages ? (
          <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6" aria-label="Loading conversation" aria-busy="true">
            <div className="flex justify-end"><div className="skeleton h-11 w-2/5 rounded-2xl" /></div>
            <div className="mt-8 flex gap-3">
              <div className="skeleton h-8 w-8 shrink-0" />
              <div className="flex-1 space-y-2.5 pt-1">
                <div className="skeleton h-3.5 w-11/12" />
                <div className="skeleton h-3.5 w-4/5" />
                <div className="skeleton h-3.5 w-3/5" />
              </div>
            </div>
            <div className="mt-10 flex justify-end"><div className="skeleton h-11 w-1/3 rounded-2xl" /></div>
          </div>
        ) : messages.length === 0 ? (
          <WelcomePanel hasConversation={Boolean(conversation)} onPrompt={onSend} />
        ) : (
          <div className="mx-auto w-full max-w-3xl px-4 pb-6 pt-4 sm:px-6">
            {messages.map((message) => <MessageBubble key={message._id} message={message} />)}
            {isSending && <TypingIndicator avatar={<AssistantAvatar />} label="Orbit is thinking" />}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {error && (
        <div className="mx-auto w-full max-w-3xl px-4 pb-1 sm:px-6">
          <div role="alert" className="alert alert-error">
            <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <p className="flex-1">{error}</p>
            <button type="button" onClick={onClearError} aria-label="Dismiss error" className="-mr-1 grid h-6 w-6 shrink-0 place-items-center rounded-md opacity-70 transition hover:bg-danger/10 hover:opacity-100">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
      <ChatInput disabled={isSending || isLoadingMessages} onSend={onSend} />
    </section>
  )
}
