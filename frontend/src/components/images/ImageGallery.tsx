import { Images } from 'lucide-react'
import type { GeneratedImage } from '../../types/images'

interface ImageGalleryProps {
  images: GeneratedImage[]
  isLoading: boolean
  selectedId?: string
  onSelect: (image: GeneratedImage) => void
}

export function ImageGallery({ images, isLoading, selectedId, onSelect }: ImageGalleryProps) {
  return (
    <section aria-labelledby="image-library-heading">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Your corner</p>
          <h2 id="image-library-heading" className="mt-2 font-display text-2xl font-semibold tracking-[-0.035em] text-ink dark:text-paper">Image library</h2>
        </div>
        <span className="badge badge-neutral">{images.length} {images.length === 1 ? 'creation' : 'creations'}</span>
      </div>
      {isLoading ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-busy="true" aria-label="Loading image library">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="card overflow-hidden">
              <div className="skeleton aspect-[4/3] rounded-none" />
              <div className="space-y-2 p-3"><div className="skeleton h-3 w-4/5" /><div className="skeleton h-2.5 w-1/3" /></div>
            </div>
          ))}
        </div>
      ) : images.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-ink/14 px-5 py-14 text-center dark:border-paper/14">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-ink/8 bg-card text-ink/45 shadow-soft dark:border-paper/10 dark:bg-night-panel dark:text-paper/45"><Images className="h-5 w-5" /></div>
          <p className="mt-4 text-sm font-semibold text-ink/75 dark:text-paper/75">No images yet</p>
          <p className="mt-1 text-[13px] text-ink/55 dark:text-paper/50">Generated images will collect here automatically.</p>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {images.map((image, index) => {
            const isSelected = selectedId === image.image_id
            return (
              <button
                type="button"
                key={image.image_id}
                onClick={() => onSelect(image)}
                aria-pressed={isSelected}
                style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
                className={`card card-interactive group animate-fade-up overflow-hidden text-left ${isSelected ? 'border-coral ring-2 ring-coral/25 dark:border-coral' : ''}`}
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-ink/5 dark:bg-paper/5">
                  <img src={image.image_url} alt={image.prompt} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" />
                  {isSelected && <span className="badge absolute left-2.5 top-2.5 bg-coral text-paper shadow-sm">Viewing</span>}
                </div>
                <div className="p-3">
                  <p className="line-clamp-2 text-[13px] leading-5 text-ink dark:text-paper">{image.prompt}</p>
                  <p className="mt-1 text-xs text-ink/50 dark:text-paper/45">{new Date(image.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                </div>
              </button>
            )
          })}
        </div>
      )}
    </section>
  )
}
