import { Check, MoreHorizontal, Pencil, Trash2, X } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { createPortal } from 'react-dom'

interface ConversationMenuProps {
  onRename: () => void
  onDelete: () => void
}

const GAP = 6
const VIEWPORT_MARGIN = 8

/**
 * Options menu for a conversation. The popover is portalled to <body> with fixed positioning so the
 * sidebar's scrolling list can't clip it, and it opens up or down depending on the space available.
 */
export function ConversationMenu({ onRename, onDelete }: ConversationMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [placement, setPlacement] = useState<{ style: CSSProperties; upwards: boolean } | null>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)

  const close = () => {
    setIsOpen(false)
    setPlacement(null)
  }

  // Measure the rendered popover, then place it below the button, or above when there isn't room.
  useLayoutEffect(() => {
    if (!isOpen || !buttonRef.current || !popoverRef.current) return
    const button = buttonRef.current.getBoundingClientRect()
    const height = popoverRef.current.offsetHeight
    const spaceBelow = window.innerHeight - button.bottom - VIEWPORT_MARGIN
    const spaceAbove = button.top - VIEWPORT_MARGIN
    const upwards = spaceBelow < height + GAP && spaceAbove > spaceBelow
    const right = Math.max(window.innerWidth - button.right, VIEWPORT_MARGIN)
    setPlacement({
      upwards,
      style: upwards ? { right, bottom: window.innerHeight - button.top + GAP } : { right, top: button.bottom + GAP },
    })
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      if (!buttonRef.current?.contains(target) && !popoverRef.current?.contains(target)) close()
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close()
        buttonRef.current?.focus()
      }
    }
    // A fixed popover would drift away from its row, so close it when anything scrolls or resizes.
    const handleScroll = (event: Event) => {
      if (!popoverRef.current?.contains(event.target as Node)) close()
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    window.addEventListener('scroll', handleScroll, true)
    window.addEventListener('resize', close)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('scroll', handleScroll, true)
      window.removeEventListener('resize', close)
    }
  }, [isOpen])

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-label="Conversation options"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={(event) => {
          event.stopPropagation()
          if (isOpen) close()
          else setIsOpen(true)
        }}
        className={`grid h-7 w-7 place-items-center rounded-md text-ink/45 transition hover:bg-ink/8 hover:text-ink dark:text-muted dark:hover:bg-paper/10 dark:hover:text-paper ${isOpen ? 'bg-ink/8 text-ink dark:bg-paper/10 dark:text-paper' : ''}`}
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>
      {isOpen && createPortal(
        <div
          ref={popoverRef}
          role="menu"
          style={placement?.style ?? { top: 0, left: 0 }}
          className={`popover fixed z-50 w-40 ${placement ? '' : 'invisible'} ${placement?.upwards ? 'origin-bottom-right' : 'origin-top-right'}`}
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              close()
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
              close()
              onDelete()
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium text-danger transition hover:bg-danger/10 dark:text-danger"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </button>
        </div>,
        document.body,
      )}
    </>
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
      <button type="button" aria-label="Cancel rename" title="Cancel (Esc)" onClick={onCancel} className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-ink/45 transition hover:bg-ink/6 hover:text-ink dark:text-muted dark:hover:bg-paper/8 dark:hover:text-paper">
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}
