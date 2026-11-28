import { Check, Copy } from 'lucide-react'
import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import remarkGfm from 'remark-gfm'
import type { ChatMessage } from '../types/chat'

interface MessageBubbleProps {
  message: ChatMessage
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user'
  const [copied, setCopied] = useState(false)

  const copyResponse = async () => {
    try {
      await navigator.clipboard.writeText(message.content)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      // Clipboard permissions can be unavailable in an insecure local context.
    }
  }

  return (
    <article className={`group flex gap-3 py-5 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-ink text-paper dark:bg-mint dark:text-ink">
          <span className="text-[10px] font-bold">O</span>
        </div>
      )}
      <div className={`max-w-[min(760px,calc(100%-2.5rem))] ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
        <div className={isUser ? 'rounded-2xl rounded-br-md bg-ink px-4 py-3 text-sm leading-6 text-paper shadow-sm dark:bg-paper/12' : 'w-full text-[15px] leading-7 text-ink/80 dark:text-paper/80'}>
          {isUser ? (
            <p className="whitespace-pre-wrap">{message.content}</p>
          ) : (
            <div className="markdown-body">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ className, children, ...props }) {
                    const language = /language-(\w+)/.exec(className || '')?.[1]
                    const code = String(children).replace(/\n$/, '')
                    if (!language) {
                      return <code className="rounded-md bg-ink/8 px-1.5 py-0.5 text-[0.88em] text-ink dark:bg-paper/10 dark:text-paper" {...props}>{children}</code>
                    }
                    return (
                      <div className="code-block">
                        <div className="code-block__label">{language}</div>
                        <SyntaxHighlighter style={oneDark} language={language} PreTag="div">
                          {code}
                        </SyntaxHighlighter>
                      </div>
                    )
                  },
                }}
              >
                {message.content}
              </ReactMarkdown>
            </div>
          )}
        </div>
        {!isUser && (
          <button type="button" onClick={() => void copyResponse()} className="mt-2 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-medium text-ink/35 opacity-0 transition hover:bg-ink/6 hover:text-ink group-hover:opacity-100 focus:opacity-100 dark:text-paper/35 dark:hover:bg-paper/8 dark:hover:text-paper" aria-label="Copy response">
            {copied ? <Check className="h-3.5 w-3.5 text-mint-dark" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        )}
      </div>
    </article>
  )
}
