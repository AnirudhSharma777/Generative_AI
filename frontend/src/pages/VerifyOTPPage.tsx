import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AuthLayout } from '../components/auth/AuthLayout'
import { LoadingSpinner } from '../components/common/LoadingSpinner'
import { useAuth } from '../context/AuthContext'
import { getApiErrorMessage } from '../lib/api'

export function VerifyOTPPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { pendingEmail, verifyOtp, resendOtp } = useAuth()
  const email = searchParams.get('email') || pendingEmail || ''
  const [digits, setDigits] = useState(['', '', '', '', '', ''])
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [isVerifying, setIsVerifying] = useState(false)
  const [isResending, setIsResending] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(0)
  const inputRefs = useRef<Array<HTMLInputElement | null>>([])

  useEffect(() => {
    if (!secondsLeft) return
    const timer = window.setInterval(() => setSecondsLeft((seconds) => Math.max(seconds - 1, 0)), 1000)
    return () => window.clearInterval(timer)
  }, [secondsLeft])

  const setOtpValue = (value: string, index: number) => {
    const cleanValue = value.replace(/\D/g, '').slice(-1)
    setDigits((current) => current.map((digit, itemIndex) => itemIndex === index ? cleanValue : digit))
    if (cleanValue && index < 5) inputRefs.current[index + 1]?.focus()
  }

  const handlePaste = (event: React.ClipboardEvent) => {
    event.preventDefault()
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6).split('')
    if (!pasted.length) return
    setDigits((current) => current.map((digit, index) => pasted[index] || digit))
    inputRefs.current[Math.min(pasted.length, 6) - 1]?.focus()
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    const otp = digits.join('')
    if (!email) return setError('Registration email is missing. Please start registration again.')
    if (otp.length !== 6) return setError('Enter the six-digit code from your email.')
    setError(null)
    setIsVerifying(true)
    try {
      await verifyOtp(email, otp)
      navigate('/')
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setIsVerifying(false)
    }
  }

  const resend = async () => {
    if (!email || secondsLeft > 0) return
    setError(null)
    setMessage(null)
    setIsResending(true)
    try {
      setMessage(await resendOtp(email))
      setSecondsLeft(60)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
      setSecondsLeft(60)
    } finally {
      setIsResending(false)
    }
  }

  return (
    <AuthLayout eyebrow="Verify your email" title="One last small step." description={email ? `Enter the six-digit code we sent to ${email}.` : 'Enter the six-digit code from your verification email.'}>
      <form onSubmit={submit} className="space-y-6">
        <div className="flex gap-2 sm:gap-3">
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(element) => { inputRefs.current[index] = element }}
              value={digit}
              onChange={(event) => setOtpValue(event.target.value, index)}
              onPaste={handlePaste}
              onKeyDown={(event) => {
                if (event.key === 'Backspace' && !digit && index > 0) inputRefs.current[index - 1]?.focus()
              }}
              inputMode="numeric"
              maxLength={1}
              aria-label={`OTP digit ${index + 1}`}
              className="h-14 min-w-0 flex-1 rounded-xl border border-ink/10 bg-paper/70 text-center text-xl font-semibold text-ink outline-none transition focus:border-coral/45 focus:ring-4 focus:ring-coral/10 dark:border-paper/10 dark:bg-night-panel/70 dark:text-paper"
            />
          ))}
        </div>
        {error && <p role="alert" className="rounded-xl bg-coral/10 px-3.5 py-3 text-xs leading-5 text-coral">{error}</p>}
        {message && <p className="rounded-xl bg-mint/20 px-3.5 py-3 text-xs leading-5 text-ink/70 dark:text-paper/70">{message}</p>}
        <button type="submit" disabled={isVerifying} className="flex h-12 w-full items-center justify-center rounded-xl bg-ink text-sm font-semibold text-paper transition hover:bg-ink/90 disabled:cursor-wait disabled:opacity-60 dark:bg-mint dark:text-ink dark:hover:bg-mint/90">
          {isVerifying ? <LoadingSpinner label="Verifying email" /> : 'Verify email'}
        </button>
        <div className="flex items-center justify-between text-xs">
          <Link to="/register" className="font-semibold text-ink/45 hover:text-ink dark:text-paper/45 dark:hover:text-paper">Use a different email</Link>
          <button type="button" onClick={() => void resend()} disabled={isResending || secondsLeft > 0} className="font-semibold text-coral disabled:cursor-not-allowed disabled:opacity-45">
            {isResending ? 'Sending...' : secondsLeft > 0 ? `Resend in ${secondsLeft}s` : 'Resend code'}
          </button>
        </div>
      </form>
    </AuthLayout>
  )
}
