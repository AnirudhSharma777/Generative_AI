import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AuthInput, AuthLayout } from '../components/auth/AuthLayout'

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [notice, setNotice] = useState(false)

  return (
    <AuthLayout eyebrow="Welcome back" title="Pick up where you left off." description="The login screen is ready for the backend login contract. Registration and OTP verification are fully connected today.">
      <form onSubmit={(event) => { event.preventDefault(); setNotice(true) }} className="space-y-4">
        <AuthInput label="Email address" type="email" value={email} onChange={setEmail} placeholder="you@example.com" autoComplete="email" />
        <AuthInput label="Password" type="password" value={password} onChange={setPassword} placeholder="Your password" autoComplete="current-password" />
        {notice && <p role="alert" className="rounded-xl bg-coral/10 px-3.5 py-3 text-xs leading-5 text-coral">Login cannot be submitted yet because the FastAPI backend does not expose a login endpoint.</p>}
        <button type="submit" className="h-12 w-full rounded-xl bg-ink text-sm font-semibold text-paper transition hover:bg-ink/90 dark:bg-mint dark:text-ink dark:hover:bg-mint/90">Login</button>
        <p className="pt-2 text-center text-xs text-ink/45 dark:text-paper/45">Need an account? <Link to="/register" className="font-semibold text-coral hover:underline">Create one</Link></p>
      </form>
    </AuthLayout>
  )
}
