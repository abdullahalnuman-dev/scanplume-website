import { useState } from 'react'
import { api, messageOf, SUPPORT_EMAIL, type User } from '../api'
import SignIn from '../SignIn'

export default function DeleteAccount() {
  const [user, setUser] = useState<User | null>(null)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')

  async function remove() {
    setError('')
    try { await api('DELETE', '/me'); setDone(true) } catch (e) { setError(messageOf(e)) }
  }

  if (done) return <section className="wrap prose"><h1>Your Scanplume account is deleted</h1><p>Your account details are gone from our server. Documents on your phone and files in your Google Drive were not touched.</p></section>
  return (
    <section className="wrap prose">
      <h1>Delete your Scanplume account</h1>
      <p>This permanently removes your username, email, name and sign-in details. It does not remove documents on your phone or files in your Google Drive.</p>
      {user ? (
        <div className="form">
          <p>Signed in as <b>{user.email}</b>.</p>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="btn danger" onClick={remove}>Delete my account</button>
        </div>
      ) : (
        <><p>Sign in first so we know it is yours.</p><SignIn onDone={s => setUser(s.user)} /></>
      )}
      <p>Cannot sign in? Write to <a href={`mailto:${SUPPORT_EMAIL}?subject=Delete my Scanplume account`}>{SUPPORT_EMAIL}</a> from the email on the account.</p>
    </section>
  )
}
