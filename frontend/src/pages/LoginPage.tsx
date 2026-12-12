import { useCallback, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { AuthError, AuthInput, AuthLayout } from '../components/auth/AuthLayout'
import { LoadingSpinner } from '../components/common/LoadingSpinner'
import { Toast } from '../components/common/Toast'
import { useAuth } from '../context/AuthContext'
import { ApiError, getApiErrorMessage } from '../lib/api'
import { claimedChatsNotice } from '../lib/anonymousSession'

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { loginUser } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  // A page that redirected here can pass a notice (e.g. "To create images you need to log in.").
  const [notice, setNotice] = useState<string | null>(() => (location.state as { notice?: string } | null)?.notice ?? null)
  const closeNotice = useCallback(() => setNotice(null), [])

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError(null)
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('Please enter a valid email address.')
    if (!password) return setError('Please enter your password.')

    setIsSubmitting(true)
    try {
      const { claimedCount } = await loginUser({ email: email.trim(), password })
      const from = (location.state as { from?: string } | null)?.from
      const claimedNotice = claimedChatsNotice(claimedCount)
      navigate(from ?? '/', { replace: true, state: claimedNotice ? { notice: claimedNotice } : undefined })
    } catch (requestError) {
      // Unverified accounts are sent to OTP verification, where a new code can be requested.
      if (requestError instanceof ApiError && requestError.status === 403 && /verify/i.test(requestError.message)) {
        navigate(`/verify-otp?email=${encodeURIComponent(email.trim())}`)
        return
      }
      setError(getApiErrorMessage(requestError))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout eyebrow="Welcome back" title="Pick up where you left off." description="Log in to continue your conversations and open your private image studio.">
      {notice && <Toast message={notice} onClose={closeNotice} />}
      <form onSubmit={submit} className="space-y-5">
        <AuthInput label="Email address" type="email" value={email} onChange={setEmail} placeholder="you@example.com" autoComplete="email" />
        <AuthInput label="Password" type="password" value={password} onChange={setPassword} placeholder="Your password" autoComplete="current-password" />
        {error && <AuthError message={error} />}
        <button type="submit" disabled={isSubmitting} className="btn btn-primary btn-lg w-full">
          {isSubmitting ? <LoadingSpinner label="Logging in" /> : <>Log in <ArrowRight className="h-4 w-4" /></>}
        </button>
        <p className="pt-1 text-center text-[13px] text-ink/60 dark:text-muted">Need an account? <Link to="/register" className="font-semibold text-coral-dark underline-offset-4 hover:underline dark:text-coral">Create one</Link></p>
      </form>
    </AuthLayout>
  )
}
