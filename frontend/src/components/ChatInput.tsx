import { ArrowUp } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { clearPendingPrompt, readPendingPrompt } from '../lib/pendingPrompt'

interface ChatInputProps {
  disabled?: boolean
  onSend: (value: string) => void
}

export function ChatInput({ disabled = false, onSend }: ChatInputProps) {
  // Restore a prompt saved before a login redirect (see useChat.sendMessage).
  const [value, setValue] = useState(readPendingPrompt)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    clearPendingPrompt()
    const textarea = textareaRef.current
    if (!textarea || !textarea.value) return
    textarea.focus()
    textarea.setSelectionRange(textarea.value.length, textarea.value.length)
  }, [])

  useEffect(() => {
    const textarea = textareaRef.current
    if (!textarea) return
    textarea.style.height = 'auto'
    textarea.style.height = `${Math.min(textarea.scrollHeight, 180)}px`
  }, [value])

  const submit = () => {
    const trimmed = value.trim()
    if (!trimmed || disabled) return
    onSend(trimmed)
    setValue('')
  }

  const canSend = Boolean(value.trim()) && !disabled

  return (
    <div className="mx-auto w-full max-w-3xl px-3 pb-3 pt-2 sm:px-6 sm:pb-5">
      <div className={`relative rounded-[20px] border bg-card shadow-composer transition duration-200 focus-within:border-coral/50 focus-within:ring-4 focus-within:ring-coral/10 dark:bg-night-panel dark:shadow-float-dark ${disabled ? 'border-ink/8 dark:border-paper/10' : 'border-ink/12 dark:border-paper/14'}`}>
        <textarea
          ref={textareaRef}
          value={value}
          disabled={disabled}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault()
              submit()
            }
          }}
          placeholder="Ask Orbit anything…"
          rows={1}
          className="chat-input-field block max-h-[180px] min-h-[60px] w-full resize-none bg-transparent px-4 pb-12 pt-4 text-[15px] leading-6 text-ink outline-none placeholder:text-ink/40 disabled:cursor-not-allowed disabled:opacity-60 dark:text-paper dark:placeholder:text-paper/35 sm:px-5"
          aria-label="Message input"
        />
        <div className="pointer-events-none absolute bottom-3 left-4 flex items-center gap-1.5 text-[11px] text-ink/45 dark:text-paper/40 sm:left-5">
          <span className="hidden sm:inline"><kbd className="rounded border border-ink/12 bg-paper px-1 py-px font-sans text-[10px] font-semibold dark:border-paper/14 dark:bg-night">Enter</kbd> to send</span>
          <span className="hidden sm:inline" aria-hidden="true">·</span>
          <span><kbd className="rounded border border-ink/12 bg-paper px-1 py-px font-sans text-[10px] font-semibold dark:border-paper/14 dark:bg-night">Shift + Enter</kbd> new line</span>
        </div>
        <button
          type="button"
          onClick={submit}
          disabled={!canSend}
          className={`absolute bottom-2.5 right-2.5 grid h-9 w-9 place-items-center rounded-xl transition duration-200 active:scale-95 disabled:cursor-not-allowed ${canSend ? 'bg-ink text-paper shadow-sm hover:-translate-y-px hover:bg-ink/90 dark:bg-mint dark:text-ink dark:hover:bg-mint/90' : 'bg-ink/8 text-ink/35 dark:bg-paper/10 dark:text-paper/35'}`}
          aria-label="Send message"
        >
          <ArrowUp className="h-4 w-4" strokeWidth={2.5} />
        </button>
      </div>
      <p className="mt-2 text-center text-[11px] text-ink/45 dark:text-paper/40">Orbit can make mistakes. Check important information.</p>
    </div>
  )
}
