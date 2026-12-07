import { Eraser, Lightbulb, WandSparkles } from 'lucide-react'
import { useState } from 'react'
import { LoadingSpinner } from '../common/LoadingSpinner'

const suggestions = [
  'A futuristic city at sunset',
  'A quiet mountain landscape in morning mist',
  'A cinematic portrait of a friendly robot',
]

const MAX_LENGTH = 1000

interface ImagePromptFormProps {
  isGenerating: boolean
  remaining: number | null
  onGenerate: (prompt: string) => Promise<void>
}

export function ImagePromptForm({ isGenerating, remaining, onGenerate }: ImagePromptFormProps) {
  const [prompt, setPrompt] = useState('')
  const canGenerate = prompt.trim().length >= 3 && !isGenerating && remaining !== null && remaining > 0
  const isTooShort = prompt.length > 0 && prompt.trim().length < 3

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!canGenerate) return
    await onGenerate(prompt.trim())
    setPrompt('')
  }

  return (
    <form onSubmit={submit} className="card p-4 sm:p-5">
      <label htmlFor="image-prompt" className="text-[13px] font-semibold text-ink dark:text-paper">Describe your image</label>
      <p className="mt-0.5 text-xs text-ink/55 dark:text-paper/50">Mention the subject, setting, mood and style for the best results.</p>
      <div className="relative mt-3">
        <textarea
          id="image-prompt"
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          placeholder="e.g. A cozy reading nook by a rainy window, warm lamp light, watercolor style"
          rows={5}
          maxLength={MAX_LENGTH}
          disabled={isGenerating}
          aria-describedby="image-prompt-meta"
          className={`field min-h-[148px] resize-none py-3 pb-8 leading-6 ${isTooShort ? 'field-invalid' : ''}`}
        />
        <span className={`pointer-events-none absolute bottom-2.5 right-3 text-[11px] tabular-nums ${prompt.length > MAX_LENGTH * 0.9 ? 'text-coral-dark dark:text-coral' : 'text-ink/40 dark:text-paper/35'}`}>
          {prompt.length}/{MAX_LENGTH}
        </span>
      </div>
      <p id="image-prompt-meta" className={`mt-1.5 min-h-[18px] text-xs ${isTooShort ? 'text-coral-dark dark:text-coral' : 'text-transparent'}`} aria-live="polite">
        {isTooShort ? 'Add a few more characters to describe your image.' : ''}
      </p>

      <div className="mt-2">
        <p className="flex items-center gap-1.5 text-xs font-medium text-ink/55 dark:text-paper/50"><Lightbulb className="h-3.5 w-3.5" /> Try one of these</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {suggestions.map((suggestion) => (
            <button key={suggestion} type="button" onClick={() => setPrompt(suggestion)} disabled={isGenerating} className={`chip disabled:opacity-50 ${prompt === suggestion ? 'border-coral/50 bg-coral/8 text-ink dark:text-paper' : ''}`}>
              {suggestion}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-ink/8 pt-4 dark:border-paper/10">
        <button type="button" onClick={() => setPrompt('')} disabled={!prompt || isGenerating} className="btn btn-ghost btn-sm"><Eraser className="h-3.5 w-3.5" /> Clear</button>
        <button type="submit" disabled={!canGenerate} className="btn btn-primary btn-md">
          {isGenerating ? <LoadingSpinner label="Creating" /> : <><WandSparkles className="h-4 w-4" /> Generate image</>}
        </button>
      </div>
      {remaining === 0 && <p className="mt-3 text-right text-xs font-medium text-coral-dark dark:text-coral">Daily limit reached. Your credits reset at midnight UTC.</p>}
      {remaining === null && <p className="mt-3 text-right text-xs text-ink/50 dark:text-paper/45">Usage is still loading…</p>}
    </form>
  )
}
