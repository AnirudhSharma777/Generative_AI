import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthInput, AuthLayout } from '../components/auth/AuthLayout'
import { LoadingSpinner } from '../components/common/LoadingSpinner'
import { useAuth } from '../context/AuthContext'
import { getApiErrorMessage } from '../lib/api'

export function RegisterPage() {
  const navigate = useNavigate()
  const { register } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError(null)
    if (name.trim().length < 2) return setError('Please enter your full name.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError('Please enter a valid email address.')
    if (password.length < 8) return setError('Password must be at least 8 characters.')
    if (password !== confirmPassword) return setError('Passwords do not match.')

    setIsSubmitting(true)
    try {
      await register({ name: name.trim(), email: email.trim(), password })
      navigate(`/verify-otp?email=${encodeURIComponent(email.trim())}`)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout eyebrow="Create your workspace" title="Start with a clean slate." description="Create your account and verify your email to unlock your private image studio.">
      <form onSubmit={submit} className="space-y-4">
        <AuthInput label="Full name" value={name} onChange={setName} placeholder="Your name" autoComplete="name" />
        <AuthInput label="Email address" type="email" value={email} onChange={setEmail} placeholder="you@example.com" autoComplete="email" />
        <div className="grid gap-4 sm:grid-cols-2">
          <AuthInput label="Password" type="password" value={password} onChange={setPassword} placeholder="8+ characters" autoComplete="new-password" />
          <AuthInput label="Confirm password" type="password" value={confirmPassword} onChange={setConfirmPassword} placeholder="Repeat password" autoComplete="new-password" />
        </div>
        {error && <p role="alert" className="rounded-xl bg-coral/10 px-3.5 py-3 text-xs leading-5 text-coral">{error}</p>}
        <button type="submit" disabled={isSubmitting} className="flex h-12 w-full items-center justify-center rounded-xl bg-ink text-sm font-semibold text-paper transition hover:bg-ink/90 disabled:cursor-wait disabled:opacity-60 dark:bg-mint dark:text-ink dark:hover:bg-mint/90">
          {isSubmitting ? <LoadingSpinner label="Creating account" /> : 'Create account'}
        </button>
        <p className="pt-2 text-center text-xs text-ink/45 dark:text-paper/45">Already have an account? <Link to="/login" className="font-semibold text-coral hover:underline">Open login</Link></p>
      </form>
    </AuthLayout>
  )
}
