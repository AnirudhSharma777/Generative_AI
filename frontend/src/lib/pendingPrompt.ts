// Holds a chat prompt the user typed before being sent to log in, so the chat input can restore it.
// sessionStorage keeps it for this tab only, including across a login -> register -> verify detour.
const PENDING_PROMPT_KEY = 'orbit_pending_prompt'

export function savePendingPrompt(prompt: string) {
  sessionStorage.setItem(PENDING_PROMPT_KEY, prompt)
}

export function readPendingPrompt(): string {
  return sessionStorage.getItem(PENDING_PROMPT_KEY) ?? ''
}

export function clearPendingPrompt() {
  sessionStorage.removeItem(PENDING_PROMPT_KEY)
}
