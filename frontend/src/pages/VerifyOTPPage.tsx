import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, CheckCircle2, MailCheck, RotateCw } from 'lucide-react'
import { AuthError, AuthLayout } from '../components/auth/AuthLayout'
import { LoadingSpinner } from '../components/common/LoadingSpinner'
import { useAuth } from '../context/AuthContext'
import { getApiErrorMessage } from '../lib/api'
import { claimedChatsNotice } from '../lib/anonymousSession'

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
      const { claimedCount } = await verifyOtp(email, otp)
      const claimedNotice = claimedChatsNotice(claimedCount)
      navigate('/', { state: claimedNotice ? { notice: claimedNotice } : undefined })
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
        <div className="flex items-center gap-3 rounded-xl border border-ink/8 bg-card px-3.5 py-3 shadow-soft dark:border-line dark:bg-night-card">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-mint/30 text-mint-dark dark:bg-mint/12 dark:text-mint"><MailCheck className="h-[18px] w-[18px]" /></span>
          <p className="text-[13px] leading-5 text-ink/65 dark:text-muted">Check your inbox and spam folder. You can paste the full code into the first box.</p>
        </div>
        <fieldset className="min-w-0">
          <legend className="field-label">Verification code</legend>
          <div className="flex gap-2 sm:gap-3">
            {digits.map((digit, index) => (
              <input
                key={index}
                ref={(element) => { inputRefs.current[index] = element }}
                value={digit}
                onChange={(event) => setOtpValue(event.target.value, index)}
                onPaste={handlePaste}
                onFocus={(event) => event.currentTarget.select()}
                onKeyDown={(event) => {
                  if (event.key === 'Backspace' && !digit && index > 0) inputRefs.current[index - 1]?.focus()
                }}
                inputMode="numeric"
                maxLength={1}
                aria-label={`OTP digit ${index + 1}`}
                className={`otp-field h-14 w-0 min-w-0 flex-1 rounded-xl border bg-card text-center text-xl font-semibold text-ink outline-none transition duration-200 focus:-translate-y-px focus:border-coral/60 focus:ring-4 focus:ring-coral/12 dark:bg-night-card dark:text-paper sm:h-16 sm:text-2xl ${digit ? 'border-ink/25 dark:border-line-strong' : 'border-ink/12 dark:border-line'}`}
              />
            ))}
          </div>
        </fieldset>
        {error && <AuthError message={error} />}
        {message && <div role="status" className="alert alert-success"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-mint-dark dark:text-mint" /><p>{message}</p></div>}
        <button type="submit" disabled={isVerifying} className="btn btn-primary btn-lg w-full">
          {isVerifying ? <LoadingSpinner label="Verifying email" /> : <>Verify email <ArrowRight className="h-4 w-4" /></>}
        </button>
        <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
          <Link to="/register" className="font-semibold text-ink/55 transition hover:text-ink dark:text-muted dark:hover:text-paper">Use a different email</Link>
          <button type="button" onClick={() => void resend()} disabled={isResending || secondsLeft > 0} className="inline-flex items-center gap-1.5 font-semibold text-coral-dark transition hover:underline disabled:cursor-not-allowed disabled:no-underline disabled:opacity-50 dark:text-coral">
            <RotateCw className={`h-3.5 w-3.5 ${isResending ? 'animate-spin' : ''}`} />
            {isResending ? 'Sending…' : secondsLeft > 0 ? `Resend in ${secondsLeft}s` : 'Resend code'}
          </button>
        </div>
      </form>
    </AuthLayout>
  )
}
