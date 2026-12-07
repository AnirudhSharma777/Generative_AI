import { ArrowUpRight, FileSearch, ListChecks, MessageSquareText, Search, Sparkles, UploadCloud, Waypoints } from 'lucide-react'

const suggestions = [
  { icon: FileSearch, label: 'Summarize this document.' },
  { icon: ListChecks, label: 'Explain the main workflow.' },
  { icon: Search, label: 'What are the important requirements?' },
  { icon: Sparkles, label: 'Find specific information in my documents.' },
]

const steps = [
  { icon: UploadCloud, title: 'Upload', description: 'Add a PDF, TXT, or MD file.' },
  { icon: Waypoints, title: 'Index', description: 'Orbit splits and indexes it.' },
  { icon: MessageSquareText, title: 'Ask', description: 'Get answers from your sources.' },
]

export function RagWelcome({ onSuggestion }: { onSuggestion: (question: string) => void }) {
  return (
    <div className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
      <div className="w-full max-w-2xl animate-fade-up">
        <p className="eyebrow">Document assistant</p>
        <h2 className="mt-3 max-w-lg font-display text-[2.25rem] font-semibold leading-[1.06] tracking-[-0.03em] text-ink dark:text-paper sm:text-5xl">Ask your knowledge base anything.</h2>
        <p className="mt-4 max-w-xl text-[15px] leading-7 text-ink/60 dark:text-paper/55">
          Upload a source <span className="hidden lg:inline">on the left</span><span className="lg:hidden">above</span>, then ask questions here. Orbit will look for the answer in your indexed documents.
        </p>

        <ol className="mt-8 grid gap-3 sm:grid-cols-3">
          {steps.map(({ icon: Icon, title, description }, index) => (
            <li key={title} className="card flex items-start gap-3 p-3.5">
              <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-ink/5 text-ink/70 dark:bg-paper/8 dark:text-paper/70">
                <Icon className="h-4 w-4" />
                <span className="absolute -right-1.5 -top-1.5 grid h-4 w-4 place-items-center rounded-full bg-coral text-[10px] font-bold text-paper">{index + 1}</span>
              </span>
              <span>
                <span className="block text-[13px] font-semibold text-ink dark:text-paper">{title}</span>
                <span className="mt-0.5 block text-xs leading-5 text-ink/55 dark:text-paper/50">{description}</span>
              </span>
            </li>
          ))}
        </ol>

        <p className="section-label mt-9">Try asking</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {suggestions.map(({ icon: Icon, label }) => (
            <button type="button" key={label} onClick={() => onSuggestion(label)} className="card card-interactive group flex items-center gap-3 px-3.5 py-3 text-left text-[13px] font-medium text-ink/75 hover:border-coral/35 hover:text-ink dark:text-paper/75 dark:hover:border-coral/35 dark:hover:text-paper">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-coral/10 text-coral-dark dark:bg-coral/12 dark:text-coral"><Icon className="h-4 w-4" /></span>
              <span className="flex-1">{label}</span>
              <ArrowUpRight className="h-4 w-4 text-ink/25 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-coral-dark dark:text-paper/25 dark:group-hover:text-coral" />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
