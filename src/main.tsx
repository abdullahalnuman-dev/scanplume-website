import { lazy, StrictMode, Suspense, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { SUPPORT_EMAIL } from './api'
import DeleteAccount from './pages/DeleteAccount'
import Home from './pages/Home'
import { Privacy, Terms } from './pages/Legal'
import './styles.css'

const Admin = lazy(() => import('./admin/Admin'))

function Site() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return (
    <>
      <header className="top wrap">
        <Link to="/" className="brand"><img src="/mark.svg" alt="" width="36" height="36" />Scanplume</Link>
        <nav><Link to="/privacy">Privacy</Link><a href={`mailto:${SUPPORT_EMAIL}`}>Support</a></nav>
      </header>
      <main><Outlet /></main>
      <footer className="foot wrap">
        <span>Scanplume</span>
        <nav><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><Link to="/delete-account">Delete your account</Link></nav>
      </footer>
    </>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<Site />}>
          <Route index element={<Home />} />
          <Route path="privacy" element={<Privacy />} />
          <Route path="terms" element={<Terms />} />
          <Route path="delete-account" element={<DeleteAccount />} />
          <Route path="*" element={<section className="wrap prose"><h1>This page does not exist</h1><p><Link to="/">Go to the home page</Link></p></section>} />
        </Route>
        <Route path="admin" element={<Suspense fallback={null}><Admin /></Suspense>} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
