export interface RagUploadResponse {
  message: string
  document_id: string
  filename: string
  total_chunks: number
}

export interface RagAskResponse {
  answer: string
}

export interface RagDocument {
  id: string
  filename: string
  size: number
  status: 'uploading' | 'uploaded' | 'failed'
  uploadedAt: string
  totalChunks?: number
}

export type RagMessageRole = 'user' | 'assistant'

export interface RagMessage {
  id: string
  role: RagMessageRole
  content: string
  createdAt: string
}
