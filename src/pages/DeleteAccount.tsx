import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api, messageOf, type User } from '../api'
import { Mail, Meta } from '../Doc'
import SignIn from '../SignIn'

export default function DeleteAccount() {
  const [user, setUser] = useState<User | null>(null)
  const [done, setDone] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function remove() {
    setBusy(true); setError('')
    try { await api('DELETE', '/me'); setDone(true) } catch (e) { setError(messageOf(e)); setBusy(false) }
  }

  if (done) return (
    <section className="wrap plain-page">
      <h1>Your Scanplume account is deleted</h1>
      <p>Your account details are gone from our database. Documents on your phone and files in your Google Drive were not touched.</p>
      <Link className="btn" to="/">Go to the home page</Link>
    </section>
  )
  return (
    <section className="wrap leave">
      <Meta title="Delete your account" path="/delete-account" text="Delete your Scanplume account and the data kept with it, on this page, in the app or by email." />
      <div className="text">
        <h1>Delete your Scanplume account</h1>
        <p>This cannot be undone. You can keep using the app without an account.</p>
        <h2>What is deleted</h2>
        <ul><li>Your username, email address and display name</li><li>Your password hash, or the link to your Google account</li><li>The dates you joined and were last active</li><li>Every device you are signed in on</li></ul>
        <p>This happens straight away. Backups kept by our database provider may hold a copy for a limited time, until they are replaced. They are not used for anything else.</p>
        <h2>What is not touched</h2>
        <ul><li>Documents in the app. To remove them, delete them in the app and empty the Trash, or uninstall the app.</li><li>Backups in your Google Drive. They are yours: delete the “Scanplume” folder there if you no longer want them.</li></ul>
        <h2>Other ways to delete it</h2>
        <p><b>In the app:</b> open Settings, tap your account, then Delete account.</p>
        <p><b>By email:</b> write to <Mail subject="Delete my Scanplume account" /> from the address on the account. We may ask you to confirm it is yours, and will finish within 30 days.</p>
      </div>
      <div className="panel">
        {user ? (
          <div className="form">
            <h2>Delete this account?</h2>
            <p>You are signed in as <b>{user.email}</b>.</p>
            {error && <p className="error" role="alert">{error}</p>}
            <button className="btn danger" disabled={busy} onClick={remove}>{busy ? 'Deleting' : 'Delete my account'}</button>
          </div>
        ) : <><h2>Delete it here</h2><p>Sign in first, so we know it is yours. You confirm on the next step.</p><SignIn onDone={s => setUser(s.user)} /></>}
      </div>
    </section>
  )
}
