import { BookOpenCheck, CircleAlert, FileCheck2, Sparkles, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useOutletContext } from 'react-router-dom'
import { TypingIndicator } from '../components/common/TypingIndicator'
import { WorkspaceHeader } from '../components/common/WorkspaceHeader'
import { DocumentUploadPanel } from '../components/rag/DocumentUploadPanel'
import { KnowledgeAvatar, RagMessageBubble } from '../components/rag/RagMessageBubble'
import { RagQuestionInput } from '../components/rag/RagQuestionInput'
import { RagWelcome } from '../components/rag/RagWelcome'
import { useRag } from '../hooks/useRag'
import type { WorkspaceContext } from './WorkspaceLayout'

export function DocumentAssistantPage() {
  const workspace = useOutletContext<WorkspaceContext>()
  const rag = useRag()
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [rag.messages, rag.isAsking])

  return (
    <section className="flex min-h-0 min-w-0 flex-1 flex-col bg-paper dark:bg-night">
      <WorkspaceHeader
        icon={<BookOpenCheck className="h-4 w-4" />}
        title="Document assistant"
        subtitle="Answers grounded in your files"
        onOpenSidebar={() => workspace.setSidebarOpen(true)}
        actions={<span className="status-pill"><Sparkles className="h-3.5 w-3.5 text-coral" /> RAG enabled</span>}
      />

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <aside aria-label="Knowledge sources" className="max-h-[42vh] shrink-0 overflow-y-auto border-b border-ink/8 bg-panel/40 p-4 dark:border-paper/10 dark:bg-night-panel/40 sm:p-5 lg:h-full lg:max-h-none lg:w-[340px] lg:border-b-0 lg:border-r">
          <DocumentUploadPanel documents={rag.documents} isUploading={rag.isUploading} onUpload={rag.uploadDocument} />
        </aside>
        <section className="flex min-h-0 min-w-0 flex-1 flex-col" aria-label="Conversation with your documents">
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
            {rag.messages.length === 0 ? (
              <RagWelcome onSuggestion={(question) => void rag.askQuestion(question)} />
            ) : (
              <div className="mx-auto w-full max-w-3xl px-4 pb-6 pt-4 sm:px-6">
                {rag.messages.map((message) => <RagMessageBubble key={message.id} message={message} />)}
                {rag.isAsking && <TypingIndicator avatar={<KnowledgeAvatar />} label="Searching your documents" />}
                <div ref={bottomRef} />
              </div>
            )}
          </div>
          {(rag.error || rag.notice) && (
            <div className="mx-auto w-full max-w-3xl px-4 pb-1 sm:px-6">
              <div role={rag.error ? 'alert' : 'status'} className={`alert ${rag.error ? 'alert-error' : 'alert-success'}`}>
                {rag.error ? <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" /> : <FileCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-mint-dark dark:text-mint" />}
                <p className="flex-1">{rag.error || rag.notice}</p>
                <button type="button" onClick={rag.error ? rag.clearError : rag.clearNotice} aria-label="Dismiss" className="-mr-1 grid h-6 w-6 shrink-0 place-items-center rounded-md opacity-70 transition hover:bg-ink/6 hover:opacity-100 dark:hover:bg-paper/8"><X className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          )}
          <RagQuestionInput disabled={rag.isAsking} onAsk={rag.askQuestion} />
        </section>
      </div>
    </section>
  )
}
