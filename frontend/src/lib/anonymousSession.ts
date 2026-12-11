// Anonymous chats belong to a per-tab session ID. sessionStorage (never localStorage) means
// the ID — and access to those temporary chats — disappears when the browser tab session ends.
const ANONYMOUS_SESSION_KEY = 'anonymous_session_id'

/** Returns the current anonymous session ID without creating one. */
export function getAnonymousSessionId(): string | null {
  try {
    return sessionStorage.getItem(ANONYMOUS_SESSION_KEY)
  } catch {
    return null
  }
}

/** Returns the anonymous session ID, generating and storing one if none exists yet. */
export function getOrCreateAnonymousSessionId(): string {
  const existing = getAnonymousSessionId()
  if (existing) return existing
  const sessionId = crypto.randomUUID()
  sessionStorage.setItem(ANONYMOUS_SESSION_KEY, sessionId)
  return sessionId
}

/** Toast text confirming how many guest chats were moved into the account on sign-in. */
export function claimedChatsNotice(count: number): string | undefined {
  if (count <= 0) return undefined
  return count === 1 ? 'Your guest chat was saved to your account.' : `${count} guest chats were saved to your account.`
}
