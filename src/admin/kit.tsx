import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ApiError, messageOf, type LogEntry } from '../api'

/** What every page can ask the frame to do. */
export const Frame = createContext<{ say: (text: string) => void; ended: (reason: string) => void }>({ say: () => {}, ended: () => {} })

/** Sends people back to sign in when the server no longer accepts them; anything else becomes a message. */
export function useProblem() {
  const { ended } = useContext(Frame)
  return useCallback((e: unknown) => {
    if (e instanceof ApiError && e.status === 401) ended('Your session has ended. Sign in again.')
    if (e instanceof ApiError && e.status === 403) ended('This account is no longer an admin.')
    return messageOf(e)
  }, [ended])
}

/** Loads when [key] changes and ignores answers that have been overtaken. The old data stays visible meanwhile. */
export function useLoad<T>(key: string, load: () => Promise<T>) {
  const [data, setData] = useState<T>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(true)
  const [turn, setTurn] = useState(0)
  const problem = useProblem()
  useEffect(() => {
    let live = true
    setBusy(true)
    load().then(d => { if (live) { setData(d); setError('') } }, e => { if (live) setError(problem(e)) }).finally(() => { if (live) setBusy(false) })
    return () => { live = false }
  }, [key, turn])
  return { data, setData, error, busy, reload: () => setTurn(t => t + 1) }
}

export const Trouble = ({ text, retry }: { text: string; retry?: () => void }) =>
  <div className="trouble" role="alert"><p>{text}</p>{retry && <button className="btn quiet" onClick={retry}>Try again</button>}</div>

export const num = (n: number) => n.toLocaleString('en-GB')
export const day = (s: string) => new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
export const time = (s: string) => new Date(s).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
export function ago(s: string) {
  const m = Math.max(0, Math.round((Date.now() - Date.parse(s)) / 60000))
  if (m < 1) return 'just now'
  if (m > 30 * 1440) return day(s)
  for (const [size, unit] of [[1440, 'day'], [60, 'hour'], [1, 'minute']] as const) {
    const n = Math.floor(m / size)
    if (n) return `${n} ${unit}${n > 1 ? 's' : ''} ago`
  }
}

export const Face = ({ name }: { name: string }) => <i className="face" aria-hidden="true">{(name.trim()[0] ?? '?').toUpperCase()}</i>

export function Pager({ page, pages, total, size, go }: { page: number; pages: number; total: number; size: number; go: (p: number) => void }) {
  if (!total) return null
  return (
    <nav className="pager" aria-label="Pages">
      <span>{num(page * size + 1)} to {num(Math.min((page + 1) * size, total))} of {num(total)}</span>
      {pages > 1 && <><button className="btn quiet" disabled={page === 0} onClick={() => go(page - 1)}>Previous</button><button className="btn quiet" disabled={page + 1 >= pages} onClick={() => go(page + 1)}>Next</button></>}
    </nav>
  )
}

/** Asks before something that is hard to undo. With [type], the person has to type that word first. */
export function Ask({ title, body, yes, danger, type, act, close }: { title: string; body: ReactNode; yes: string; danger?: boolean; type?: string; act: () => Promise<unknown>; close: () => void }) {
  const box = useRef<HTMLDialogElement>(null)
  const [typed, setTyped] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const problem = useProblem()
  useEffect(() => { box.current?.showModal() }, [])
  async function go() {
    setBusy(true); setError('')
    try { await act(); close() } catch (e) { setError(problem(e)); setBusy(false) }
  }
  return (
    <dialog ref={box} onClose={close} aria-labelledby="ask">
      <form method="dialog" className="form" onSubmit={e => { e.preventDefault(); void go() }}>
        <h2 id="ask">{title}</h2>
        <div>{body}</div>
        {type && <label>Type {type} to confirm<input value={typed} onChange={e => setTyped(e.target.value)} autoComplete="off" autoCapitalize="off" spellCheck={false} /></label>}
        {error && <p className="error" role="alert">{error}</p>}
        <div className="row"><button type="button" className="btn quiet" onClick={close}>Cancel</button><button className={danger ? 'btn danger' : 'btn'} disabled={busy || (!!type && typed !== type)}>{yes}</button></div>
      </form>
    </dialog>
  )
}

export const settingNames: Record<string, string> = {
  adsEnabled: 'Full-screen ads', actionsBetweenInterstitials: 'Finished actions between ads', minSecondsBetweenInterstitials: 'Seconds between ads',
  quietSecondsAfterReward: 'Quiet seconds after a chosen ad', maxInterstitialsPerDay: 'Most ads per day', graceActions: 'First actions without ads', minSupportedVersion: 'Oldest app version',
}
/** "graceActions 2 to 3" becomes "First actions without ads: 2 to 3". */
const readable = (detail: string) => detail.split(', ').map(c => {
  const [name = '', ...rest] = c.split(' ')
  return settingNames[name] ? `${settingNames[name]}: ${rest.join(' ').replaceAll('true', 'on').replaceAll('false', 'off')}` : c
}).join('. ')

const verbs: Record<LogEntry['action'], [string, string?]> = {
  TURN_OFF: ['turned off'], TURN_ON: ['turned on'], EDIT: ['edited'], MAKE_ADMIN: ['made', 'an admin'], REMOVE_ADMIN: ['removed admin access from'], GIVE_PREMIUM: ['gave Premium to'],
  END_PREMIUM: ['ended Premium for'], SIGN_OUT: ['signed out every device of'], SEND_RESET: ['sent a password reset to'], DELETE: ['deleted an account'], SETTINGS: ['changed the ad settings'],
}

export function Log({ items, about }: { items: LogEntry[]; about?: boolean }) {
  if (!items.length) return <p className="none">{about ? 'No admin has changed this account.' : 'No changes yet. Everything an admin changes is listed here.'}</p>
  return (
    <ol className="log">{items.map(e => {
      const [verb, after] = verbs[e.action]
      const whole = e.action === 'DELETE' || e.action === 'SETTINGS'
      return (
        <li key={e.id}>
          <p><b>{e.admin ?? 'A former admin'}</b> {verb} {!whole && (about ? 'this account' : e.target ? <Link to={`/admin/users/${e.targetId}`}>{e.target}</Link> : 'a deleted account')} {after}{e.detail && <span>{readable(e.detail)}</span>}</p>
          <time dateTime={e.at} title={`${day(e.at)}, ${time(e.at)}`}>{about ? day(e.at) : ago(e.at)}</time>
        </li>
      )
    })}</ol>
  )
}
