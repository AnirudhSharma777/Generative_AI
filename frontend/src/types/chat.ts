export interface Conversation {
  _id: string
  title: string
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
