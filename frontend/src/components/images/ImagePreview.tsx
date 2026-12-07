import { Check, Copy, Download, ExternalLink, ImageIcon, WandSparkles } from 'lucide-react'
import { useState } from 'react'
import type { GeneratedImage } from '../../types/images'

function GeneratingOverlay() {
  return (
    <div className="absolute inset-0 grid animate-fade-in place-items-center bg-paper/70 backdrop-blur-sm dark:bg-night/70" role="status" aria-live="polite">
      <div className="text-center">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-ink text-paper shadow-float dark:bg-mint dark:text-ink"><WandSparkles className="h-5 w-5 animate-pulse" /></div>
        <p className="mt-3 text-sm font-semibold text-ink dark:text-paper">Creating your image…</p>
        <p className="mt-1 text-xs text-ink/55 dark:text-paper/50">This usually takes a few seconds.</p>
      </div>
    </div>
  )
}

export function ImagePreview({ image, isGenerating = false }: { image: GeneratedImage | null; isGenerating?: boolean }) {
  const [copied, setCopied] = useState(false)

  if (!image) {
    return (
      <div className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-[22px] border border-dashed border-ink/14 bg-card/60 p-8 text-center dark:border-paper/14 dark:bg-night-panel/50">
        {isGenerating ? <div className="skeleton absolute inset-0 rounded-none" /> : null}
        {isGenerating ? <GeneratingOverlay /> : (
          <div>
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-ink/8 bg-card text-ink/45 shadow-soft dark:border-paper/10 dark:bg-night-card dark:text-paper/45"><ImageIcon className="h-5 w-5" /></div>
            <p className="mt-4 text-sm font-semibold text-ink/75 dark:text-paper/75">Your next image will appear here</p>
            <p className="mt-1 text-[13px] text-ink/55 dark:text-paper/50">Write a prompt and let Orbit build the first frame.</p>
          </div>
        )}
      </div>
    )
  }

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(image.image_url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard access may be unavailable in an insecure local context.
    }
  }

  const download = async () => {
    try {
      const response = await fetch(image.image_url)
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = `orbit-${image.image_id}.png`
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      URL.revokeObjectURL(url)
    } catch {
      window.open(image.image_url, '_blank', 'noopener,noreferrer')
    }
  }

  return (
    <div className="card overflow-hidden">
      <div className="group relative aspect-[4/3] bg-ink/5 dark:bg-paper/5">
        <img key={image.image_id} src={image.image_url} alt={image.prompt} className="h-full w-full animate-fade-in object-cover" />
        <a href={image.image_url} target="_blank" rel="noreferrer" className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-xl bg-ink/60 text-paper opacity-90 backdrop-blur transition hover:bg-ink/85 hover:opacity-100" aria-label="Open full image" title="Open full size">
          <ExternalLink className="h-4 w-4" />
        </a>
        {isGenerating && <GeneratingOverlay />}
      </div>
      <div className="p-4 sm:p-5">
        <p className="section-label">Prompt</p>
        <p className="mt-1.5 line-clamp-3 text-sm leading-6 text-ink dark:text-paper">{image.prompt}</p>
        <p className="mt-2 text-xs text-ink/50 dark:text-paper/45">{new Date(image.created_at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</p>
        <div className="mt-4 flex gap-2">
          <button type="button" onClick={() => void download()} className="btn btn-primary btn-md flex-1"><Download className="h-4 w-4" /> Download</button>
          <button type="button" onClick={() => void copyUrl()} className="btn btn-secondary btn-md px-3" aria-label={copied ? 'Image URL copied' : 'Copy image URL'} title="Copy image URL">
            {copied ? <Check className="h-4 w-4 text-mint-dark dark:text-mint" /> : <Copy className="h-4 w-4" />}
            <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy link'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
