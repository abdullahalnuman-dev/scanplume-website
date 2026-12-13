import { useContext, useState, type SubmitEvent } from 'react'
import { changePassword, getSession } from '../api'
import { Face, Frame, useProblem } from './kit'

export default function Account({ leave }: { leave: () => void }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const { say } = useContext(Frame)
  const problem = useProblem()
  const u = getSession()?.user
  if (!u) return null

  async function submit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget, f = new FormData(form)
    setError('')
    if (f.get('next') !== f.get('again')) return setError('The two new passwords are not the same.')
    setBusy(true)
    try { await changePassword(String(f.get('now')), String(f.get('next'))); form.reset(); say('Password changed. Your other devices are signed out.') } catch (err) { setError(problem(err)) }
    setBusy(false)
  }
  return (
    <>
      <header className="who"><Face name={u.displayName} /><div><h1>{u.displayName}</h1><p>{u.email}</p></div></header>
      <div className="pair">
        <section className="card">
          <h2>Change your password</h2>
          {u.hasPassword ? <form className="form" onSubmit={submit}>
            <input type="hidden" autoComplete="username" value={u.username} readOnly />
            <label>Current password<input name="now" type="password" autoComplete="current-password" required /></label>
            <label>New password<input name="next" type="password" autoComplete="new-password" minLength={8} maxLength={64} required /></label>
            <label>New password again<input name="again" type="password" autoComplete="new-password" required /></label>
            {error && <p className="error" role="alert">{error}</p>}
            <button className="btn" disabled={busy}>Change password</button>
          </form> : <p>You sign in with Google, so there is no password to change.</p>}
        </section>
        <section className="card">
          <h2>This session</h2>
          <p>For safety, the panel forgets you when you reload or close the page. Nothing is stored in the browser.</p>
          <button className="btn quiet" onClick={leave}>Sign out</button>
        </section>
      </div>
    </>
  )
}
