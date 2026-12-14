import { useContext, useEffect, useState, type ReactNode, type SubmitEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api, getSession, type UserDetail } from '../api'
import { Ask, Face, Frame, Log, Trouble, useLoad, useProblem } from './kit'
import { ago, day, t, translate, type Phrase } from './lang'

type Question = Omit<Parameters<typeof Ask>[0], 'close' | 'act'> & { act: () => Promise<unknown> }

const Line = ({ title, text, children }: { title: string; text: ReactNode; children: ReactNode }) =>
  <div className="line-row"><div><h3>{title}</h3><p>{text}</p></div>{children}</div>

/** A day picked by the admin lasts until it ends where they are. */
const endOf = (d: string) => new Date(`${d}T23:59:59`).toISOString()
const inDays = (n: number) => { const d = new Date(Date.now() + n * 864e5); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10) }

export default function UserPage() {
  const { id } = useParams()
  const path = `/admin/users/${id}`
  const { data, setData, error, reload } = useLoad(path, () => api<UserDetail>('GET', path))
  const { say } = useContext(Frame)
  const problem = useProblem()
  const navigate = useNavigate()
  const [ask, setAsk] = useState<Question>()
  const [form, setForm] = useState({ displayName: '', email: '' })
  const [formError, setFormError] = useState('')
  const [length, setLength] = useState('30')
  const [until, setUntil] = useState(inDays(30))
  const u = data?.user
  useEffect(() => { if (u) setForm({ displayName: u.displayName, email: u.email }) }, [u?.displayName, u?.email])

  if (!data || !u || data.user.id !== id) return error ? <><Link to="/admin/users">{t('All users')}</Link><Trouble text={error} retry={reload} /></> : <p className="wait">{t('Loading')}</p>

  const me = getSession()?.user.id === u.id
  const change = async (method: string, what: string, done: Phrase, body?: unknown) => { setData(await api<UserDetail>(method, path + what, body)); say(t(done)) }
  const changed = form.displayName.trim() !== u.displayName || form.email.trim().toLowerCase() !== u.email

  async function save(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault(); setFormError('')
    try { await change('PUT', '', 'Details saved', form) } catch (err) { setFormError(problem(err)) }
  }
  function give() {
    const end = length === 'none' ? null : endOf(length === 'date' ? until : inDays(Number(length)))
    setAsk({ title: t('Give Premium to {name}?', { name: u!.displayName }), yes: t('Give Premium'), body: <p>{end ? t('It ends on {date}.', { date: day(end) }) : t('It has no end date.')} {t('They see no ads and get no mark on exports. The app notices the next time it opens online.')}</p>,
      act: () => change('PUT', '/premium', 'Premium given', { premium: true, until: end }) })
  }
  /** For when someone asks for a copy of what we hold about them, as the privacy policy promises. */
  function download() {
    const { role: _, ...account } = u!
    const url = URL.createObjectURL(new Blob([JSON.stringify({ ...account, emailVerified: data!.emailVerified, signedInDevices: data!.sessions }, null, 2)], { type: 'application/json' }))
    Object.assign(document.createElement('a'), { href: url, download: `scanplume-${u!.username}.json` }).click()
    URL.revokeObjectURL(url)
  }
  return (
    <>
      <Link className="back" to="/admin/users">{t('All users')}</Link>
      <header className="who">
        <Face name={u.displayName} />
        <div><h1>{u.displayName}</h1><p>{t('{username}, joined {date}, last active {ago}', { username: u.username, date: day(u.createdAt), ago: ago(u.lastSeenAt) })}</p></div>
        <ul>{u.role === 'ADMIN' && <li>{t('Admin')}</li>}<li>{t(u.plan === 'PREMIUM' ? 'Premium' : 'Free')}</li><li className={u.enabled ? 'good' : 'bad'}>{t(u.enabled ? 'Active' : 'Turned off')}</li></ul>
      </header>
      <div className="pair">
        <section className="card">
          <h2>{t('Details')}</h2>
          <form className="form" onSubmit={save}>
            <label>{t('Name')}<input required maxLength={80} value={form.displayName} onChange={e => setForm({ ...form, displayName: e.target.value })} /></label>
            <label>{t('Email')}<input type="email" required maxLength={254} value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></label>
            <p className="hint">{t(data.emailVerified ? 'This email is confirmed.' : 'This email is not confirmed.')} {u.hasPassword && u.googleLinked ? t('Signs in with a password and Google.') : u.googleLinked ? t('Signs in with Google.') : u.hasPassword && t('Signs in with a password.')}</p>
            {formError && <p className="error" role="alert">{translate(formError)}</p>}
            <button className="btn" disabled={!changed}>{t('Save details')}</button>
          </form>
        </section>
        <section className="card">
          <h2>{t('Plan')}</h2>
          <p>{u.plan === 'FREE' ? t('Free, paid for by ads.') : u.premiumUntil ? t('Premium until {date}.', { date: day(u.premiumUntil) }) : t('Premium, with no end date.')}</p>
          <div className="form">
            <label>{t(u.plan === 'FREE' ? 'Give Premium for' : 'Change Premium to')}<select value={length} onChange={e => setLength(e.target.value)}><option value="30">{t('30 days from today')}</option><option value="90">{t('90 days from today')}</option><option value="365">{t('1 year from today')}</option><option value="date">{t('Until a date')}</option><option value="none">{t('No end date')}</option></select></label>
            {length === 'date' && <label>{t('Last day')}<input type="date" min={inDays(0)} value={until} onChange={e => setUntil(e.target.value)} /></label>}
            <div className="row"><button className="btn" disabled={length === 'date' && !until} onClick={give}>{t(u.plan === 'FREE' ? 'Give Premium' : 'Change')}</button>
              {u.plan === 'PREMIUM' && <button className="btn quiet" onClick={() => setAsk({ title: t('End Premium for {name}?', { name: u!.displayName }), yes: t('End Premium'), body: <p>{t('Ads and the export choice come back the next time their app opens online.')}</p>, act: () => change('PUT', '/premium', 'Premium ended', { premium: false }) })}>{t('End Premium')}</button>}</div>
          </div>
        </section>
      </div>
      <section className="card">
        <h2>{t('Access')}</h2>
        <Line title={t('Signed-in devices')} text={data.sessions === 1 ? t('Signed in on 1 device.') : data.sessions ? t('Signed in on {n} devices.', { n: data.sessions }) : t('Signed in on no devices.')}>
          <button className="btn quiet" disabled={!data.sessions} onClick={() => setAsk({ title: t('Sign out every device?'), yes: t('Sign out'), body: <p>{me && t('This includes you, here.')} {t('They can sign in again. It can take up to 15 minutes to reach every device.')}</p>, act: () => change('POST', '/sign-out', 'Signed out everywhere') })}>{t('Sign out everywhere')}</button></Line>
        <Line title={t('Password')} text={t('Emails a code to {email}. It works for 15 minutes.', { email: u.email })}>
          <button className="btn quiet" disabled={!u.enabled} onClick={() => setAsk({ title: t('Send a password reset?'), yes: t('Send email'), body: <p>{t('The code goes to {email}. Their current password works until they choose a new one.', { email: u.email })}</p>, act: () => change('POST', '/password-reset', 'Reset email sent') })}>{t('Send reset email')}</button></Line>
        <Line title={t('Copy of their data')} text={t('Everything kept about this account, as a file. For when they ask for it.')}><button className="btn quiet" onClick={download}>{t('Download')}</button></Line>
        {me ? <p className="hint">{t('This is your own account, so you cannot change its admin access, turn it off or delete it here.')}</p> : <>
          <Line title={t('Admin access')} text={t(u.role === 'ADMIN' ? 'Can use this panel and change every account.' : 'Cannot use this panel.')}>
            <button className="btn quiet" onClick={() => setAsk(u.role === 'ADMIN'
              ? { title: t('Remove admin access from {name}?', { name: u!.displayName }), yes: t('Remove access'), body: <p>{t('They lose this panel at once and keep their normal account.')}</p>, act: () => change('PUT', '/admin', 'Admin access removed', { admin: false }) }
              : { title: t('Make {name} an admin?', { name: u!.displayName }), yes: t('Make admin'), type: u.username, body: <p>{t('They will see every user’s name and email, and can change or delete any account. Do this only for someone you trust.')}</p>, act: () => change('PUT', '/admin', 'Now an admin', { admin: true }) })}>{t(u.role === 'ADMIN' ? 'Remove access' : 'Make admin')}</button></Line>
          <Line title={t(u.enabled ? 'Turn off this account' : 'Turn on this account')} text={t(u.enabled ? 'They are signed out and cannot sign in. The app still works without an account.' : 'They will be able to sign in again.')}>
            <button className="btn quiet" onClick={() => setAsk(u.enabled
              ? { title: t('Turn off {name}?', { name: u!.displayName }), yes: t('Turn off'), danger: true, body: <p>{t('They are signed out and cannot sign in until you turn the account on again. Nothing is deleted.')}</p>, act: () => change('PUT', '/enabled', 'Account turned off', { enabled: false }) }
              : { title: t('Turn on {name}?', { name: u!.displayName }), yes: t('Turn on'), body: <p>{t('They can sign in again straight away.')}</p>, act: () => change('PUT', '/enabled', 'Account turned on', { enabled: true }) })}>{t(u.enabled ? 'Turn off' : 'Turn on')}</button></Line>
          <Line title={t('Delete this account')} text={t('Removes it for good. Documents on their phone and in their Drive are not touched.')}>
            <button className="btn danger" onClick={() => setAsk({ title: t('Delete {name}?', { name: u!.displayName }), yes: t('Delete account'), danger: true, type: u.username, body: <p>{t('This cannot be undone. Their name, email and sign-in details are removed from the server now.')}</p>, act: async () => { await api('DELETE', path); say(t('Account deleted')); navigate('/admin/users', { replace: true }) } })}>{t('Delete')}</button></Line>
        </>}
      </section>
      <section className="card"><h2>{t('What admins changed')}</h2><Log items={data.log} about /></section>
      {ask && <Ask key={ask.title} {...ask} close={() => setAsk(undefined)} />}
    </>
  )
}
