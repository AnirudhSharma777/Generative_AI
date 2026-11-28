import { Menu, Sparkles } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { ChatInput } from './ChatInput'
import { MessageBubble } from './MessageBubble'
import { WelcomePanel } from './WelcomePanel'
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

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isSending])

  return (
    <section className="flex min-h-0 flex-1 flex-col bg-paper dark:bg-night">
      <header className="flex h-[68px] shrink-0 items-center justify-between border-b border-ink/8 px-4 dark:border-paper/10 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button type="button" onClick={onOpenSidebar} aria-label="Open sidebar" className="grid h-9 w-9 place-items-center rounded-xl text-ink/50 transition hover:bg-ink/6 hover:text-ink dark:text-paper/50 dark:hover:bg-paper/8 dark:hover:text-paper lg:hidden">
            <Menu className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold text-ink dark:text-paper">{conversation?.title ?? 'New conversation'}</h2>
            <div className="mt-1 flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-ink/35 dark:text-paper/35">
              <span className="h-1.5 w-1.5 animate-[pulse_3s_ease-in-out_infinite] rounded-full bg-mint-dark dark:bg-mint" aria-hidden="true" />
              Orbit assistant
            </div>
          </div>
        </div>
        <div className="hidden items-center gap-2 rounded-full border border-ink/8 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink/40 dark:border-paper/10 dark:text-paper/40 sm:flex">
          <Sparkles className="h-3 w-3 text-coral" />
          Gemini powered
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        {isLoadingMessages ? (
          <div className="mx-auto flex w-full max-w-3xl flex-1 items-center justify-center px-6">
            <div className="flex items-center gap-3 rounded-2xl border border-ink/8 bg-paper/70 px-4 py-3 text-xs text-ink/50 shadow-sm dark:border-paper/10 dark:bg-night-panel/70 dark:text-paper/50">
              <span className="flex gap-1"><i className="h-1.5 w-1.5 animate-bounce rounded-full bg-coral [animation-delay:-0.2s]" /><i className="h-1.5 w-1.5 animate-bounce rounded-full bg-coral [animation-delay:-0.1s]" /><i className="h-1.5 w-1.5 animate-bounce rounded-full bg-coral" /></span>
              Loading conversation
            </div>
          </div>
        ) : messages.length === 0 ? (
          <WelcomePanel hasConversation={Boolean(conversation)} onPrompt={onSend} />
        ) : (
          <div className="mx-auto w-full max-w-3xl px-4 pb-5 sm:px-6">
            {messages.map((message) => <MessageBubble key={message._id} message={message} />)}
            {isSending && (
              <div className="flex gap-3 py-5">
                <div className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-ink text-paper dark:bg-mint dark:text-ink"><span className="text-[10px] font-bold">O</span></div>
                <div className="flex items-center gap-1.5 pt-2"><i className="h-1.5 w-1.5 animate-bounce rounded-full bg-coral [animation-delay:-0.2s]" /><i className="h-1.5 w-1.5 animate-bounce rounded-full bg-coral [animation-delay:-0.1s]" /><i className="h-1.5 w-1.5 animate-bounce rounded-full bg-coral" /></div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {error && (
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-4 pb-1 sm:px-6">
          <p className="rounded-xl bg-coral/10 px-3 py-2 text-xs text-coral">{error}</p>
          <button type="button" onClick={onClearError} className="shrink-0 text-[11px] font-semibold text-ink/45 hover:text-ink dark:text-paper/45 dark:hover:text-paper">Dismiss</button>
        </div>
      )}
      <ChatInput disabled={isSending || isLoadingMessages} onSend={onSend} />
    </section>
  )
}
