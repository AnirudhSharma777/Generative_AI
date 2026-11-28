import { Clock3, MessageSquareText } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ConversationMenu, RenameField } from './ConversationMenu'
import type { Conversation } from '../types/chat'

interface ConversationListProps {
  conversations: Conversation[]
  activeConversationId?: string
  search: string
  isLoading: boolean
  collapsed: boolean
  onSelect: (conversationId: string) => void
  onRename: (conversationId: string, title: string) => Promise<void>
  onDelete: (conversationId: string) => Promise<void>
}

function getGroupLabel(dateValue: string) {
  const date = new Date(dateValue)
  const now = new Date()
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const timestamp = date.getTime()

  if (timestamp >= startOfToday) return 'Today'
  if (timestamp >= startOfToday - 86_400_000) return 'Yesterday'
  if (timestamp >= startOfToday - 7 * 86_400_000) return 'Previous 7 days'
  return 'Older'
}

export function ConversationList({
  conversations,
  activeConversationId,
  search,
  isLoading,
  collapsed,
  onSelect,
  onRename,
  onDelete,
}: ConversationListProps) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draftTitle, setDraftTitle] = useState('')
  const filteredConversations = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return conversations
    return conversations.filter((conversation) => conversation.title.toLowerCase().includes(query))
  }, [conversations, search])

  const groupedConversations = useMemo(() => {
    const groups = new Map<string, Conversation[]>()
    filteredConversations.forEach((conversation) => {
      const group = getGroupLabel(conversation.updated_at)
      groups.set(group, [...(groups.get(group) ?? []), conversation])
    })
    return [...groups.entries()]
  }, [filteredConversations])

  const startRename = (conversation: Conversation) => {
    setEditingId(conversation._id)
    setDraftTitle(conversation.title)
  }

  const submitRename = async () => {
    if (!editingId || !draftTitle.trim()) return
    await onRename(editingId, draftTitle)
    setEditingId(null)
  }

  if (collapsed) return null

  if (isLoading) {
    return (
      <div className="space-y-2 px-1 pt-3" aria-label="Loading conversations">
        {[1, 2, 3, 4].map((item) => <div key={item} className="h-9 animate-pulse rounded-xl bg-ink/5 dark:bg-paper/5" />)}
      </div>
    )
  }

  if (groupedConversations.length === 0) {
    return (
      <div className="flex flex-col items-center px-4 pt-16 text-center">
        <div className="grid h-10 w-10 place-items-center rounded-2xl bg-ink/5 text-ink/35 dark:bg-paper/6 dark:text-paper/35">
          {search ? <Clock3 className="h-4 w-4" /> : <MessageSquareText className="h-4 w-4" />}
        </div>
        <p className="mt-3 text-xs font-medium text-ink/55 dark:text-paper/55">{search ? 'No matches found' : 'No conversations yet'}</p>
        <p className="mt-1 max-w-[180px] text-[11px] leading-5 text-ink/35 dark:text-paper/35">
          {search ? 'Try a different search term.' : 'Start a new chat and it will appear here.'}
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-5 overflow-y-auto px-1 pb-3 pt-3">
      {groupedConversations.map(([label, items]) => (
        <section key={label}>
          <p className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/35 dark:text-paper/35">{label}</p>
          <div className="space-y-0.5">
            {items.map((conversation) => {
              const isActive = conversation._id === activeConversationId
              const isEditing = conversation._id === editingId
              const isLastConversation = conversation._id === filteredConversations[filteredConversations.length - 1]?._id

              return (
                <div
                  key={conversation._id}
                  className={`group relative flex min-h-10 items-center gap-1 rounded-xl px-1.5 transition ${isActive ? 'bg-ink/8 dark:bg-paper/10' : 'hover:bg-ink/5 dark:hover:bg-paper/6'}`}
                >
                  {isEditing ? (
                    <div className="w-full px-1.5 py-1">
                      <RenameField
                        value={draftTitle}
                        onChange={setDraftTitle}
                        onSubmit={() => void submitRename()}
                        onCancel={() => setEditingId(null)}
                      />
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => onSelect(conversation._id)}
                        className="min-w-0 flex-1 px-1.5 py-2 text-left"
                        title={conversation.title}
                      >
                        <span className={`block truncate text-[13px] ${isActive ? 'font-semibold text-ink dark:text-paper' : 'font-medium text-ink/65 dark:text-paper/65'}`}>
                          {conversation.title}
                        </span>
                      </button>
                      <div className="opacity-0 transition group-hover:opacity-100 focus-within:opacity-100">
                        <ConversationMenu
                          onRename={() => startRename(conversation)}
                          onDelete={() => void onDelete(conversation._id)}
                          openUpwards={isLastConversation}
                        />
                      </div>
                    </>
                  )}
                </div>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}
