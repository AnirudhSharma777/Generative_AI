function getInitials(name?: string, email?: string) {
  const source = name?.trim() || email?.split('@')[0] || ''
  const parts = source.split(/[\s._-]+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function UserAvatar({ name, email, title, size = 'md' }: { name?: string; email?: string; title?: string; size?: 'sm' | 'md' }) {
  return (
    <span
      title={title}
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-full bg-mint font-bold text-ink ${size === 'sm' ? 'h-8 w-8 text-[11px]' : 'h-9 w-9 text-xs'}`}
    >
      {getInitials(name, email)}
    </span>
  )
}
