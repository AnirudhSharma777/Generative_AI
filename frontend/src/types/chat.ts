export interface Conversation {
  _id: string
  title: string
  user_id?: string | null
  session_id?: string | null
  conversation_type?: string
  /** True for anonymous conversations, which the backend expires after 24 hours. */
  is_temporary?: boolean
  expires_at?: string | null
  created_at: string
  updated_at: string
}

export type MessageRole = 'user' | 'assistant' | 'model'

export interface ChatMessage {
  _id: string
  conversation_id: string
  role: MessageRole
  content: string
  created_at: string
}

export interface ConversationsResponse {
  total: number
  conversations: Conversation[]
}

export interface ConversationDetailResponse {
  conversation: Conversation
  messages: ChatMessage[]
}

export interface ChatResponse {
  success: boolean
  data: {
    conversation_id: string
    user_message: string
    assistant_response: string
  }
}

export interface CreateConversationRequest {
  title?: string
  /** Only read by the backend for anonymous users. */
  session_id?: string
}

export interface CreateConversationResponse {
  message: string
  conversation: Conversation
  session_id: string | null
}

export interface RenameConversationResponse {
  message: string
  conversation_id: string
  title: string
}

export interface DeleteConversationResponse {
  message: string
}

export interface ClaimAnonymousResponse {
  message: string
  claimed_count: number
}
