import { ArrowRight, ArrowUpRight, BookOpenCheck, Compass, ImagePlus, Lightbulb, MessageCircle, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

interface WelcomePanelProps {
  hasConversation: boolean
  onPrompt: (prompt: string) => void
}

const prompts = [
  { icon: Compass, label: 'Explore', prompt: 'Help me think through a new project idea.' },
  { icon: Lightbulb, label: 'Learn', prompt: 'Explain a complex topic in a simple way.' },
  { icon: MessageCircle, label: 'Write', prompt: 'Help me write a clear and thoughtful message.' },
]

const tools = [
  { to: '/images', icon: ImagePlus, label: 'Image studio', description: 'Turn a sentence into an image' },
  { to: '/documents', icon: BookOpenCheck, label: 'Document assistant', description: 'Ask questions about your files' },
]

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

export function WelcomePanel({ hasConversation, onPrompt }: WelcomePanelProps) {
  const { user } = useAuth()
  const firstName = user?.name?.trim().split(/\s+/)[0]

  if (hasConversation) {
    return (
      <div className="flex flex-1 animate-fade-in items-center justify-center px-6 py-10">
        <div className="max-w-sm text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-ink text-paper shadow-sm dark:bg-mint dark:text-ink">
            <Sparkles className="h-5 w-5" />
          </div>
          <h2 className="mt-5 font-display text-2xl font-semibold tracking-[-0.03em] text-ink dark:text-paper">A fresh thread</h2>
          <p className="mt-2 text-sm leading-6 text-ink/60 dark:text-paper/55">Ask a question, share an idea, or bring something you are working through.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative flex flex-1 items-center justify-center px-4 py-10 sm:px-8 sm:py-14">
      <div className="pointer-events-none absolute left-1/2 top-[18%] h-64 w-[min(640px,90%)] -translate-x-1/2 rounded-full bg-mint/25 blur-3xl dark:bg-mint/[0.07]" aria-hidden="true" />
      <div className="relative w-full max-w-2xl animate-fade-up">
        <div className="text-center">
          <div className="relative mx-auto grid h-14 w-14 place-items-center overflow-hidden rounded-2xl bg-ink text-paper shadow-float dark:bg-mint dark:text-ink dark:shadow-float-dark">
            <span className="absolute -right-2.5 -top-2.5 h-8 w-8 rounded-full bg-coral/90 blur-[2px]" />
            <Sparkles className="relative h-6 w-6" strokeWidth={2.2} />
          </div>
          <p className="eyebrow mt-7">{getGreeting()}{firstName ? `, ${firstName}` : ''}</p>
          <h1 className="mx-auto mt-3 max-w-xl font-display text-[2.5rem] font-semibold leading-[1.05] tracking-[-0.03em] text-ink dark:text-paper sm:text-[3.5rem]">
            Where will your curiosity take you?
          </h1>
          <p className="mx-auto mt-4 max-w-md text-[15px] leading-7 text-ink/60 dark:text-paper/55">
            Orbit is here to help you understand, create, and move ideas forward. Pick a starting point or type below.
          </p>
        </div>

        <div className="mt-10 grid gap-3 sm:grid-cols-3">
          {prompts.map(({ icon: Icon, label, prompt }, index) => (
            <button
              key={label}
              type="button"
              onClick={() => onPrompt(prompt)}
              style={{ animationDelay: `${120 + index * 60}ms` }}
              className="card card-interactive group flex animate-fade-up flex-col p-4 text-left hover:border-coral/35 dark:hover:border-coral/35"
            >
              <div className="flex items-center justify-between">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-coral/10 text-coral-dark transition group-hover:bg-coral group-hover:text-paper dark:bg-coral/12 dark:text-coral dark:group-hover:text-ink">
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <ArrowUpRight className="h-4 w-4 text-ink/25 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-coral-dark dark:text-paper/25 dark:group-hover:text-coral" />
              </div>
              <p className="mt-5 text-sm font-semibold text-ink dark:text-paper">{label}</p>
              <p className="mt-1 text-[13px] leading-5 text-ink/60 dark:text-paper/55">{prompt}</p>
            </button>
          ))}
        </div>

        <div className="mt-8">
          <p className="section-label text-center">More in Orbit</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {tools.map(({ to, icon: Icon, label, description }) => (
              <Link key={to} to={to} className="group flex items-center gap-3 rounded-xl border border-transparent px-3 py-2.5 transition hover:border-ink/8 hover:bg-card hover:shadow-soft dark:hover:border-paper/10 dark:hover:bg-night-panel">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-ink/6 text-ink/65 dark:bg-paper/8 dark:text-paper/70"><Icon className="h-4 w-4" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-semibold text-ink dark:text-paper">{label}</span>
                  <span className="block truncate text-xs text-ink/55 dark:text-paper/50">{description}</span>
                </span>
                <ArrowRight className="h-4 w-4 text-ink/25 transition group-hover:translate-x-0.5 group-hover:text-ink/60 dark:text-paper/25 dark:group-hover:text-paper/60" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
