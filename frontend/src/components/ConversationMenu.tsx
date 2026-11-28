import { Check, MoreHorizontal, Pencil, Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

interface ConversationMenuProps {
  onRename: () => void
  onDelete: () => void
  openUpwards?: boolean
}

export function ConversationMenu({ onRename, onDelete, openUpwards = false }: ConversationMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen) return

    const handlePointerDown = (event: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [isOpen])

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        aria-label="Conversation options"
        aria-expanded={isOpen}
        onClick={(event) => {
          event.stopPropagation()
          setIsOpen((open) => !open)
        }}
        className="grid h-7 w-7 place-items-center rounded-lg text-ink/35 transition hover:bg-ink/8 hover:text-ink dark:text-paper/35 dark:hover:bg-paper/10 dark:hover:text-paper"
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>
      {isOpen && (
        <div className={`absolute right-0 z-30 w-36 overflow-hidden rounded-xl border border-ink/8 bg-paper p-1.5 shadow-float dark:border-paper/10 dark:bg-night-panel dark:shadow-float-dark ${openUpwards ? 'bottom-8' : 'top-8'}`}>
          <button
            type="button"
            onClick={() => {
              setIsOpen(false)
              onRename()
            }}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-ink/75 hover:bg-ink/6 dark:text-paper/75 dark:hover:bg-paper/8"
          >
            <Pencil className="h-3.5 w-3.5" />
            Rename
          </button>
          <button
            type="button"
            onClick={() => {
              setIsOpen(false)
              onDelete()
            }}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-coral hover:bg-coral/10"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </button>
        </div>
      )}
    </div>
  )
}

interface RenameFieldProps {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  onCancel: () => void
}

export function RenameField({ value, onChange, onSubmit, onCancel }: RenameFieldProps) {
  return (
    <div className="flex items-center gap-1.5">
      <input
        autoFocus
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') onSubmit()
          if (event.key === 'Escape') onCancel()
        }}
        className="min-w-0 flex-1 rounded-md border border-coral/50 bg-paper px-2 py-1 text-xs text-ink outline-none ring-coral/15 focus:ring-2 dark:bg-night dark:text-paper"
        aria-label="New conversation title"
      />
      <button type="button" aria-label="Save title" onClick={onSubmit} className="text-mint-dark hover:text-mint">
        <Check className="h-3.5 w-3.5" />
      </button>
      <button type="button" aria-label="Cancel rename" onClick={onCancel} className="text-ink/35 hover:text-ink dark:text-paper/35 dark:hover:text-paper">
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}
