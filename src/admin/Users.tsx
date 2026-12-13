import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api, type UserPage } from '../api'
import { ago, day, Face, num, Pager, Trouble, useLoad } from './kit'

const filters: { key: string; label: string; options: [string, string][] }[] = [
  { key: 'status', label: 'Status', options: [['', 'Any status'], ['on', 'Active'], ['off', 'Turned off']] },
  { key: 'plan', label: 'Plan', options: [['', 'Any plan'], ['free', 'Free'], ['premium', 'Premium']] },
  { key: 'method', label: 'Sign-in', options: [['', 'Any sign-in'], ['google', 'Google'], ['password', 'Password']] },
  { key: 'role', label: 'Role', options: [['', 'Anyone'], ['user', 'Users'], ['admin', 'Admins']] },
  { key: 'sort', label: 'Order', options: [['', 'Newest first'], ['oldest', 'Oldest first'], ['active', 'Recently active'], ['name', 'By username']] },
]

/** The filters live in the address, so a filtered list can be bookmarked and the Back button works. */
export default function Users() {
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState(params.get('q') ?? '')
  const set = (key: string, value: string, replace = false) => setParams(p => {
    const n = new URLSearchParams(p)
    if (value) n.set(key, value); else n.delete(key)
    if (key !== 'page') n.delete('page')
    return n
  }, { replace })
  const typed = params.get('q') ?? ''
  useEffect(() => { if (q !== typed) { const t = setTimeout(() => set('q', q, true), 250); return () => clearTimeout(t) } }, [q])
  useEffect(() => { setQ(typed) }, [typed])

  const query = params.toString()
  const { data, error, busy, reload } = useLoad(query, () => api<UserPage>('GET', `/admin/users?${query}`))
  const filtered = [...params.keys()].some(k => k !== 'page' && k !== 'sort')
  return (
    <>
      <header className="head"><h1>Users</h1>{data && <p>{num(data.total)} {filtered ? 'found' : data.total === 1 ? 'account' : 'accounts'}</p>}</header>
      <div className="filters">
        <input type="search" aria-label="Search" placeholder="Name, username or email" value={q} onChange={e => setQ(e.target.value)} />
        {filters.map(f => <select key={f.key} aria-label={f.label} data-set={!!params.get(f.key) || undefined} value={params.get(f.key) ?? ''} onChange={e => set(f.key, e.target.value)}>{f.options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>)}
        {filtered && <button className="plain" onClick={() => { setQ(''); setParams({}) }}>Clear all</button>}
      </div>
      {error ? <Trouble text={error} retry={reload} /> : data && (data.items.length ? (
        <div className="list" aria-busy={busy}>
          <table>
            <thead><tr><th>User</th><th>Sign-in</th><th>Plan</th><th>Joined</th><th>Last active</th><th>Status</th></tr></thead>
            <tbody>{data.items.map(u => (
              <tr key={u.id}>
                <td><Link to={`/admin/users/${u.id}`}><Face name={u.displayName} /><span><b>{u.displayName}{u.role === 'ADMIN' && <em>Admin</em>}</b><small>{u.email}</small></span></Link></td>
                <td data-label="Sign-in">{[u.hasPassword && 'Password', u.googleLinked && 'Google'].filter(Boolean).join(' and ')}</td>
                <td data-label="Plan">{u.plan === 'PREMIUM' ? 'Premium' : 'Free'}</td>
                <td data-label="Joined">{day(u.createdAt)}</td>
                <td data-label="Active">{ago(u.lastSeenAt)}</td>
                <td data-label="Status" className={u.enabled ? 'good' : 'bad'}>{u.enabled ? 'Active' : 'Turned off'}</td>
              </tr>))}
            </tbody>
          </table>
        </div>
      ) : <div className="card none"><p>{filtered ? 'No account matches this search.' : 'No accounts yet.'}</p></div>)}
      {data && !error && <Pager {...data} size={25} go={p => set('page', p ? String(p) : '')} />}
      {!data && !error && <p className="wait">Loading</p>}
    </>
  )
}
