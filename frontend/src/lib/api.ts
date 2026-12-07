import type {
  ChatResponse,
  Conversation,
  ConversationDetailResponse,
  ConversationsResponse,
} from '../types/chat'
import type {
  RegisterInput,
  RegisterResponse,
  VerifyOtpResponse,
  loginInput,
  loginUser
} from '../types/auth'
import type {
  GeneratedImageResponse,
  GeneratedImagesResponse,
  ImageUsage,
} from '../types/images'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '')
export const TOKEN_STORAGE_KEY = 'orbit_access_token'

export function getAccessToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY)
}

export function setAccessToken(token: string) {
  localStorage.setItem(TOKEN_STORAGE_KEY, token)
}

export function clearAccessToken() {
  localStorage.removeItem(TOKEN_STORAGE_KEY)
}

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

interface RequestOptions extends RequestInit {
  body?: BodyInit | null
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const token = getAccessToken()
  const isMultipart = typeof FormData !== 'undefined' && options.body instanceof FormData
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body && !isMultipart ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`

    try {
      const payload = (await response.json()) as { detail?: string | { msg?: string }[] }
      if (typeof payload.detail === 'string') {
        message = payload.detail
      } else if (Array.isArray(payload.detail) && payload.detail[0]?.msg) {
        message = payload.detail[0].msg
      }
    } catch {
      // Keep the status-based fallback when the server does not return JSON.
    }

    if (response.status === 401) {
      clearAccessToken()
      window.dispatchEvent(new Event('orbit-auth-expired'))
    }

    throw new ApiError(message, response.status)
  }

  return response.json() as Promise<T>
}

export const chatApi = {
  listConversations: () => request<ConversationsResponse>('/api/v1/conversations/'),

  createConversation: (title = 'New Chat') =>
    request<{ conversation: Conversation }>('/api/v1/conversations/', {
      method: 'POST',
      body: JSON.stringify({ title }),
    }),

  getConversation: (conversationId: string) =>
    request<ConversationDetailResponse>(`/api/v1/conversations/${conversationId}`),

  renameConversation: (conversationId: string, title: string) =>
    request<{ conversation_id: string; title: string }>(`/api/v1/conversations/${conversationId}`, {
      method: 'PATCH',
      body: JSON.stringify({ title }),
    }),

  deleteConversation: (conversationId: string) =>
    request<{ message: string }>(`/api/v1/conversations/${conversationId}`, {
      method: 'DELETE',
    }),

  sendMessage: (conversationId: string, message: string) =>
    request<ChatResponse>(`/api/v1/conversations/${conversationId}/chat`, {
      method: 'POST',
      body: JSON.stringify({ message }),
    }),

  addMessage: (conversationId: string, role: 'user' | 'assistant', content: string) =>
    request<{ message: string }>(`/api/v1/conversations/${conversationId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ role, content }),
    }),
}

export const authApi = {
  register: (input: RegisterInput) =>
    request<RegisterResponse>('/api/v1/auth/register', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  verifyOtp: (email: string, otp: string) =>
    request<VerifyOtpResponse>('/api/v1/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp }),
    }),

  resendOtp: (email: string) =>
    request<{ message: string }>('/api/v1/auth/resend-otp', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  login: (input:loginInput) => 
    request<loginUser>('/api/v1/auth/login',{
      method: 'POST',
      body: JSON.stringify(input)
    }),
}

export const imageApi = {
  generate: (prompt: string) =>
    request<GeneratedImageResponse>('/api/v1/images/generate', {
      method: 'POST',
      body: JSON.stringify({ prompt }),
    }),

  list: () => request<GeneratedImagesResponse>('/api/v1/images/'),

  usage: () => request<ImageUsage>('/api/v1/images/usage'),
}

export function getApiErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message
  }

  return 'Something went wrong. Please try again.'
}
