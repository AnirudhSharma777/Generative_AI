import { BookOpenCheck, Check, Copy, SearchX } from 'lucide-react'
import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { RagMessage } from '../../types/rag'

export function KnowledgeAvatar() {
  return (
    <div className="assistant-avatar" aria-hidden="true">
      <BookOpenCheck className="h-3.5 w-3.5" strokeWidth={2.2} />
    </div>
  )
}

export function RagMessageBubble({ message }: { message: RagMessage }) {
  const isUser = message.role === 'user'
  const hasNoRelevantInformation = !isUser && /information is not available/i.test(message.content)
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message.content)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1400)
    } catch {
      // Clipboard access can be unavailable in an insecure local context.
    }
  }

  return (
    <article className={`group flex animate-fade-up gap-3 py-4 ${isUser ? 'justify-end' : 'justify-start'}`} aria-label={isUser ? 'Your question' : 'Answer from your documents'}>
      {!isUser && <KnowledgeAvatar />}
      <div className={`flex min-w-0 flex-col ${isUser ? 'max-w-[min(620px,85%)] items-end' : 'max-w-[min(720px,calc(100%-2.75rem))] flex-1 items-start'}`}>
        <div className={isUser ? 'rounded-[20px] rounded-br-md bg-ink px-4 py-2.5 text-[15px] leading-6 text-paper shadow-sm dark:bg-mint/10 dark:text-paper dark:shadow-none dark:ring-1 dark:ring-inset dark:ring-mint/20' : 'w-full pt-1 text-[15px] leading-7 text-ink/85 dark:text-paper/85'}>
          {isUser ? (
            <p className="whitespace-pre-wrap break-words">{message.content}</p>
          ) : (
            <div className="markdown-body break-words">
              {hasNoRelevantInformation && (
                <p className="badge badge-warning mb-3"><SearchX className="h-3 w-3" /> No matching context found</p>
              )}
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
            </div>
          )}
        </div>
        {!isUser && (
          <button type="button" onClick={() => void copy()} className="-ml-2 mt-1.5 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-ink/50 transition hover:bg-ink/6 hover:text-ink focus:opacity-100 group-hover:opacity-100 dark:text-muted dark:hover:bg-paper/8 dark:hover:text-paper sm:opacity-0" aria-label={copied ? 'Answer copied' : 'Copy answer'}>
            {copied ? <Check className="h-3.5 w-3.5 text-mint-dark dark:text-mint" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy answer'}
          </button>
        )}
      </div>
    </article>
  )
}
