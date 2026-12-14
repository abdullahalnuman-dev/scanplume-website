import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ApiError, messageOf, type LogEntry } from '../api'
import { ago, day, num, rich, t, time, translate, type Phrase } from './lang'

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
  <div className="trouble" role="alert"><p>{translate(text)}</p>{retry && <button className="btn quiet" onClick={retry}>{t('Try again')}</button>}</div>

export const Face = ({ name }: { name: string }) => <i className="face" aria-hidden="true">{(name.trim()[0] ?? '?').toUpperCase()}</i>

export function Pager({ page, pages, total, size, go }: { page: number; pages: number; total: number; size: number; go: (p: number) => void }) {
  if (!total) return null
  return (
    <nav className="pager" aria-label={t('Pages')}>
      <span>{t('{from} to {to} of {total}', { from: page * size + 1, to: Math.min((page + 1) * size, total), total })}</span>
      {pages > 1 && <><button className="btn quiet" disabled={page === 0} onClick={() => go(page - 1)}>{t('Previous')}</button><button className="btn quiet" disabled={page + 1 >= pages} onClick={() => go(page + 1)}>{t('Next')}</button></>}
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
        {type && <label>{t('Type {word} to confirm', { word: type })}<input value={typed} onChange={e => setTyped(e.target.value)} autoComplete="off" autoCapitalize="off" spellCheck={false} /></label>}
        {error && <p className="error" role="alert">{translate(error)}</p>}
        <div className="row"><button type="button" className="btn quiet" onClick={close}>{t('Cancel')}</button><button className={danger ? 'btn danger' : 'btn'} disabled={busy || (!!type && typed !== type)}>{yes}</button></div>
      </form>
    </dialog>
  )
}

const settingNames: Record<string, Phrase> = {
  adsEnabled: 'Full-screen ads', actionsBetweenInterstitials: 'Finished actions between ads', minSecondsBetweenInterstitials: 'Shortest time between ads',
  quietSecondsAfterReward: 'Quiet time after a chosen ad', maxInterstitialsPerDay: 'Most ads in a day', graceActions: 'First actions without ads', minSupportedVersion: 'Oldest app version',
}
const value = (v: string) => v === 'true' ? t('on') : v === 'false' ? t('off') : num(Number(v))
/** The server writes short English notes: "graceActions 2 to 3", "Until 2027-01-12" or a fixed sentence. */
const readable = (detail: string) => detail.split(', ').map(c => {
  const [, name = '', before = '', after = ''] = /^(\w+) (\w+) to (\w+)$/.exec(c) ?? []
  const until = /^Until (\d{4}-\d\d-\d\d)$/.exec(c)?.[1]
  return settingNames[name] ? t('{setting}: {before} to {after}', { setting: t(settingNames[name]), before: value(before), after: value(after) }) : until ? t('Until {date}', { date: day(until) }) : translate(c)
}).join('; ')

const sentences: Record<LogEntry['action'], Phrase> = {
  TURN_OFF: '{admin} turned off {target}', TURN_ON: '{admin} turned on {target}', EDIT: '{admin} edited {target}', MAKE_ADMIN: '{admin} made {target} an admin', REMOVE_ADMIN: '{admin} removed admin access from {target}',
  GIVE_PREMIUM: '{admin} gave Premium to {target}', END_PREMIUM: '{admin} ended Premium for {target}', SIGN_OUT: '{admin} signed out every device of {target}', SEND_RESET: '{admin} sent a password reset to {target}',
  DELETE: '{admin} deleted an account', SETTINGS: '{admin} changed the ad settings',
}

export function Log({ items, about }: { items: LogEntry[]; about?: boolean }) {
  if (!items.length) return <p className="none">{t(about ? 'No admin has changed this account.' : 'No changes yet. Everything an admin changes is listed here.')}</p>
  return (
    <ol className="log">{items.map(e => (
      <li key={e.id}>
        <p>{rich(sentences[e.action], { admin: <b>{e.admin ?? t('A former admin')}</b>, target: about ? t('this account') : e.target ? <Link to={`/admin/users/${e.targetId}`}>{e.target}</Link> : t('a deleted account') })}{e.detail && <span>{readable(e.detail)}</span>}</p>
        <time dateTime={e.at} title={`${day(e.at)}, ${time(e.at)}`}>{about ? day(e.at) : ago(e.at)}</time>
      </li>
    ))}</ol>
  )
}
