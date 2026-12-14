import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api, type UserPage } from '../api'
import { Face, Pager, Trouble, useLoad } from './kit'
import { ago, day, t, type Phrase } from './lang'

const filters: { key: string; label: Phrase; options: [string, Phrase][] }[] = [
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
  useEffect(() => { if (q !== typed) { const wait = setTimeout(() => set('q', q, true), 250); return () => clearTimeout(wait) } }, [q])
  useEffect(() => { setQ(typed) }, [typed])

  const query = params.toString()
  const { data, error, busy, reload } = useLoad(query, () => api<UserPage>('GET', `/admin/users?${query}`))
  const filtered = [...params.keys()].some(k => k !== 'page' && k !== 'sort')
  return (
    <>
      <header className="head"><h1>{t('Users')}</h1>{data && <p>{t(filtered ? '{n} found' : data.total === 1 ? '{n} account' : '{n} accounts', { n: data.total })}</p>}</header>
      <div className="filters">
        <input type="search" aria-label={t('Search')} placeholder={t('Name, username or email')} value={q} onChange={e => setQ(e.target.value)} />
        {filters.map(f => <select key={f.key} aria-label={t(f.label)} data-set={!!params.get(f.key) || undefined} value={params.get(f.key) ?? ''} onChange={e => set(f.key, e.target.value)}>{f.options.map(([v, name]) => <option key={v} value={v}>{t(name)}</option>)}</select>)}
        {filtered && <button className="plain" onClick={() => { setQ(''); setParams({}) }}>{t('Clear all')}</button>}
      </div>
      {error ? <Trouble text={error} retry={reload} /> : data && (data.items.length ? (
        <div className="list" aria-busy={busy}>
          <table>
            <thead><tr>{(['User', 'Sign-in', 'Plan', 'Joined', 'Last active', 'Status'] as const).map(h => <th key={h}>{t(h)}</th>)}</tr></thead>
            <tbody>{data.items.map(u => (
              <tr key={u.id}>
                <td><Link to={`/admin/users/${u.id}`}><Face name={u.displayName} /><span><b>{u.displayName}{u.role === 'ADMIN' && <em>{t('Admin')}</em>}</b><small>{u.email}</small></span></Link></td>
                <td data-label={t('Sign-in')}>{u.hasPassword && u.googleLinked ? t('Password and Google') : u.googleLinked ? t('Google') : u.hasPassword && t('Password')}</td>
                <td data-label={t('Plan')}>{t(u.plan === 'PREMIUM' ? 'Premium' : 'Free')}</td>
                <td data-label={t('Joined')}>{day(u.createdAt)}</td>
                <td data-label={t('Active')}>{ago(u.lastSeenAt)}</td>
                <td data-label={t('Status')} className={u.enabled ? 'good' : 'bad'}>{t(u.enabled ? 'Active' : 'Turned off')}</td>
              </tr>))}
            </tbody>
          </table>
        </div>
      ) : <div className="card none"><p>{t(filtered ? 'No account matches this search.' : 'No accounts yet.')}</p></div>)}
      {data && !error && <Pager {...data} size={25} go={p => set('page', p ? String(p) : '')} />}
      {!data && !error && <p className="wait">{t('Loading')}</p>}
    </>
  )
}
