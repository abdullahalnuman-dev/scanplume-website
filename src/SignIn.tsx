import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import { forgotPassword, GOOGLE_CLIENT_ID, messageOf, resetPassword, signIn, signInWithGoogle, type Session } from './api'

interface GoogleId {
  initialize(o: { client_id: string; callback: (r: { credential: string }) => void }): void
  renderButton(el: HTMLElement, o: object): void
}
declare global { interface Window { google?: { accounts: { id: GoogleId } } } }

export default function SignIn({ onDone, t = s => s, locale = 'en' }: { onDone: (s: Session) => void; t?: (text: string) => string; locale?: string }) {
  const [mode, setMode] = useState<'in' | 'forgot' | 'reset'>('in')
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const google = useRef<HTMLDivElement>(null)

  async function run(work: () => Promise<void>) {
    setBusy(true); setError(''); setNote('')
    try { await work() } catch (e) { setError(messageOf(e)) }
    setBusy(false)
  }
  const go = (m: typeof mode) => { setMode(m); setError(''); setNote('') }

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || mode !== 'in') return
    const show = () => {
      window.google?.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: r => void run(async () => onDone(await signInWithGoogle(r.credential))) })
      if (google.current) window.google?.accounts.id.renderButton(google.current, { size: 'large', shape: 'pill', locale })
    }
    if (window.google) return show()
    const s = document.createElement('script')
    s.src = 'https://accounts.google.com/gsi/client'
    s.async = true
    s.onload = show
    document.head.append(s)
  }, [mode, locale])

  function submit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget), v = (n: string) => String(f.get(n)).trim()
    void run(async () => {
      if (mode === 'in') return onDone(await signIn(v('id'), String(f.get('pw'))))
      if (mode === 'forgot') { await forgotPassword(v('email')); setEmail(v('email')); setMode('reset'); return setNote('If that email has an account, a code is on its way. It works for 15 minutes.') }
      await resetPassword(email, v('code'), String(f.get('pw'))); setMode('in'); setNote('Your password is changed. Sign in with the new one.')
    })
  }
  return (
    <form className="form" onSubmit={submit} key={mode}>
      {mode === 'in' && <>
        <label>{t('Username or email')}<input name="id" autoComplete="username" defaultValue={email} required /></label>
        <label>{t('Password')}<input name="pw" type="password" autoComplete="current-password" required /></label>
      </>}
      {mode === 'forgot' && <><p>{t('We will email you a code to set a new password.')}</p><label>{t('Email')}<input name="email" type="email" autoComplete="email" required /></label></>}
      {mode === 'reset' && <>
        <label>{t('Code from the email')}<input name="code" autoComplete="one-time-code" required /></label>
        <label>{t('New password')}<input name="pw" type="password" autoComplete="new-password" minLength={8} maxLength={64} required /></label>
      </>}
      {note && <p role="status">{t(note)}</p>}
      {error && <p className="error" role="alert">{t(error)}</p>}
      <button className="btn" disabled={busy}>{t(busy ? 'One moment' : { in: 'Sign in', forgot: 'Send code', reset: 'Change password' }[mode])}</button>
      {mode === 'in' ? <><div ref={google} /><button type="button" className="plain" onClick={() => go('forgot')}>{t('Forgot your password?')}</button></>
        : <button type="button" className="plain" onClick={() => go('in')}>{t('Back to sign in')}</button>}
    </form>
  )
}
