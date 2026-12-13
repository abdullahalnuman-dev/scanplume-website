import { useCallback, useEffect, useState, type SubmitEvent } from 'react'
import { api, getSession, messageOf, signOut, type AdConfig, type Stats, type UserPage } from '../api'
import SignIn from '../SignIn'

export default function Admin() {
  const [role, setRole] = useState(getSession()?.user.role)
  const [tab, setTab] = useState<'users' | 'ads'>('users')
  const leave = async () => { await signOut(); setRole(undefined) }

  if (!role) return <section className="gate"><h1>Scanplume admin</h1><SignIn onDone={s => setRole(s.user.role)} /></section>
  if (role !== 'ADMIN') return <section className="gate"><h1>This account is not an admin</h1><button className="btn" onClick={leave}>Sign in as someone else</button></section>
  return (
    <div className="admin">
      <header>
        <span className="brand"><img src="/mark.svg" alt="" width="30" />Admin</span>
        <nav>
          <button aria-current={tab === 'users'} onClick={() => setTab('users')}>Users</button>
          <button aria-current={tab === 'ads'} onClick={() => setTab('ads')}>Ad pacing</button>
        </nav>
        <button className="plain" onClick={leave}>Sign out</button>
      </header>
      <main>{tab === 'users' ? <Users /> : <Ads />}</main>
    </div>
  )
}

const day = (s: string) => new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

function Users() {
  const [stats, setStats] = useState<Stats>()
  const [data, setData] = useState<UserPage>()
  const [q, setQ] = useState('')
  const [page, setPage] = useState(0)
  const [error, setError] = useState('')

  const load = useCallback(() => api<UserPage>('GET', `/admin/users?q=${encodeURIComponent(q)}&page=${page}`), [q, page])
  useEffect(() => { api<Stats>('GET', '/admin/stats').then(setStats, e => setError(messageOf(e))) }, [])
  useEffect(() => {
    let live = true // ignore answers to searches that have been replaced
    const t = setTimeout(() => load().then(d => { if (live) { setData(d); setError('') } }, e => live && setError(messageOf(e))), 200)
    return () => { live = false; clearTimeout(t) }
  }, [load])

  async function toggle(id: string, enabled: boolean) {
    try { await api('PATCH', `/admin/users/${id}`, { enabled }); setData(await load()) } catch (e) { setError(messageOf(e)) }
  }
  return (
    <>
      {stats && <p className="summary"><b>{stats.users}</b> accounts, <b>{stats.newThisWeek}</b> new this week, <b>{stats.activeThisMonth}</b> active this month, <b>{stats.googleLinked}</b> use Google.</p>}
      <label className="search">Find a user<input type="search" value={q} onChange={e => { setQ(e.target.value); setPage(0) }} placeholder="Username or email" /></label>
      {error && <p className="error" role="alert">{error}</p>}
      {data && (data.items.length ? (
        <div className="scroll"><table>
          <thead><tr><th>User</th><th>Email</th><th>Plan</th><th>Joined</th><th>Last active</th><th>Status</th><th /></tr></thead>
          <tbody>{data.items.map(u => (
            <tr key={u.id}>
              <td>{u.username}{u.role === 'ADMIN' && ' (admin)'}</td><td>{u.email}</td><td>{u.plan === 'PREMIUM' ? 'Premium' : 'Free'}</td>
              <td>{day(u.createdAt)}</td><td>{day(u.lastSeenAt)}</td><td>{u.enabled ? 'Active' : 'Turned off'}</td>
              <td>{u.role !== 'ADMIN' && <button className="plain" onClick={() => toggle(u.id, !u.enabled)}>{u.enabled ? 'Turn off' : 'Turn on'}</button>}</td>
            </tr>))}</tbody>
        </table></div>
      ) : <p>No one matches “{q}”.</p>)}
      {data && data.pages > 1 && <p className="pager"><button className="plain" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button> Page {page + 1} of {data.pages} <button className="plain" disabled={page + 1 >= data.pages} onClick={() => setPage(page + 1)}>Next</button></p>}
    </>
  )
}

const fields: [keyof Omit<AdConfig, 'adsEnabled'>, string, number, number][] = [
  ['actionsBetweenInterstitials', 'Finished actions between ads', 2, 50],
  ['minSecondsBetweenInterstitials', 'Seconds between ads', 60, 86400],
  ['quietSecondsAfterReward', 'Quiet seconds after a rewarded ad', 0, 86400],
  ['maxInterstitialsPerDay', 'Most ads per day', 0, 20],
  ['graceActions', 'First actions with no ad', 0, 50],
  ['minSupportedVersion', 'Oldest supported app version code', 1, 1e9],
]

function Ads() {
  const [cfg, setCfg] = useState<AdConfig>()
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  useEffect(() => { api<AdConfig>('GET', '/config').then(setCfg, e => setError(messageOf(e))) }, [])

  async function save(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault(); setNote(''); setError('')
    try { setCfg(await api<AdConfig>('PUT', '/admin/config', cfg)); setNote('Saved. Apps pick this up the next time they open.') } catch (err) { setError(messageOf(err)) }
  }
  if (!cfg) return error ? <p className="error" role="alert">{error}</p> : null
  return (
    <form className="form" onSubmit={save}>
      <p>These limits apply to full-screen ads between actions. Ads people choose to watch are not affected.</p>
      <label className="check"><input type="checkbox" checked={cfg.adsEnabled} onChange={e => setCfg({ ...cfg, adsEnabled: e.target.checked })} />Show ads between actions</label>
      {fields.map(([k, label, min, max]) => (
        <label key={k}>{label}<input type="number" required min={min} max={max} value={Number.isNaN(cfg[k]) ? '' : cfg[k]} onChange={e => setCfg({ ...cfg, [k]: e.target.valueAsNumber })} /></label>
      ))}
      {error && <p className="error" role="alert">{error}</p>}
      {note && <p role="status">{note}</p>}
      <button className="btn">Save ad pacing</button>
    </form>
  )
}
