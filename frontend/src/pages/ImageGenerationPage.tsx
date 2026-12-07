import { ArrowLeft, CircleAlert, ImagePlus, RefreshCw, X } from 'lucide-react'
import { useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { WorkspaceHeader } from '../components/common/WorkspaceHeader'
import { ImageGallery } from '../components/images/ImageGallery'
import { ImagePreview } from '../components/images/ImagePreview'
import { ImagePromptForm } from '../components/images/ImagePromptForm'
import { ImageUsageIndicator } from '../components/images/ImageUsageIndicator'
import { useImages } from '../hooks/useImages'
import type { GeneratedImage } from '../types/images'
import type { WorkspaceContext } from './WorkspaceLayout'

export function ImageGenerationPage() {
  const workspace = useOutletContext<WorkspaceContext>()
  const { images, usage, isLoading, isGenerating, error, generate, refresh, clearError } = useImages()
  const [selectedImage, setSelectedImage] = useState<GeneratedImage | null>(null)
  const currentImage = selectedImage ?? images[0] ?? null

  const generateImage = async (prompt: string) => {
    const image = await generate(prompt)
    if (image) setSelectedImage(image)
  }

  return (
    <section className="flex min-h-0 min-w-0 flex-1 flex-col bg-paper dark:bg-night">
      <WorkspaceHeader
        icon={<ImagePlus className="h-4 w-4" />}
        title="Image studio"
        subtitle="Text to image"
        onOpenSidebar={() => workspace.setSidebarOpen(true)}
        actions={
          <>
            <Link to="/" className="btn btn-ghost btn-sm hidden sm:inline-flex"><ArrowLeft className="h-3.5 w-3.5" /> Back to chat</Link>
            <button type="button" onClick={() => void refresh()} disabled={isLoading} className="btn btn-secondary btn-sm" aria-label="Refresh library">
              <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh library</span>
            </button>
          </>
        }
      />

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-10">
          <div className="animate-fade-up">
            <p className="eyebrow">Image studio</p>
            <h2 className="page-title mt-2">Make something visual.</h2>
            <p className="mt-3 max-w-xl text-[15px] leading-7 text-ink/60 dark:text-paper/55">Turn a sentence into a visual idea, then keep every creation in your own corner of Orbit.</p>
          </div>

          <div className="mt-8 grid items-start gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <div className="space-y-4">
              <ImageUsageIndicator usage={usage} />
              <ImagePromptForm isGenerating={isGenerating} remaining={usage?.remaining ?? null} onGenerate={generateImage} />
              {error && (
                <div role="alert" className="alert alert-error">
                  <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  <p className="flex-1">{error}</p>
                  <button type="button" onClick={clearError} aria-label="Dismiss error" className="-mr-1 grid h-6 w-6 shrink-0 place-items-center rounded-md opacity-70 transition hover:bg-coral/10 hover:opacity-100"><X className="h-3.5 w-3.5" /></button>
                </div>
              )}
            </div>
            <div className="lg:sticky lg:top-6">
              <ImagePreview image={currentImage} isGenerating={isGenerating} />
            </div>
          </div>

          <div className="mt-14 border-t border-ink/8 pt-10 dark:border-paper/10">
            <ImageGallery images={images} isLoading={isLoading} selectedId={currentImage?.image_id} onSelect={setSelectedImage} />
          </div>
        </div>
      </div>
    </section>
  )
}
