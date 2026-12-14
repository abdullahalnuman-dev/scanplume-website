import { useContext, useState, type ReactNode, type SubmitEvent } from 'react'
import { changePassword, getSession } from '../api'
import { Face, Frame, useProblem } from './kit'
import { t, translate } from './lang'

export default function Account({ leave, language }: { leave: () => void; language: ReactNode }) {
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
    try { await changePassword(String(f.get('now')), String(f.get('next'))); form.reset(); say(t('Password changed. Your other devices are signed out.')) } catch (err) { setError(problem(err)) }
    setBusy(false)
  }
  return (
    <>
      <header className="who"><Face name={u.displayName} /><div><h1>{u.displayName}</h1><p>{u.email}</p></div></header>
      <div className="pair">
        <section className="card">
          <h2>{t('Change your password')}</h2>
          {u.hasPassword ? <form className="form" onSubmit={submit}>
            <input type="hidden" autoComplete="username" value={u.username} readOnly />
            <label>{t('Current password')}<input name="now" type="password" autoComplete="current-password" required /></label>
            <label>{t('New password')}<input name="next" type="password" autoComplete="new-password" minLength={8} maxLength={64} required /></label>
            <label>{t('New password again')}<input name="again" type="password" autoComplete="new-password" required /></label>
            {error && <p className="error" role="alert">{translate(error)}</p>}
            <button className="btn" disabled={busy}>{t('Change password')}</button>
          </form> : <p>{t('You sign in with Google, so there is no password to change.')}</p>}
        </section>
        <section className="card">
          <h2>{t('This session')}</h2>
          <p>{t('For safety, the panel signs you out when you reload or close the page.')}</p>
          <button className="btn quiet" onClick={leave}>{t('Sign out')}</button>
          <h2>{t('Language')}</h2>
          {language}
        </section>
      </div>
    </>
  )
}
