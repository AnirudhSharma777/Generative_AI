import { useOutletContext } from 'react-router-dom'
import { ChatWindow } from '../components/ChatWindow'
import type { WorkspaceContext } from './WorkspaceLayout'

export function ChatPage() {
  const chat = useOutletContext<WorkspaceContext>()

  return (
    <ChatWindow
      conversation={chat.activeConversation}
      messages={chat.messages}
      isLoadingMessages={chat.isLoadingMessages}
      isSending={chat.isSending}
      error={chat.error}
      onSend={(message) => void chat.sendMessage(message)}
      onClearError={chat.clearError}
      onOpenSidebar={() => chat.setSidebarOpen(true)}
    />
  )
}
