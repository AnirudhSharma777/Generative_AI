import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { authApi, chatApi, clearAccessToken, getAccessToken, setAccessToken } from '../lib/api'
import type { AuthUser, loginInput, loginUser as LoginResponse, RegisterInput, VerifyOtpResponse } from '../types/auth'

const USER_STORAGE_KEY = 'orbit_user'
const TOKEN_EXPIRY_KEY = 'orbit_token_expires_at'
const PENDING_EMAIL_KEY = 'orbit_pending_email'

interface AuthContextValue {
  token: string | null
  user: AuthUser | null
  isAuthenticated: boolean
  pendingEmail: string | null
  register: (input: RegisterInput) => Promise<void>
  verifyOtp: (email: string, otp: string) => Promise<VerifyOtpResponse & ClaimResult>
  resendOtp: (email: string) => Promise<string>
  loginUser: (input: loginInput) => Promise<LoginResponse & ClaimResult>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

/** How many guest conversations from this tab were moved into the account on sign-in. */
interface ClaimResult {
  claimedCount: number
}

async function claimAnonymousConversations(): Promise<number> {
  try {
    const response = await chatApi.claimAnonymousConversations()
    return response?.claimed_count ?? 0
  } catch {
    // Signing in must still succeed if migration fails; the guest chats simply stay temporary.
    return 0
  }
}

function readStoredUser(): AuthUser | null {
  try {
    const value = localStorage.getItem(USER_STORAGE_KEY)
    return value ? JSON.parse(value) as AuthUser : null
  } catch {
    return null
  }
}

function readStoredToken(): string | null {
  const token = getAccessToken()
  const expiry = Number(localStorage.getItem(TOKEN_EXPIRY_KEY))
  if (token && expiry && expiry <= Date.now()) {
    clearAccessToken()
    localStorage.removeItem(TOKEN_EXPIRY_KEY)
    localStorage.removeItem(USER_STORAGE_KEY)
    return null
  }
  return token
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(readStoredToken)
  const [user, setUser] = useState<AuthUser | null>(readStoredUser)
  const [pendingEmail, setPendingEmail] = useState<string | null>(() => localStorage.getItem(PENDING_EMAIL_KEY))

  const logout = useCallback(() => {
    clearAccessToken()
    localStorage.removeItem(USER_STORAGE_KEY)
    localStorage.removeItem(TOKEN_EXPIRY_KEY)
    setToken(null)
    setUser(null)
  }, [])

  useEffect(() => {
    const handleExpired = () => logout()
    window.addEventListener('orbit-auth-expired', handleExpired)
    return () => window.removeEventListener('orbit-auth-expired', handleExpired)
  }, [logout])

  useEffect(() => {
    const expiry = Number(localStorage.getItem(TOKEN_EXPIRY_KEY))
    if (!token || !expiry) return

    const timeout = window.setTimeout(logout, Math.max(expiry - Date.now(), 0))
    return () => window.clearTimeout(timeout)
  }, [logout, token])

  const register = useCallback(async (input: RegisterInput) => {
    await authApi.register(input)
    const nextUser = { name: input.name, email: input.email.toLowerCase().trim() }
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser))
    localStorage.setItem(PENDING_EMAIL_KEY, nextUser.email)
    setUser(nextUser)
    setPendingEmail(nextUser.email)
  }, [])

  const verifyOtp = useCallback(async (email: string, otp: string) => {
    const response = await authApi.verifyOtp(email, otp)
    setAccessToken(response.access_token)
    localStorage.setItem(TOKEN_EXPIRY_KEY, String(Date.now() + response.expires_in * 1000))
    // Claim before updating React state, so the chat list refetches after the move has finished.
    const claimedCount = await claimAnonymousConversations()
    localStorage.removeItem(PENDING_EMAIL_KEY)
    setPendingEmail(null)
    setToken(response.access_token)
    setUser((current) => {
      const nextUser = { ...(current ?? {}), email } as AuthUser
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser))
      return nextUser
    })
    return { ...response, claimedCount }
  }, [])

  const resendOtp = useCallback(async (email: string) => {
    const response = await authApi.resendOtp(email)
    return response.message
  }, [])

  const loginUser = useCallback(async (input: loginInput) => {
    const email = input.email.toLowerCase().trim()
    const response = await authApi.login({ ...input, email })
    setAccessToken(response.access_token)
    localStorage.setItem(TOKEN_EXPIRY_KEY, String(Date.now() + response.expires_in * 1000))
    // Claim before updating React state, so the chat list refetches after the move has finished.
    const claimedCount = await claimAnonymousConversations()
    localStorage.removeItem(PENDING_EMAIL_KEY)
    setPendingEmail(null)
    setToken(response.access_token)
    setUser((current) => {
      // Keep the stored name only if it belongs to the same account.
      const nextUser: AuthUser = current?.email === email ? { ...current, email } : { email }
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser))
      return nextUser
    })
    return { ...response, claimedCount }
  }, [])

  const value = useMemo<AuthContextValue>(() => ({
    token,
    user,
    isAuthenticated: Boolean(token),
    pendingEmail,
    register,
    verifyOtp,
    resendOtp,
    logout,
    loginUser
  }), [logout, pendingEmail, register, resendOtp, token, user, verifyOtp, loginUser])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
