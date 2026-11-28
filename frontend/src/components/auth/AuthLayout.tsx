import { ArrowLeft, ShieldCheck, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BrandMark } from '../BrandMark'

export function AuthLayout({ children, eyebrow, title, description }: { children: React.ReactNode; eyebrow: string; title: string; description: string }) {
  return (
    <main className="min-h-screen bg-paper text-ink dark:bg-night dark:text-paper">
      <div className="mx-auto grid min-h-screen max-w-[1440px] lg:grid-cols-[0.8fr_1.2fr]">
        <section className="relative hidden overflow-hidden bg-ink px-12 py-12 text-paper dark:bg-night-panel lg:flex lg:flex-col">
          <div className="pointer-events-none absolute -right-32 -top-24 h-80 w-80 rounded-full bg-mint/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-coral/25 blur-3xl" />
          <BrandMark />
          <div className="relative mt-auto max-w-md pb-5">
            <Sparkles className="h-6 w-6 text-mint" />
            <p className="mt-5 font-display text-4xl leading-[1.05] tracking-[-0.04em]">A quieter place to make ideas real.</p>
            <p className="mt-5 text-sm leading-6 text-paper/55">Chat, create, and keep your visual experiments in one calm workspace.</p>
            <div className="mt-10 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-paper/45">
              <ShieldCheck className="h-4 w-4 text-mint" />
              Your workspace, your creations
            </div>
          </div>
        </section>
        <section className="flex min-h-screen flex-col px-5 py-6 sm:px-10 lg:px-20">
          <div className="flex items-center justify-between">
            <Link to="/" className="inline-flex items-center gap-2 text-xs font-semibold text-ink/45 transition hover:text-ink dark:text-paper/45 dark:hover:text-paper">
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Orbit
            </Link>
            <div className="lg:hidden"><BrandMark compact /></div>
          </div>
          <div className="flex flex-1 items-center justify-center py-12">
            <div className="w-full max-w-[430px]">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-coral">{eyebrow}</p>
              <h1 className="mt-4 font-display text-4xl font-semibold tracking-[-0.05em] text-ink dark:text-paper sm:text-5xl">{title}</h1>
              <p className="mt-4 text-sm leading-6 text-ink/50 dark:text-paper/50">{description}</p>
              <div className="mt-8">{children}</div>
            </div>
          </div>
          <p className="text-center text-[10px] text-ink/30 dark:text-paper/30">By continuing, you agree to use Orbit responsibly.</p>
        </section>
      </div>
    </main>
  )
}

export function AuthInput({ label, type = 'text', value, onChange, placeholder, autoComplete }: { label: string; type?: string; value: string; onChange: (value: string) => void; placeholder: string; autoComplete?: string }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold text-ink/65 dark:text-paper/65">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="h-12 w-full rounded-xl border border-ink/10 bg-paper/70 px-3.5 text-sm text-ink outline-none transition placeholder:text-ink/30 focus:border-coral/45 focus:ring-4 focus:ring-coral/10 dark:border-paper/10 dark:bg-night-panel/70 dark:text-paper dark:placeholder:text-paper/30"
      />
    </label>
  )
}
