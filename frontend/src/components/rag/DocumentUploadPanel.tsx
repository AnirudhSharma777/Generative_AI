import { CheckCircle2, FileText, FileUp, Info, LoaderCircle, UploadCloud, XCircle } from 'lucide-react'
import { useRef, useState } from 'react'
import type { RagDocument } from '../../types/rag'

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

const statusBadge: Record<RagDocument['status'], { label: string; className: string; icon: typeof CheckCircle2 }> = {
  uploading: { label: 'Indexing', className: 'badge-neutral', icon: LoaderCircle },
  uploaded: { label: 'Ready', className: 'badge-success', icon: CheckCircle2 },
  failed: { label: 'Failed', className: 'badge-warning', icon: XCircle },
}

interface DocumentUploadPanelProps {
  documents: RagDocument[]
  isUploading: boolean
  onUpload: (file: File) => Promise<boolean>
}

export function DocumentUploadPanel({ documents, isUploading, onUpload }: DocumentUploadPanelProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  const handleFile = (file?: File) => {
    if (file) void onUpload(file)
  }

  return (
    <section>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-semibold text-ink dark:text-paper"><FileUp className="h-4 w-4 text-coral" /> Add knowledge</h2>
          <p className="mt-1 text-[13px] leading-5 text-ink/55 dark:text-paper/50">Upload a source for your assistant to search.</p>
        </div>
        <span className="badge badge-neutral">10 MB max</span>
      </div>

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => { event.preventDefault(); setIsDragging(true) }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => { event.preventDefault(); setIsDragging(false); handleFile(event.dataTransfer.files[0]) }}
        aria-label="Upload a document: PDF, TXT, or MD up to 10 MB"
        className={`group mt-4 flex min-h-[150px] w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-6 text-center transition duration-200 ${isDragging ? 'scale-[1.01] border-coral bg-coral/8' : 'border-ink/12 bg-card hover:border-coral/45 hover:bg-coral/[0.03] dark:border-paper/12 dark:bg-night-panel dark:hover:border-coral/45 dark:hover:bg-coral/[0.06]'}`}
      >
        <div className={`grid h-11 w-11 place-items-center rounded-xl transition duration-200 ${isDragging ? 'bg-coral text-paper' : 'bg-mint/30 text-mint-dark group-hover:-translate-y-0.5 dark:bg-mint/12 dark:text-mint'}`}>
          {isUploading ? <LoaderCircle className="h-5 w-5 animate-spin" /> : <UploadCloud className="h-5 w-5" />}
        </div>
        <p className="mt-3 text-[13px] font-semibold text-ink dark:text-paper">{isUploading ? 'Processing and indexing…' : isDragging ? 'Release to upload' : 'Drop a document here'}</p>
        {!isUploading && <p className="mt-1 text-[13px] text-ink/55 dark:text-paper/50">or <span className="font-semibold text-coral-dark underline-offset-4 group-hover:underline dark:text-coral">browse files</span></p>}
        <div className="mt-3 flex gap-1.5" aria-hidden="true">
          {['PDF', 'TXT', 'MD'].map((format) => <span key={format} className="rounded-md bg-ink/5 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-ink/55 dark:bg-paper/8 dark:text-paper/50">{format}</span>)}
        </div>
      </button>
      <input ref={inputRef} type="file" accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown" className="hidden" onChange={(event) => { handleFile(event.target.files?.[0]); event.currentTarget.value = '' }} />

      <div className="mt-6">
        <div className="flex items-center justify-between">
          <p className="section-label">Session library</p>
          <span className="badge badge-neutral px-1.5">{documents.length}</span>
        </div>
        {documents.length === 0 ? (
          <div className="mt-3 rounded-xl border border-dashed border-ink/10 px-3 py-5 text-center dark:border-paper/10">
            <FileText className="mx-auto h-5 w-5 text-ink/35 dark:text-paper/35" />
            <p className="mt-2 text-[13px] text-ink/55 dark:text-paper/50">Uploaded files appear here.</p>
          </div>
        ) : (
          <ul className="mt-3 space-y-2">
            {documents.map((document) => {
              const badge = statusBadge[document.status]
              const BadgeIcon = badge.icon
              return (
                <li key={document.id} className="flex animate-fade-up items-center gap-3 rounded-xl border border-ink/8 bg-card px-3 py-2.5 shadow-soft dark:border-paper/10 dark:bg-night-panel">
                  <div className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${document.status === 'failed' ? 'bg-coral/10 text-coral-dark dark:text-coral' : 'bg-ink/5 text-ink/60 dark:bg-paper/8 dark:text-paper/65'}`}><FileText className="h-4 w-4" /></div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold text-ink dark:text-paper" title={document.filename}>{document.filename}</p>
                    <p className="mt-0.5 text-xs text-ink/50 dark:text-paper/45">{formatBytes(document.size)}{document.totalChunks ? ` · ${document.totalChunks} chunks` : ''}</p>
                  </div>
                  <span className={`badge ${badge.className}`}>
                    <BadgeIcon className={`h-3 w-3 ${document.status === 'uploading' ? 'animate-spin' : ''}`} />
                    {badge.label}
                  </span>
                </li>
              )
            })}
          </ul>
        )}
      </div>
      <div className="alert alert-info mt-5 animate-none text-xs">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <p>Documents are kept in your authenticated knowledge base. The list above reflects this session.</p>
      </div>
    </section>
  )
}
