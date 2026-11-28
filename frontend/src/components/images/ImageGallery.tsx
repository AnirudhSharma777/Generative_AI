import { Images, LoaderCircle } from 'lucide-react'
import type { GeneratedImage } from '../../types/images'

interface ImageGalleryProps {
  images: GeneratedImage[]
  isLoading: boolean
  selectedId?: string
  onSelect: (image: GeneratedImage) => void
}

export function ImageGallery({ images, isLoading, selectedId, onSelect }: ImageGalleryProps) {
  return (
    <section>
      <div className="flex items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-coral">Your corner</p><h2 className="mt-2 font-display text-2xl font-semibold tracking-[-0.04em] text-ink dark:text-paper">Image library</h2></div><p className="text-xs text-ink/40 dark:text-paper/40">{images.length} {images.length === 1 ? 'creation' : 'creations'}</p></div>
      {isLoading ? <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map((item) => <div key={item} className="aspect-[4/3] animate-pulse rounded-2xl bg-ink/6 dark:bg-paper/6" />)}</div> : images.length === 0 ? <div className="mt-5 rounded-2xl border border-dashed border-ink/10 px-5 py-12 text-center dark:border-paper/10"><Images className="mx-auto h-6 w-6 text-ink/25 dark:text-paper/25" /><p className="mt-3 text-sm font-semibold text-ink/55 dark:text-paper/55">No images yet</p><p className="mt-1 text-xs text-ink/35 dark:text-paper/35">Generated images will collect here automatically.</p></div> : <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{images.map((image) => <button type="button" key={image.image_id} onClick={() => onSelect(image)} className={`group overflow-hidden rounded-2xl border text-left transition hover:-translate-y-0.5 hover:shadow-sm ${selectedId === image.image_id ? 'border-coral ring-2 ring-coral/15' : 'border-ink/8 dark:border-paper/10'}`}><div className="aspect-[4/3] overflow-hidden bg-ink/5 dark:bg-paper/5"><img src={image.image_url} alt={image.prompt} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /></div><div className="bg-paper p-3 dark:bg-night-panel"><p className="line-clamp-2 text-xs leading-5 text-ink dark:text-paper">{image.prompt}</p><p className="mt-1 text-[10px] text-ink/35 dark:text-paper/35">{new Date(image.created_at).toLocaleDateString()}</p></div></button>)}</div>}
    </section>
  )
}
