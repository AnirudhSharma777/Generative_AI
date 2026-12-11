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
  /** Extra line under the empty state, e.g. explaining that guest chats are temporary. */
  emptyHint?: string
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
  emptyHint,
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
      <div className="space-y-1.5 px-1 pt-2" aria-label="Loading conversations" aria-busy="true">
        {[88, 72, 80, 64, 76].map((width, index) => (
          <div key={index} className="flex h-9 items-center px-2">
            <div className="skeleton h-3" style={{ width: `${width}%` }} />
          </div>
        ))}
      </div>
    )
  }

  if (groupedConversations.length === 0) {
    return (
      <div className="flex animate-fade-in flex-col items-center px-4 pt-10 text-center">
        <div className="grid h-11 w-11 place-items-center rounded-2xl border border-ink/8 bg-card text-ink/40 shadow-soft dark:border-line dark:bg-night-card dark:text-paper/40">
          {search ? <Clock3 className="h-[18px] w-[18px]" /> : <MessageSquareText className="h-[18px] w-[18px]" />}
        </div>
        <p className="mt-3 text-[13px] font-semibold text-ink/70 dark:text-paper/70">{search ? 'No matches found' : 'No conversations yet'}</p>
        <p className="mt-1 max-w-[200px] text-xs leading-5 text-ink/50 dark:text-muted">
          {search ? `Nothing matches “${search.trim()}”. Try another word.` : 'Start a new chat and it will appear here.'}
        </p>
        {!search && emptyHint && <p className="mt-3 max-w-[210px] rounded-lg bg-mint/[0.06] px-2.5 py-1.5 text-[11px] leading-4 text-mint/80">{emptyHint}</p>}
      </div>
    )
  }

  return (
    <div className="h-full space-y-4 overflow-y-auto overscroll-contain px-0.5 pb-3 pt-1">
      {groupedConversations.map(([label, items]) => (
        <section key={label} aria-label={label}>
          <p className="mb-1 px-3 pt-1 text-[11px] font-medium text-ink/45 dark:text-paper/40">{label}</p>
          <div className="space-y-0.5">
            {items.map((conversation) => {
              const isActive = conversation._id === activeConversationId
              const isEditing = conversation._id === editingId

              return (
                <div
                  key={conversation._id}
                  className={`group relative flex min-h-9 items-center gap-1 rounded-lg pl-1 pr-1 transition duration-150 ${isActive ? 'bg-mint/10 ring-1 ring-inset ring-mint/20' : 'hover:bg-paper/[0.04]'}`}
                >
                  {isEditing ? (
                    <div className="w-full px-1 py-1">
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
                        className="min-w-0 flex-1 rounded-md px-2 py-2 text-left"
                        title={conversation.title}
                        aria-current={isActive ? 'page' : undefined}
                      >
                        <span className={`block truncate text-[13px] ${isActive ? 'font-semibold text-paper' : 'font-medium text-paper/70 group-hover:text-paper'}`}>
                          {conversation.title}
                        </span>
                      </button>
                      <div className={`transition duration-150 focus-within:opacity-100 lg:opacity-0 lg:group-hover:opacity-100 ${isActive ? 'lg:opacity-100' : ''}`}>
                        <ConversationMenu
                          onRename={() => startRename(conversation)}
                          onDelete={() => void onDelete(conversation._id)}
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
