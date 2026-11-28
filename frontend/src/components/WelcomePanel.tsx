import { ArrowUpRight, Compass, Lightbulb, MessageCircle, Sparkles } from 'lucide-react'

interface WelcomePanelProps {
  hasConversation: boolean
  onPrompt: (prompt: string) => void
}

const prompts = [
  { icon: Compass, label: 'Explore', prompt: 'Help me think through a new project idea.' },
  { icon: Lightbulb, label: 'Learn', prompt: 'Explain a complex topic in a simple way.' },
  { icon: MessageCircle, label: 'Write', prompt: 'Help me write a clear and thoughtful message.' },
]

export function WelcomePanel({ hasConversation, onPrompt }: WelcomePanelProps) {
  if (hasConversation) {
    return (
      <div className="flex flex-1 items-center justify-center px-6 py-10">
        <div className="max-w-sm text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-ink text-paper shadow-sm dark:bg-mint dark:text-ink">
            <Sparkles className="h-5 w-5" />
          </div>
          <h2 className="mt-5 font-display text-xl font-semibold tracking-[-0.03em] text-ink dark:text-paper">A fresh thread</h2>
          <p className="mt-2 text-sm leading-6 text-ink/50 dark:text-paper/50">Ask a question, share an idea, or bring something you are working through.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-1 items-center justify-center px-5 py-12 sm:px-8">
      <div className="w-full max-w-2xl">
        <div className="relative overflow-hidden rounded-[28px] border border-ink/8 bg-paper/55 px-6 py-10 shadow-sm dark:border-paper/10 dark:bg-night-panel/55 sm:px-10 sm:py-14">
          <div className="pointer-events-none absolute -right-16 -top-20 h-52 w-52 rounded-full bg-mint/30 blur-3xl dark:bg-mint/10" />
          <div className="pointer-events-none absolute -bottom-28 -left-16 h-52 w-52 rounded-full bg-coral/15 blur-3xl dark:bg-coral/10" />
          <div className="relative">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-coral">Your thinking companion</p>
            <h1 className="mt-4 max-w-xl font-display text-4xl font-semibold leading-[1.04] tracking-[-0.055em] text-ink dark:text-paper sm:text-6xl">Where will your curiosity take you?</h1>
            <p className="mt-5 max-w-md text-sm leading-6 text-ink/50 dark:text-paper/50 sm:text-base">Orbit is here to help you understand, create, and move ideas forward.</p>
            <div className="mt-9 grid gap-2 sm:grid-cols-3">
              {prompts.map(({ icon: Icon, label, prompt }) => (
                <button key={label} type="button" onClick={() => onPrompt(prompt)} className="group rounded-2xl border border-ink/8 bg-paper/75 p-3.5 text-left transition hover:-translate-y-0.5 hover:border-coral/40 hover:shadow-sm dark:border-paper/10 dark:bg-night/45">
                  <div className="flex items-center justify-between">
                    <Icon className="h-4 w-4 text-coral" />
                    <ArrowUpRight className="h-3.5 w-3.5 text-ink/25 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-coral dark:text-paper/25" />
                  </div>
                  <p className="mt-7 text-xs font-semibold text-ink dark:text-paper">{label}</p>
                  <p className="mt-1 text-[11px] leading-4 text-ink/45 dark:text-paper/45">{prompt}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
