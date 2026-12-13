import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api, type LogPage, type ServerStatus, type Stats, type UserPage } from '../api'
import { ago, day, Face, Log, num, Trouble, useLoad } from './kit'

const short = (d: string) => new Date(d + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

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
      <div className="chart" tabIndex={0} role="group" aria-label="New accounts per day. Use the left and right arrow keys to read each day." onBlur={() => setAt(undefined)}
        onKeyDown={e => { const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (by) { e.preventDefault(); move(by) } }} onPointerLeave={() => setAt(undefined)}>
        {ticks.map(t => <span key={t} className="tick" style={{ bottom: `${t / max * 100}%` }}>{num(t)}</span>)}
        <div className="bars">{days.map((d, i) => <i key={d.day} data-on={i === at || undefined} onPointerEnter={() => setAt(i)} onPointerDown={() => setAt(i)}><b style={{ height: `${d.count / max * 100}%` }} /></i>)}</div>
        {now && <p className="tip" style={{ left: `${(at! + .5) / days.length * 100}%`, translate: `${-(at! + .5) / days.length * 100}%` }}><b>{num(now.count)}</b> {short(now.day)}</p>}
      </div>
      <div className="ends"><span>{days[0] && short(days[0].day)}</span><span>{days[days.length >> 1] && short(days[days.length >> 1]!.day)}</span><span>Today</span></div>
      <p className="sr" role="status">{now && `${short(now.day)}: ${now.count} new accounts`}</p>
      <details className="astable"><summary>Show as a table</summary><div><table><thead><tr><th>Day (UTC)</th><th>New accounts</th></tr></thead><tbody>{[...days].reverse().map(d => <tr key={d.day}><td>{short(d.day)}</td><td>{num(d.count)}</td></tr>)}</tbody></table></div></details>
    </>
  )
}

const size = (b: number) => b > 1e9 ? `${(b / 1e9).toFixed(1)} GB` : `${Math.round(b / 1e6)} MB`

export default function Overview() {
  const [days, setDays] = useState(30)
  const stats = useLoad(`stats ${days}`, () => api<Stats>('GET', `/admin/stats?days=${days}`))
  const newest = useLoad('newest', () => api<UserPage>('GET', '/admin/users'))
  const log = useLoad('log', () => api<LogPage>('GET', '/admin/log'))
  const status = useLoad('status', () => api<ServerStatus>('GET', '/admin/status'))
  const s = stats.data, h = status.data
  if (!s) return stats.error ? <Trouble text={stats.error} retry={stats.reload} /> : <p className="wait">Loading. The server may need a minute to wake up.</p>
  const diff = s.newThisWeek - s.newLastWeek
  const added = s.signUps.reduce((n, d) => n + d.count, 0)
  return (
    <>
      <header className="head"><h1>Overview</h1><button className="btn quiet" onClick={() => { stats.reload(); newest.reload(); log.reload(); status.reload() }} disabled={stats.busy}>Refresh</button></header>
      <dl className="figures">
        <div><dt>Accounts</dt><dd>{num(s.users)}</dd><dd>The app also works without one</dd></div>
        <div><dt>New this week</dt><dd>{num(s.newThisWeek)}</dd><dd>{diff === 0 ? 'Same as' : `${num(Math.abs(diff))} ${diff > 0 ? 'more' : 'fewer'} than`} the week before</dd></div>
        <div><dt>Active this month</dt><dd>{num(s.activeThisMonth)}</dd><dd>{num(s.activeThisWeek)} this week, {num(s.activeToday)} in the last day</dd></div>
        <div><dt>Premium</dt><dd>{num(s.premium)}</dd><dd><Link to="/admin/users?plan=premium">See who has it</Link></dd></div>
      </dl>
      <section className="card">
        <header className="head"><div><h2>New accounts</h2><p>{num(added)} in {days} days</p></div>
          <div className="pick" role="group" aria-label="Period">{[7, 30, 90].map(d => <button key={d} aria-pressed={d === days} onClick={() => setDays(d)}>{d} days</button>)}</div></header>
        <SignUps days={s.signUps} />
      </section>
      <div className="pair">
        <section className="card">
          <header className="head"><h2>Newest accounts</h2><Link to="/admin/users">All users</Link></header>
          {newest.error ? <Trouble text={newest.error} /> : <ul className="people">{newest.data?.items.slice(0, 5).map(u => <li key={u.id}><Link to={`/admin/users/${u.id}`}><Face name={u.displayName} /><span><b>{u.displayName}</b><small>{u.email}</small></span><small>{ago(u.createdAt)}</small></Link></li>)}</ul>}
        </section>
        <section className="card">
          <header className="head"><h2>Good to know</h2></header>
          <ul className="facts-list">
            <li><Link to="/admin/users?method=google">Sign in with Google</Link><b>{num(s.googleLinked)}</b></li>
            <li><Link to="/admin/users?status=off">Turned off</Link><b>{num(s.turnedOff)}</b></li>
            <li><Link to="/admin/users?role=admin">Admins</Link><b>{num(s.admins)}</b></li>
          </ul>
          <h3>Server</h3>
          {status.error ? <Trouble text={status.error} /> : h && <ul className="facts-list">
            <li>Running since<b title={day(h.startedAt)}>{ago(h.startedAt)}</b></li>
            <li>Database<b>{size(h.databaseBytes)}, answers in {h.databaseMillis} ms</b></li>
            <li>Password reset emails<b className={h.emailReady ? 'good' : 'bad'}>{h.emailReady ? 'Set up' : 'Not set up'}</b></li>
            <li>Google sign-in<b className={h.googleReady ? 'good' : 'bad'}>{h.googleReady ? 'Set up' : 'Not set up'}</b></li>
          </ul>}
        </section>
      </div>
      <section className="card">
        <header className="head"><h2>Latest admin changes</h2><Link to="/admin/activity">All activity</Link></header>
        {log.error ? <Trouble text={log.error} /> : log.data && <Log items={log.data.items.slice(0, 5)} />}
      </section>
    </>
  )
}
