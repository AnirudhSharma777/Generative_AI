import { ArrowUp } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

interface ChatInputProps {
  disabled?: boolean
  onSend: (value: string) => void
}

export function ChatInput({ disabled = false, onSend }: ChatInputProps) {
  const [value, setValue] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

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

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-4 pt-3 sm:px-6 sm:pb-6">
      <div className={`relative rounded-2xl border bg-paper shadow-float transition focus-within:ring-0 dark:bg-night-panel dark:shadow-float-dark ${disabled ? 'border-ink/8 dark:border-paper/10' : 'border-ink/12 dark:border-paper/12'}`}>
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
          placeholder="Message Orbit..."
          rows={1}
          className="chat-input-field max-h-[180px] min-h-[58px] w-full resize-none bg-transparent px-4 pb-12 pt-4 text-sm leading-6 text-ink outline-none placeholder:text-ink/35 disabled:cursor-not-allowed disabled:opacity-60 dark:text-paper dark:placeholder:text-paper/35"
          aria-label="Message input"
        />
        <div className="absolute bottom-2.5 left-4 text-[10px] text-ink/35 dark:text-paper/35">
          <span className="hidden sm:inline">Enter to send · Shift + Enter for a new line</span>
          <span className="sm:hidden">Shift + Enter for a new line</span>
        </div>
        <button
          type="button"
          onClick={submit}
          disabled={!value.trim() || disabled}
          className="absolute bottom-2.5 right-2.5 grid h-9 w-9 place-items-center rounded-xl bg-ink text-paper transition hover:bg-ink/85 disabled:cursor-not-allowed disabled:bg-ink/10 disabled:text-ink/30 dark:bg-mint dark:text-ink dark:hover:bg-mint/85 dark:disabled:bg-paper/10 dark:disabled:text-paper/30"
          aria-label="Send message"
        >
          <ArrowUp className="h-4 w-4" strokeWidth={2.5} />
        </button>
      </div>
      <p className="mt-2 text-center text-[10px] text-ink/30 dark:text-paper/30">Orbit can make mistakes. Check important information.</p>
    </div>
  )
}
