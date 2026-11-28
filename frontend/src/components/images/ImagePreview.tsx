import { Check, Copy, Download, ExternalLink } from 'lucide-react'
import { useState } from 'react'
import type { GeneratedImage } from '../../types/images'

export function ImagePreview({ image }: { image: GeneratedImage | null }) {
  const [copied, setCopied] = useState(false)

  if (!image) {
    return <div className="grid min-h-[360px] place-items-center rounded-[24px] border border-dashed border-ink/12 bg-ink/[0.02] p-8 text-center dark:border-paper/12 dark:bg-paper/[0.02]"><div><div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-ink/6 text-ink/35 dark:bg-paper/8 dark:text-paper/35"><ExternalLink className="h-5 w-5" /></div><p className="mt-4 text-sm font-semibold text-ink/55 dark:text-paper/55">Your next image will appear here</p><p className="mt-1 text-xs text-ink/35 dark:text-paper/35">Write a prompt and let Orbit build the first frame.</p></div></div>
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
    <div className="overflow-hidden rounded-[24px] border border-ink/8 bg-paper shadow-sm dark:border-paper/10 dark:bg-night-panel">
      <div className="relative aspect-[4/3] bg-ink/5 dark:bg-paper/5"><img src={image.image_url} alt={image.prompt} className="h-full w-full object-cover" /><a href={image.image_url} target="_blank" rel="noreferrer" className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-xl bg-ink/65 text-paper backdrop-blur transition hover:bg-ink/85" aria-label="Open full image"><ExternalLink className="h-4 w-4" /></a></div>
      <div className="p-4"><p className="line-clamp-2 text-sm leading-5 text-ink dark:text-paper">{image.prompt}</p><p className="mt-2 text-[10px] uppercase tracking-[0.12em] text-ink/35 dark:text-paper/35">{new Date(image.created_at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</p><div className="mt-4 flex gap-2"><button type="button" onClick={() => void download()} className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-ink text-xs font-semibold text-paper transition hover:bg-ink/90 dark:bg-mint dark:text-ink"><Download className="h-3.5 w-3.5" /> Download</button><button type="button" onClick={() => void copyUrl()} className="grid h-9 w-9 place-items-center rounded-lg border border-ink/10 text-ink/55 transition hover:bg-ink/6 dark:border-paper/10 dark:text-paper/55 dark:hover:bg-paper/8" aria-label="Copy image URL">{copied ? <Check className="h-3.5 w-3.5 text-mint-dark" /> : <Copy className="h-3.5 w-3.5" />}</button></div></div>
    </div>
  )
}
