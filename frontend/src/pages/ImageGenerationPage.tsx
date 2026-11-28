import { RefreshCw, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ImageGallery } from '../components/images/ImageGallery'
import { ImagePreview } from '../components/images/ImagePreview'
import { ImagePromptForm } from '../components/images/ImagePromptForm'
import { ImageUsageIndicator } from '../components/images/ImageUsageIndicator'
import { useImages } from '../hooks/useImages'
import type { GeneratedImage } from '../types/images'

export function ImageGenerationPage() {
  const { images, usage, isLoading, isGenerating, error, generate, refresh, clearError } = useImages()
  const [selectedImage, setSelectedImage] = useState<GeneratedImage | null>(null)
  const currentImage = selectedImage ?? images[0] ?? null

  const generateImage = async (prompt: string) => {
    const image = await generate(prompt)
    if (image) setSelectedImage(image)
  }

  return (
    <section className="min-h-0 flex-1 overflow-y-auto bg-paper dark:bg-night">
      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between"><div><div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-coral"><Sparkles className="h-3.5 w-3.5" /> Image studio</div><h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.055em] text-ink dark:text-paper sm:text-5xl">Make something visual.</h1><p className="mt-3 max-w-xl text-sm leading-6 text-ink/50 dark:text-paper/50">Turn a sentence into a visual idea, then keep every creation in your own corner of Orbit.</p></div><div className="flex flex-wrap items-center gap-2 self-start xl:self-end"><Link to="/" className="inline-flex h-10 items-center justify-center rounded-xl border border-ink/10 px-3.5 text-xs font-semibold text-ink/60 transition hover:bg-ink/5 dark:border-paper/10 dark:text-paper/60 dark:hover:bg-paper/8">Back to chat</Link><button type="button" onClick={() => void refresh()} disabled={isLoading} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-ink/10 px-3.5 text-xs font-semibold text-ink/60 transition hover:bg-ink/5 disabled:opacity-40 dark:border-paper/10 dark:text-paper/60 dark:hover:bg-paper/8"><RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} /> Refresh library</button></div></div>
        <div className="mt-8 grid gap-5 xl:grid-cols-[minmax(0,0.85fr)_minmax(360px,1.15fr)]"><div className="space-y-4"><ImageUsageIndicator usage={usage} /><ImagePromptForm isGenerating={isGenerating} remaining={usage?.remaining ?? null} onGenerate={generateImage} />{error && <div className="flex items-start justify-between gap-3 rounded-xl bg-coral/10 px-3.5 py-3 text-xs leading-5 text-coral"><span>{error}</span><button type="button" onClick={clearError} className="shrink-0 font-semibold underline">Dismiss</button></div>}</div><ImagePreview image={currentImage} /></div>
        <div className="mt-12"><ImageGallery images={images} isLoading={isLoading} selectedId={currentImage?.image_id} onSelect={setSelectedImage} /></div>
      </div>
    </section>
  )
}
