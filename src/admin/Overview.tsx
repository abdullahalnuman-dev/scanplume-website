import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api, type LogPage, type ServerStatus, type Stats, type UserPage } from '../api'
import { Face, Log, Trouble, useLoad } from './kit'
import { ago, day, num, shortDay, t } from './lang'

const short = (d: string) => shortDay(d + 'T00:00')

function SignUps({ days }: { days: Stats['signUps'] }) {
  const [at, setAt] = useState<number>()
  const top = Math.max(4, ...days.map(d => d.count))
  const step = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000, 10000, 20000, 50000, 1e5, 2e5, 5e5, 1e6].find(s => top / s <= 4) ?? top
  const max = Math.ceil(top / step) * step
  const ticks = Array.from({ length: max / step + 1 }, (_, i) => i * step)
  const move = (by: number) => setAt(i => Math.min(days.length - 1, Math.max(0, (i ?? days.length) + by)))
  const now = at === undefined ? undefined : days[at]
  return (
    <>
      <div className="chart" tabIndex={0} role="group" aria-label={t('New accounts per day. Use the left and right arrow keys to read each day.')} onBlur={() => setAt(undefined)}
        onKeyDown={e => { const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (by) { e.preventDefault(); move(by) } }} onPointerLeave={() => setAt(undefined)}>
        {ticks.map(n => <span key={n} className="tick" style={{ bottom: `${n / max * 100}%` }}>{num(n)}</span>)}
        <div className="bars">{days.map((d, i) => <i key={d.day} data-on={i === at || undefined} onPointerEnter={() => setAt(i)} onPointerDown={() => setAt(i)}><b style={{ height: `${d.count / max * 100}%` }} /></i>)}</div>
        {now && <p className="tip" style={{ left: `${(at! + .5) / days.length * 100}%`, translate: `${-(at! + .5) / days.length * 100}%` }}>{short(now.day)}: <b>{num(now.count)}</b></p>}
      </div>
      <div className="ends"><span>{days[0] && short(days[0].day)}</span><span>{days[days.length >> 1] && short(days[days.length >> 1]!.day)}</span><span>{t('Today')}</span></div>
      <p className="sr" role="status">{now && t('{day}: {n} new accounts', { day: short(now.day), n: now.count })}</p>
      <details className="astable"><summary>{t('Show as a table')}</summary><div><table><thead><tr><th>{t('Day (UTC)')}</th><th>{t('New accounts')}</th></tr></thead><tbody>{[...days].reverse().map(d => <tr key={d.day}><td>{short(d.day)}</td><td>{num(d.count)}</td></tr>)}</tbody></table></div></details>
    </>
  )
}

const size = (b: number) => b > 1e9 ? t('{n} GB', { n: num(b / 1e9, 1) }) : t('{n} MB', { n: num(b / 1e6) })

export default function Overview() {
  const [days, setDays] = useState(30)
  const stats = useLoad(`stats ${days}`, () => api<Stats>('GET', `/admin/stats?days=${days}`))
  const newest = useLoad('newest', () => api<UserPage>('GET', '/admin/users'))
  const log = useLoad('log', () => api<LogPage>('GET', '/admin/log'))
  const status = useLoad('status', () => api<ServerStatus>('GET', '/admin/status'))
  const s = stats.data, h = status.data
  if (!s) return stats.error ? <Trouble text={stats.error} retry={stats.reload} /> : <p className="wait">{t('Loading. The server may need a minute to wake up.')}</p>
  const diff = s.newThisWeek - s.newLastWeek
  const added = s.signUps.reduce((n, d) => n + d.count, 0)
  return (
    <>
      <header className="head"><h1>{t('Overview')}</h1><button className="btn quiet" onClick={() => { stats.reload(); newest.reload(); log.reload(); status.reload() }} disabled={stats.busy}>{t('Refresh')}</button></header>
      <dl className="figures">
        <div><dt>{t('Accounts')}</dt><dd>{num(s.users)}</dd><dd>{t('The app also works without one')}</dd></div>
        <div><dt>{t('New this week')}</dt><dd>{num(s.newThisWeek)}</dd><dd>{diff === 0 ? t('Same as the week before') : t(diff > 0 ? '{n} more than the week before' : '{n} fewer than the week before', { n: Math.abs(diff) })}</dd></div>
        <div><dt>{t('Active this month')}</dt><dd>{num(s.activeThisMonth)}</dd><dd>{t('{week} this week, {day} in the last day', { week: s.activeThisWeek, day: s.activeToday })}</dd></div>
        <div><dt>{t('Premium')}</dt><dd>{num(s.premium)}</dd><dd><Link to="/admin/users?plan=premium">{t('See who has it')}</Link></dd></div>
      </dl>
      <section className="card">
        <header className="head"><div><h2>{t('New accounts')}</h2><p>{t('{n} in {days} days', { n: added, days })}</p></div>
          <div className="pick" role="group" aria-label={t('Period')}>{[7, 30, 90].map(d => <button key={d} aria-pressed={d === days} onClick={() => setDays(d)}>{t('{n} days', { n: d })}</button>)}</div></header>
        <SignUps days={s.signUps} />
      </section>
      <div className="pair">
        <section className="card">
          <header className="head"><h2>{t('Newest accounts')}</h2><Link to="/admin/users">{t('All users')}</Link></header>
          {newest.error ? <Trouble text={newest.error} /> : <ul className="people">{newest.data?.items.slice(0, 5).map(u => <li key={u.id}><Link to={`/admin/users/${u.id}`}><Face name={u.displayName} /><span><b>{u.displayName}</b><small>{u.email}</small></span><small>{ago(u.createdAt)}</small></Link></li>)}</ul>}
        </section>
        <section className="card">
          <header className="head"><h2>{t('Good to know')}</h2></header>
          <ul className="facts-list">
            <li><Link to="/admin/users?method=google">{t('Sign in with Google')}</Link><b>{num(s.googleLinked)}</b></li>
            <li><Link to="/admin/users?status=off">{t('Turned off')}</Link><b>{num(s.turnedOff)}</b></li>
            <li><Link to="/admin/users?role=admin">{t('Admins')}</Link><b>{num(s.admins)}</b></li>
          </ul>
          <h3>{t('Server')}</h3>
          {status.error ? <Trouble text={status.error} /> : h && <ul className="facts-list">
            <li>{t('Running since')}<b title={day(h.startedAt)}>{ago(h.startedAt)}</b></li>
            <li>{t('Database')}<b>{t('{size}, answers in {n} ms', { size: size(h.databaseBytes), n: h.databaseMillis })}</b></li>
            <li>{t('Password reset emails')}<b className={h.emailReady ? 'good' : 'bad'}>{t(h.emailReady ? 'Set up' : 'Not set up')}</b></li>
            <li>{t('Google sign-in')}<b className={h.googleReady ? 'good' : 'bad'}>{t(h.googleReady ? 'Set up' : 'Not set up')}</b></li>
          </ul>}
        </section>
      </div>
      <section className="card">
        <header className="head"><h2>{t('Latest admin changes')}</h2><Link to="/admin/activity">{t('All activity')}</Link></header>
        {log.error ? <Trouble text={log.error} /> : log.data && <Log items={log.data.items.slice(0, 5)} />}
      </section>
    </>
  )
}
