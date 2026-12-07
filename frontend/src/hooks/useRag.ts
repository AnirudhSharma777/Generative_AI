import { useCallback, useRef, useState } from 'react'
import { getApiErrorMessage } from '../lib/api'
import { ragService } from '../services/ragService'
import type { RagDocument, RagMessage } from '../types/rag'

const MAX_FILE_SIZE = 10 * 1024 * 1024
const ACCEPTED_EXTENSIONS = ['.pdf', '.txt', '.md']

function localId(prefix: string) {
  return `${prefix}-${crypto.randomUUID()}`
}

function validateFile(file: File) {
  const extension = `.${file.name.split('.').pop()?.toLowerCase() ?? ''}`
  if (!ACCEPTED_EXTENSIONS.includes(extension)) return 'Only PDF, TXT, and MD files are supported.'
  if (file.size > MAX_FILE_SIZE) return 'This file is larger than the 10 MB limit.'
  if (file.size === 0) return 'This file is empty.'
  return null
}

export function useRag() {
  const [documents, setDocuments] = useState<RagDocument[]>([])
  const [messages, setMessages] = useState<RagMessage[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [isAsking, setIsAsking] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const uploadingSignature = useRef<string | null>(null)

  const uploadDocument = useCallback(async (file: File) => {
    const validationError = validateFile(file)
    if (validationError) {
      setError(validationError)
      return false
    }

    const signature = `${file.name}:${file.size}:${file.lastModified}`
    if (uploadingSignature.current === signature || documents.some((document) => document.status !== 'failed' && document.filename === file.name && document.size === file.size)) {
      setError('This document is already in your current session.')
      return false
    }

    const pendingDocument: RagDocument = {
      id: localId('upload'),
      filename: file.name,
      size: file.size,
      status: 'uploading',
      uploadedAt: new Date().toISOString(),
    }

    uploadingSignature.current = signature
    setError(null)
    setNotice(null)
    setIsUploading(true)
    setDocuments((current) => [pendingDocument, ...current])

    try {
      const response = await ragService.uploadDocument(file)
      setDocuments((current) => current.map((document) => document.id === pendingDocument.id ? {
        ...document,
        id: response.document_id,
        filename: response.filename,
        status: 'uploaded',
        totalChunks: response.total_chunks,
      } : document))
      setNotice(`${response.filename} is ready for questions.`)
      return true
    } catch (requestError) {
      setDocuments((current) => current.map((document) => document.id === pendingDocument.id ? { ...document, status: 'failed' } : document))
      setError(getApiErrorMessage(requestError))
      return false
    } finally {
      uploadingSignature.current = null
      setIsUploading(false)
    }
  }, [documents])

  const askQuestion = useCallback(async (value: string) => {
    const question = value.trim()
    if (!question || isAsking) return

    setError(null)
    setNotice(null)
    setMessages((current) => [...current, { id: localId('question'), role: 'user', content: question, createdAt: new Date().toISOString() }])
    setIsAsking(true)

    try {
      const response = await ragService.askQuestion(question)
      setMessages((current) => [...current, { id: localId('answer'), role: 'assistant', content: response.answer, createdAt: new Date().toISOString() }])
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setIsAsking(false)
    }
  }, [isAsking])

  return {
    documents,
    messages,
    isUploading,
    isAsking,
    error,
    notice,
    uploadDocument,
    askQuestion,
    clearError: () => setError(null),
    clearNotice: () => setNotice(null),
  }
}
