import type {
  ChatResponse,
  ClaimAnonymousResponse,
  ConversationDetailResponse,
  ConversationsResponse,
  CreateConversationRequest,
  CreateConversationResponse,
  DeleteConversationResponse,
  RenameConversationResponse,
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
import { getAnonymousSessionId, getOrCreateAnonymousSessionId } from './anonymousSession'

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
  /**
   * Attach the anonymous session (X-Session-ID) when no user is logged in, creating the
   * session if needed. Logged-in requests are identified by the JWT alone.
   */
  anonymousSession?: boolean
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { anonymousSession = false, ...fetchOptions } = options
  const token = getAccessToken()
  const isMultipart = typeof FormData !== 'undefined' && fetchOptions.body instanceof FormData
  const sessionHeader: Record<string, string> =
    anonymousSession && !token ? { 'X-Session-ID': getOrCreateAnonymousSessionId() } : {}

  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...fetchOptions,
      headers: {
        ...(fetchOptions.body && !isMultipart ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...sessionHeader,
        ...fetchOptions.headers,
      },
    })
  } catch {
    throw new ApiError('Unable to reach the server. Check your connection and try again.', 0)
  }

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

    // Only an expired or invalid JWT means the login is over; anonymous 401s must not log anyone out.
    if (response.status === 401 && token) {
      clearAccessToken()
      window.dispatchEvent(new Event('orbit-auth-expired'))
    }

    throw new ApiError(message, response.status)
  }

  return response.json() as Promise<T>
}

const CONVERSATIONS_PATH = '/api/v1/conversations'

export const chatApi = {
  listConversations: () =>
    request<ConversationsResponse>(`${CONVERSATIONS_PATH}/`, { anonymousSession: true }),

  createConversation: (title = 'New Chat') => {
    // The backend reads an anonymous user's session from the request body when creating.
    const body: CreateConversationRequest = getAccessToken() ? { title } : { title, session_id: getOrCreateAnonymousSessionId() }
    return request<CreateConversationResponse>(`${CONVERSATIONS_PATH}/`, {
      method: 'POST',
      body: JSON.stringify(body),
      anonymousSession: true,
    })
  },

  getConversation: (conversationId: string) =>
    request<ConversationDetailResponse>(`${CONVERSATIONS_PATH}/${conversationId}`, { anonymousSession: true }),

  renameConversation: (conversationId: string, title: string) =>
    request<RenameConversationResponse>(`${CONVERSATIONS_PATH}/${conversationId}`, {
      method: 'PATCH',
      body: JSON.stringify({ title }),
      anonymousSession: true,
    }),

  deleteConversation: (conversationId: string) =>
    request<DeleteConversationResponse>(`${CONVERSATIONS_PATH}/${conversationId}`, {
      method: 'DELETE',
      anonymousSession: true,
    }),

  sendMessage: (conversationId: string, message: string) =>
    request<ChatResponse>(`${CONVERSATIONS_PATH}/${conversationId}/chat`, {
      method: 'POST',
      body: JSON.stringify({ message }),
      anonymousSession: true,
    }),

  addMessage: (conversationId: string, role: 'user' | 'assistant', content: string) =>
    request<{ message: string }>(`${CONVERSATIONS_PATH}/${conversationId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ role, content }),
      anonymousSession: true,
    }),

  /**
   * Moves this tab's anonymous conversations into the logged-in account.
   * Needs both the JWT and the anonymous session ID; returns null when there is no session to claim.
   */
  claimAnonymousConversations: () => {
    const sessionId = getAnonymousSessionId()
    if (!sessionId || !getAccessToken()) return Promise.resolve(null)
    return request<ClaimAnonymousResponse>(`${CONVERSATIONS_PATH}/claim-anonymous`, {
      method: 'POST',
      headers: { 'X-Session-ID': sessionId },
    })
  },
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
