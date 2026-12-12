import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getAnonymousSessionId } from '../lib/anonymousSession'
import { chatApi, getAccessToken, getApiErrorMessage, imageApi } from '../lib/api'
import { savePendingPrompt } from '../lib/pendingPrompt'
import type { ChatMessage, Conversation } from '../types/chat'

const DEFAULT_TITLE = 'New Chat'

/** A short, readable title from the first message, e.g. for the sidebar. */
function titleFromMessage(content: string) {
  const singleLine = content.replace(/\s+/g, ' ').trim()
  return singleLine.length > 48 ? `${singleLine.slice(0, 45).trimEnd()}…` : singleLine
}

function makeLocalMessage(conversationId: string, role: ChatMessage['role'], content: string): ChatMessage {
  return {
    _id: `local-${crypto.randomUUID()}`,
    conversation_id: conversationId,
    role,
    content,
    created_at: new Date().toISOString(),
  }
}

function isImagePrompt(content: string) {
  return /\bimages?\b/i.test(content)
}

function makeGeneratedImageMessage(imageUrl: string, prompt: string) {
  return `![Generated image](${imageUrl})\n\n**Prompt:** ${prompt}\n\n[Open full image](${imageUrl})`
}

export function useChat() {
  const navigate = useNavigate()
  const location = useLocation()
  const { token } = useAuth()
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isLoadingConversations, setIsLoadingConversations] = useState(true)
  const [isLoadingMessages, setIsLoadingMessages] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const conversationRequestRef = useRef(0)
  const listRequestRef = useRef(0)
  // A ref updates synchronously, so two quick clicks cannot both get past the guard.
  const sendingRef = useRef(false)

  const refreshConversations = useCallback(async () => {
    const requestId = ++listRequestRef.current
    // A guest without a session has no conversations yet; skip the request until they start one.
    if (!getAccessToken() && !getAnonymousSessionId()) {
      setConversations([])
      setIsLoadingConversations(false)
      return
    }

    try {
      const response = await chatApi.listConversations()
      if (requestId === listRequestRef.current) setConversations(response.conversations)
    } catch (requestError) {
      if (requestId === listRequestRef.current) setError(getApiErrorMessage(requestError))
    } finally {
      if (requestId === listRequestRef.current) setIsLoadingConversations(false)
    }
  }, [])

  // Logging in or out swaps whose conversations are visible: clear the old view and reload.
  useEffect(() => {
    conversationRequestRef.current += 1
    setActiveConversation(null)
    setMessages([])
    setIsLoadingMessages(false)
    setError(null)
    setIsLoadingConversations(true)
    void refreshConversations()
  }, [refreshConversations, token])

  const createConversation = useCallback(async () => {
    setError(null)

    // Reuse an open conversation that has no messages yet instead of creating empty duplicates.
    if (activeConversation && messages.length === 0 && !isLoadingMessages) {
      return activeConversation
    }

    try {
      const response = await chatApi.createConversation()
      const conversation = response.conversation
      setConversations((current) => [conversation, ...current.filter((item) => item._id !== conversation._id)])
      setActiveConversation(conversation)
      setMessages([])
      return conversation
    } catch (requestError) {
      const message = getApiErrorMessage(requestError)
      setError(message)
      throw requestError
    }
  }, [activeConversation, isLoadingMessages, messages.length])

  const selectConversation = useCallback(async (conversationId: string) => {
    const requestId = ++conversationRequestRef.current
    setError(null)
    setIsLoadingMessages(true)
    setMessages([])

    try {
      const response = await chatApi.getConversation(conversationId)
      if (requestId !== conversationRequestRef.current) return
      setActiveConversation(response.conversation)
      setConversations((current) =>
        current.map((conversation) =>
          conversation._id === response.conversation._id ? response.conversation : conversation,
        ),
      )
      setMessages(response.messages)
    } catch (requestError) {
      if (requestId !== conversationRequestRef.current) return
      setError(getApiErrorMessage(requestError))
    } finally {
      if (requestId === conversationRequestRef.current) setIsLoadingMessages(false)
    }
  }, [])

  const renameConversation = useCallback(async (conversationId: string, title: string) => {
    const nextTitle = title.trim()
    if (!nextTitle) return

    setError(null)
    try {
      const response = await chatApi.renameConversation(conversationId, nextTitle)
      setConversations((current) =>
        current.map((conversation) =>
          conversation._id === conversationId ? { ...conversation, title: response.title } : conversation,
        ),
      )
      setActiveConversation((current) =>
        current?._id === conversationId ? { ...current, title: response.title } : current,
      )
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    }
  }, [])

  const deleteConversation = useCallback(async (conversationId: string) => {
    setError(null)
    try {
      await chatApi.deleteConversation(conversationId)
      setConversations((current) => current.filter((conversation) => conversation._id !== conversationId))
      if (activeConversation?._id === conversationId) {
        setActiveConversation(null)
        setMessages([])
      }
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    }
  }, [activeConversation])

  const sendMessage = useCallback(
    async (value: string) => {
      const content = value.trim()
      if (!content || sendingRef.current) return

      // Check before creating a conversation or showing the message, so nothing is left half-sent.
      if (isImagePrompt(content) && !getAccessToken()) {
        savePendingPrompt(content)
        navigate('/login', {
          state: { from: location.pathname, notice: 'To create images you need to log in.' },
        })
        return
      }

      setError(null)
      sendingRef.current = true
      setIsSending(true)
      const isFirstMessage = messages.length === 0

      try {
        let conversation = activeConversation
        if (!conversation) {
          conversation = await createConversation()
        }

        const optimisticMessage = makeLocalMessage(conversation._id, 'user', content)
        setMessages((current) => [...current, optimisticMessage])

        let assistantContent: string
        if (isImagePrompt(content)) {
          const generatedImage = await imageApi.generate(content)
          assistantContent = makeGeneratedImageMessage(generatedImage.image_url, generatedImage.prompt)
          await chatApi.addMessage(conversation._id, 'user', content)
          await chatApi.addMessage(conversation._id, 'assistant', assistantContent)
        } else {
          const response = await chatApi.sendMessage(conversation._id, content)
          assistantContent = response.data.assistant_response
        }

        const assistantMessage = makeLocalMessage(conversation._id, 'assistant', assistantContent)
        setMessages((current) => [...current, assistantMessage])

        // Name a fresh conversation after its first message so the history stays readable.
        if (isFirstMessage && conversation.title === DEFAULT_TITLE) {
          const title = titleFromMessage(content)
          try {
            await chatApi.renameConversation(conversation._id, title)
            const conversationId = conversation._id
            setActiveConversation((current) => (current?._id === conversationId ? { ...current, title } : current))
          } catch {
            // The chat itself succeeded; keeping the default title is fine.
          }
        }
        await refreshConversations()
      } catch (requestError) {
        setError(getApiErrorMessage(requestError))
      } finally {
        sendingRef.current = false
        setIsSending(false)
      }
    },
    [activeConversation, createConversation, location.pathname, messages.length, navigate, refreshConversations],
  )

  return {
    activeConversation,
    conversations,
    messages,
    isLoadingConversations,
    isLoadingMessages,
    isSending,
    error,
    createConversation,
    deleteConversation,
    refreshConversations,
    renameConversation,
    selectConversation,
    sendMessage,
    clearError: () => setError(null),
  }
}
