import { Eraser, ImagePlus, WandSparkles } from 'lucide-react'
import { useState } from 'react'
import { LoadingSpinner } from '../common/LoadingSpinner'

const suggestions = [
  'A futuristic city at sunset',
  'A quiet mountain landscape in morning mist',
  'A cinematic portrait of a friendly robot',
]

interface ImagePromptFormProps {
  isGenerating: boolean
  remaining: number | null
  onGenerate: (prompt: string) => Promise<void>
}

export function ImagePromptForm({ isGenerating, remaining, onGenerate }: ImagePromptFormProps) {
  const [prompt, setPrompt] = useState('')
  const canGenerate = prompt.trim().length >= 3 && !isGenerating && remaining !== null && remaining > 0

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!canGenerate) return
    await onGenerate(prompt.trim())
    setPrompt('')
  }

  return (
    <form onSubmit={submit} className="rounded-[24px] border border-ink/8 bg-paper/70 p-4 shadow-sm dark:border-paper/10 dark:bg-night-panel/70 sm:p-5">
      <div className="flex items-center gap-2 text-xs font-semibold text-ink dark:text-paper"><ImagePlus className="h-4 w-4 text-coral" /> Describe your image</div>
      <textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="Describe the image you want to create..." rows={5} maxLength={1000} className="mt-4 min-h-[140px] w-full resize-none rounded-2xl border border-ink/8 bg-paper/70 p-4 text-sm leading-6 text-ink outline-none transition placeholder:text-ink/30 focus:border-coral/35 focus:ring-4 focus:ring-coral/10 dark:border-paper/10 dark:bg-night/50 dark:text-paper dark:placeholder:text-paper/30" />
      <div className="mt-3 flex flex-wrap gap-2">
        {suggestions.map((suggestion) => <button key={suggestion} type="button" onClick={() => setPrompt(suggestion)} className="rounded-full border border-ink/8 px-2.5 py-1.5 text-[10px] font-medium text-ink/55 transition hover:border-coral/35 hover:text-ink dark:border-paper/10 dark:text-paper/55 dark:hover:text-paper">{suggestion}</button>)}
      </div>
      <div className="mt-5 flex items-center justify-between gap-3">
        <button type="button" onClick={() => setPrompt('')} disabled={!prompt || isGenerating} className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink/40 transition hover:text-ink disabled:opacity-30 dark:text-paper/40 dark:hover:text-paper"><Eraser className="h-3.5 w-3.5" /> Clear</button>
        <button type="submit" disabled={!canGenerate} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-ink px-4 text-xs font-semibold text-paper transition hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-mint dark:text-ink dark:hover:bg-mint/90">
          {isGenerating ? <LoadingSpinner label="Creating" /> : <><WandSparkles className="h-3.5 w-3.5" /> Generate image</>}
        </button>
      </div>
      {remaining === 0 && <p className="mt-3 text-right text-[10px] font-medium text-coral">Daily limit reached. Your credits reset at midnight UTC.</p>}
      {remaining === null && <p className="mt-3 text-right text-[10px] text-ink/35 dark:text-paper/35">Usage is still loading...</p>}
    </form>
  )
}
