import { ArrowLeft, BookOpenCheck, CircleAlert, Eye, EyeOff, ImagePlus, MessageSquareText, ShieldCheck } from 'lucide-react'
import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { BrandMark } from '../BrandMark'

const features = [
  { icon: MessageSquareText, title: 'Chat that keeps up', description: 'Think out loud, draft, and learn with a patient assistant.' },
  { icon: ImagePlus, title: 'Image studio', description: 'Turn a single sentence into a visual idea you can keep.' },
  { icon: BookOpenCheck, title: 'Document assistant', description: 'Upload files and get answers grounded in your own sources.' },
]

export function AuthLayout({ children, eyebrow, title, description }: { children: React.ReactNode; eyebrow: string; title: string; description: string }) {
  return (
    <main className="min-h-screen bg-paper text-ink dark:bg-night dark:text-paper">
      <div className="mx-auto grid min-h-screen max-w-[1440px] lg:grid-cols-[minmax(420px,0.85fr)_1.15fr]">
        <section className="relative hidden overflow-hidden bg-ink px-12 py-12 text-paper dark:bg-night-panel lg:flex lg:flex-col xl:px-16">
          <div className="pointer-events-none absolute -right-32 -top-24 h-80 w-80 rounded-full bg-mint/20 blur-3xl" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-coral/25 blur-3xl" aria-hidden="true" />
          <div className="relative"><BrandMark inverted /></div>
          <div className="relative mt-auto max-w-md pb-4">
            <p className="font-display text-[2.6rem] leading-[1.05] tracking-[-0.025em]">A quieter place to make ideas real.</p>
            <p className="mt-5 text-[15px] leading-7 text-paper/65">Chat, create, and keep your visual experiments in one calm workspace.</p>
            <ul className="mt-10 space-y-5">
              {features.map(({ icon: Icon, title: featureTitle, description: featureDescription }) => (
                <li key={featureTitle} className="flex gap-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-paper/10 bg-paper/[0.06] text-mint">
                    <Icon className="h-[18px] w-[18px]" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-paper">{featureTitle}</span>
                    <span className="mt-0.5 block text-[13px] leading-5 text-paper/55">{featureDescription}</span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-12 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-paper/50">
              <ShieldCheck className="h-4 w-4 text-mint" />
              Your workspace, your creations
            </div>
          </div>
        </section>
        <section className="flex min-h-screen flex-col px-5 py-6 sm:px-10 lg:px-16 xl:px-24">
          <div className="flex items-center justify-between">
            <Link to="/" className="btn btn-ghost btn-sm -ml-3">
              <ArrowLeft className="h-4 w-4" />
              Back to Orbit
            </Link>
            <div className="lg:hidden"><BrandMark compact /></div>
          </div>
          <div className="flex flex-1 items-center justify-center py-10 sm:py-14">
            <div className="w-full max-w-[420px] animate-fade-up">
              <p className="eyebrow">{eyebrow}</p>
              <h1 className="mt-3 font-display text-[2.1rem] font-semibold leading-[1.1] tracking-[-0.025em] text-ink dark:text-paper sm:text-[2.5rem]">{title}</h1>
              <p className="mt-3 text-[15px] leading-7 text-ink/60 dark:text-paper/55">{description}</p>
              <div className="mt-8">{children}</div>
            </div>
          </div>
          <p className="text-center text-xs text-ink/45 dark:text-paper/40">By continuing, you agree to use Orbit responsibly.</p>
        </section>
      </div>
    </main>
  )
}

export function AuthInput({ label, type = 'text', value, onChange, placeholder, autoComplete, hint }: { label: string; type?: string; value: string; onChange: (value: string) => void; placeholder: string; autoComplete?: string; hint?: string }) {
  const id = useId()
  const [isRevealed, setIsRevealed] = useState(false)
  const isPassword = type === 'password'

  return (
    <div>
      <label htmlFor={id} className="field-label">{label}</label>
      <div className="relative">
        <input
          id={id}
          type={isPassword && isRevealed ? 'text' : type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className={`field h-12 ${isPassword ? 'pr-11' : ''}`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setIsRevealed((revealed) => !revealed)}
            aria-label={isRevealed ? 'Hide password' : 'Show password'}
            aria-pressed={isRevealed}
            className="absolute right-1.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-ink/45 transition hover:bg-ink/6 hover:text-ink dark:text-paper/45 dark:hover:bg-paper/8 dark:hover:text-paper"
          >
            {isRevealed ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>
      {hint && <p id={`${id}-hint`} className="field-hint">{hint}</p>}
    </div>
  )
}

export function AuthError({ message }: { message: string }) {
  return (
    <div role="alert" className="alert alert-error">
      <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
      <p>{message}</p>
    </div>
  )
}
