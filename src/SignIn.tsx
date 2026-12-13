import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import { GOOGLE_CLIENT_ID, messageOf, signIn, signInWithGoogle, type Session } from './api'

interface GoogleId {
  initialize(o: { client_id: string; callback: (r: { credential: string }) => void }): void
  renderButton(el: HTMLElement, o: object): void
}
declare global { interface Window { google?: { accounts: { id: GoogleId } } } }

export default function SignIn({ onDone, button = 'Sign in' }: { onDone: (s: Session) => void; button?: string }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const google = useRef<HTMLDivElement>(null)

  async function run(work: Promise<Session>) {
    setBusy(true); setError('')
    try { onDone(await work) } catch (e) { setError(messageOf(e)); setBusy(false) }
  }

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return
    const s = document.createElement('script')
    s.src = 'https://accounts.google.com/gsi/client'
    s.async = true
    s.onload = () => {
      window.google?.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: r => void run(signInWithGoogle(r.credential)) })
      if (google.current) window.google?.accounts.id.renderButton(google.current, { size: 'large', shape: 'pill' })
    }
    document.head.append(s)
    return () => s.remove()
  }, [])

  function submit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    void run(signIn(String(f.get('id')), String(f.get('pw'))))
  }
  return (
    <form className="form" onSubmit={submit}>
      <label>Username or email<input name="id" autoComplete="username" required /></label>
      <label>Password<input name="pw" type="password" autoComplete="current-password" required /></label>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn" disabled={busy}>{busy ? 'Signing in' : button}</button>
      <div ref={google} />
    </form>
  )
}
