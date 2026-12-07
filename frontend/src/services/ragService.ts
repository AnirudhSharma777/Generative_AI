import { request } from '../lib/api'
import type { RagAskResponse, RagUploadResponse } from '../types/rag'

export const ragService = {
  uploadDocument: (file: File) => {
    const formData = new FormData()
    formData.append('file', file, file.name)

    return request<RagUploadResponse>('/api/v1/rag/upload', {
      method: 'POST',
      body: formData,
    })
  },

  askQuestion: (question: string) =>
    request<RagAskResponse>('/api/v1/rag/ask', {
      method: 'POST',
      body: JSON.stringify({ question }),
    }),
}
