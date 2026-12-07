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
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        aria-label="Conversation options"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={(event) => {
          event.stopPropagation()
          setIsOpen((open) => !open)
        }}
        className={`grid h-7 w-7 place-items-center rounded-md text-ink/45 transition hover:bg-ink/8 hover:text-ink dark:text-paper/45 dark:hover:bg-paper/10 dark:hover:text-paper ${isOpen ? 'bg-ink/8 text-ink dark:bg-paper/10 dark:text-paper' : ''}`}
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>
      {isOpen && (
        <div role="menu" className={`popover absolute right-0 z-30 w-40 ${openUpwards ? 'bottom-9 origin-bottom-right' : 'top-9 origin-top-right'}`}>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setIsOpen(false)
              onRename()
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium text-ink/75 transition hover:bg-ink/6 hover:text-ink dark:text-paper/75 dark:hover:bg-paper/8 dark:hover:text-paper"
          >
            <Pencil className="h-3.5 w-3.5" />
            Rename
          </button>
          <div className="mx-1 my-1 h-px bg-ink/8 dark:bg-paper/10" />
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setIsOpen(false)
              onDelete()
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium text-coral-dark transition hover:bg-coral/10 dark:text-coral"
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
    <div className="flex items-center gap-1">
      <input
        autoFocus
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onFocus={(event) => event.currentTarget.select()}
        onKeyDown={(event) => {
          if (event.key === 'Enter') onSubmit()
          if (event.key === 'Escape') onCancel()
        }}
        className="field h-8 min-w-0 flex-1 rounded-lg px-2 text-[13px]"
        aria-label="New conversation title"
      />
      <button type="button" aria-label="Save title" title="Save (Enter)" onClick={onSubmit} disabled={!value.trim()} className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-mint-dark transition hover:bg-mint/25 disabled:opacity-40 dark:text-mint dark:hover:bg-mint/10">
        <Check className="h-4 w-4" />
      </button>
      <button type="button" aria-label="Cancel rename" title="Cancel (Esc)" onClick={onCancel} className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-ink/45 transition hover:bg-ink/6 hover:text-ink dark:text-paper/45 dark:hover:bg-paper/8 dark:hover:text-paper">
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}
