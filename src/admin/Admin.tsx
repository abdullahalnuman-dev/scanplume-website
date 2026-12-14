import { useCallback, useEffect, useRef, useState } from 'react'
import { NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { getSession, signOut } from '../api'
import { Meta } from '../Doc'
import SignIn from '../SignIn'
import Account from './Account'
import Activity from './Activity'
import Ads from './Ads'
import { Frame } from './kit'
import { PickLang, savedLang, saveLang, setLang, t, translate, type Lang } from './lang'
import Overview from './Overview'
import UserPage from './UserPage'
import Users from './Users'
import './admin.css'

const icons = {
  Overview: 'M4 13h6V4H4zm0 7h6v-4H4zm10 0h6v-9h-6zm0-16v4h6V4z',
  Users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7m0 2c-3.3 0-7 1.6-7 4.4V20h14v-2.6C16 14.6 12.3 13 9 13m7.5-2a3 3 0 1 0-1.7-5.5 5.5 5.5 0 0 1 0 5 3 3 0 0 0 1.7.5m.8 2.200c1 .9 1.7 2.2 1.7 4.200V20h4v-2.600c0-2.2-2.9-3.7-5.7-4.2',
  Ads: 'M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1m6 3.500v7l6-3.500z',
  Activity: 'M12 4a8 8 0 1 0 8 8h-2a6 6 0 1 1-6-6zm-1 4v5l4.2 2.5 1-1.600L13 12V8zm4-4v2h3v3h2V4z',
  Account: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8m0 2c-3.7 0-8 1.8-8 4.500V20h16v-1.500c0-2.7-4.3-4.5-8-4.5',
}
const pages: [keyof typeof icons, string][] = [['Overview', '/admin'], ['Users', '/admin/users'], ['Ads', '/admin/ads'], ['Activity', '/admin/activity'], ['Account', '/admin/account']]

export default function Admin() {
  const [role, setRole] = useState(getSession()?.user.role)
  const [lang, pick] = useState<Lang>(savedLang)
  setLang(lang)
  const choose = (l: Lang) => { saveLang(l); pick(l) }
  const [why, setWhy] = useState('')
  const [toast, setToast] = useState('')
  const timer = useRef(0)
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }) }, [pathname])

  useEffect(() => { document.documentElement.lang = lang; return () => { document.documentElement.lang = 'en' } }, [lang])

  const say = useCallback((text: string) => { setToast(text); clearTimeout(timer.current); timer.current = window.setTimeout(() => setToast(''), 5000) }, [])
  const ended = useCallback((reason: string) => { void signOut(); setRole(undefined); setWhy(reason) }, [])
  const leave = () => ended('')

  if (role !== 'ADMIN') return (
    <section className="gate">
      <Meta title={t('Admin')} />
      <img src="/icon.svg" alt="" width="56" height="56" />
      {role ? <><h1>{t('This account is not an admin')}</h1><p>{t('Ask an admin to give it access, or use another account.')}</p><button className="btn" onClick={leave}>{t('Sign in as someone else')}</button></>
        : <><h1>{t('Scanplume admin')}</h1>{why && <p role="status">{translate(why)}</p>}<SignIn t={translate} locale={lang} onDone={s => { setWhy(''); setRole(s.user.role) }} /></>}
      <PickLang now={lang} pick={choose} />
    </section>
  )
  return (
    <Frame value={{ say, ended }}>
      <div className="admin">
        <Meta title={t('Admin')} />
        <aside>
          <span className="brand"><img src="/icon.svg" alt="" width="34" height="34" />Scanplume</span>
          <nav aria-label={t('Admin')}>{pages.map(([name, to]) => <NavLink key={name} to={to} end={to === '/admin'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons[name]} /></svg>{t(name)}</NavLink>)}</nav>
          <PickLang now={lang} pick={choose} />
          <button className="leave-now" onClick={leave}>{t('Sign out')}</button>
        </aside>
        <main>
          <Routes>
            <Route index element={<Overview />} />
            <Route path="users" element={<Users />} />
            <Route path="users/:id" element={<UserPage />} />
            <Route path="ads" element={<Ads />} />
            <Route path="activity" element={<Activity />} />
            <Route path="account" element={<Account leave={leave} language={<PickLang now={lang} pick={choose} />} />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </main>
        <div className="toast" role="status">{toast && <p>{toast}</p>}</div>
      </div>
    </Frame>
  )
}
