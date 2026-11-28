export interface GeneratedImage {
  image_id: string
  prompt: string
  image_url: string
  model?: string | null
  created_at: string
}

export interface GeneratedImagesResponse {
  total: number
  images: GeneratedImage[]
}

export interface GeneratedImageResponse {
  message: string
  image_id: string
  prompt: string
  image_url: string
  model: string
}

export interface ImageUsage {
  used: number
  limit: number
  remaining: number
  date: string
}
