import { Check, Copy } from 'lucide-react'
import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import remarkGfm from 'remark-gfm'
import { AssistantAvatar } from './ChatWindow'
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
    <article className={`group flex animate-fade-up gap-3 py-4 ${isUser ? 'justify-end' : 'justify-start'}`} aria-label={isUser ? 'Your message' : 'Orbit response'}>
      {!isUser && <AssistantAvatar />}
      <div className={`flex min-w-0 flex-col ${isUser ? 'max-w-[min(620px,85%)] items-end' : 'max-w-[min(760px,calc(100%-2.75rem))] flex-1 items-start'}`}>
        <div className={isUser ? 'rounded-[20px] rounded-br-md bg-ink px-4 py-2.5 text-[15px] leading-6 text-paper shadow-sm dark:bg-mint/10 dark:text-paper dark:shadow-none dark:ring-1 dark:ring-inset dark:ring-mint/20' : 'w-full pt-1 text-[15px] leading-7 text-ink/85 dark:text-paper/85'}>
          {isUser ? (
            <p className="whitespace-pre-wrap break-words">{message.content}</p>
          ) : (
            <div className="markdown-body break-words">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  // Open links (e.g. web search sources) in a new tab so the chat isn't navigated away.
                  a({ children, href }) {
                    return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
                  },
                  code({ className, children, ...props }) {
                    const language = /language-(\w+)/.exec(className || '')?.[1]
                    const code = String(children).replace(/\n$/, '')
                    if (!language) {
                      return <code className="rounded-md border border-ink/8 bg-ink/5 px-1.5 py-0.5 font-mono text-[0.86em] text-ink dark:border-line dark:bg-paper/8 dark:text-paper" {...props}>{children}</code>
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
          <button type="button" onClick={() => void copyResponse()} className="-ml-2 mt-1.5 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-ink/50 transition hover:bg-ink/6 hover:text-ink focus:opacity-100 group-hover:opacity-100 dark:text-muted dark:hover:bg-paper/8 dark:hover:text-paper sm:opacity-0" aria-label={copied ? 'Response copied' : 'Copy response'}>
            {copied ? <Check className="h-3.5 w-3.5 text-mint-dark dark:text-mint" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        )}
      </div>
    </article>
  )
}
