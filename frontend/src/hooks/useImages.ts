import { useCallback, useEffect, useState } from 'react'
import { imageApi, getApiErrorMessage, ApiError } from '../lib/api'
import type { GeneratedImage, ImageUsage } from '../types/images'

const DAILY_LIMIT_MESSAGE = 'You have reached your daily image generation limit of 5 images. Your limit resets at midnight UTC.'

export function useImages() {
  const [images, setImages] = useState<GeneratedImage[]>([])
  const [usage, setUsage] = useState<ImageUsage | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setIsLoading(true)
    try {
      const [gallery, currentUsage] = await Promise.all([imageApi.list(), imageApi.usage()])
      setImages(gallery.images)
      setUsage(currentUsage)
      setError(null)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const generate = useCallback(async (prompt: string) => {
    if (usage && usage.remaining <= 0) {
      setError(DAILY_LIMIT_MESSAGE)
      return null
    }

    setIsGenerating(true)
    setError(null)
    try {
      const generated = await imageApi.generate(prompt)
      const nextImage: GeneratedImage = {
        image_id: generated.image_id,
        prompt: generated.prompt,
        image_url: generated.image_url,
        model: generated.model,
        created_at: new Date().toISOString(),
      }
      setImages((current) => [nextImage, ...current.filter((image) => image.image_id !== nextImage.image_id)])
      try {
        setUsage(await imageApi.usage())
      } catch {
        // The generated image is still useful if the usage refresh is temporarily unavailable.
      }
      return nextImage
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 429) {
        setError(DAILY_LIMIT_MESSAGE)
      } else {
        setError(getApiErrorMessage(requestError))
      }
      return null
    } finally {
      setIsGenerating(false)
    }
  }, [usage])

  return { images, usage, isLoading, isGenerating, error, generate, refresh: load, clearError: () => setError(null) }
}
