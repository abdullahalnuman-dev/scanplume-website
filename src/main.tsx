import { lazy, StrictMode, Suspense, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { SUPPORT_EMAIL } from './api'
import { Meta } from './Doc'
import DeleteAccount from './pages/DeleteAccount'
import Home from './pages/Home'
import Privacy from './pages/Privacy'
import Terms from './pages/Terms'
import './styles.css'

const Admin = lazy(() => import('./admin/Admin'))

function Site() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1))
    if (target) target.scrollIntoView()
    else window.scrollTo({ top: 0, behavior: 'instant' }) // a new page starts at its top, without gliding there
  }, [pathname, hash])
  return (
    <>
      <a className="skip" href="#main">Skip to the content</a>
      <header className="top wrap">
        <Link to="/" className="brand"><img src="/mark.svg" alt="" width="38" height="38" />Scanplume</Link>
        <nav aria-label="Main"><Link to="/#tools">Tools</Link><Link to="/#languages">Languages</Link><Link to="/#privacy">Privacy</Link><Link to="/#questions">Questions</Link></nav>
      </header>
      <main id="main"><Outlet /></main>
      <footer className="foot">
        <div className="wrap">
          <div><Link to="/" className="brand"><img src="/mark.svg" alt="" width="38" height="38" />Scanplume</Link><p>A document scanner and PDF toolkit for Android.</p></div>
          <nav aria-label="App"><b>The app</b><Link to="/#tools">Tools</Link><Link to="/#languages">Languages</Link><Link to="/#questions">Questions</Link></nav>
          <nav aria-label="Legal"><b>Your rights</b><Link to="/privacy">Privacy policy</Link><Link to="/terms">Terms of use</Link><Link to="/delete-account">Delete your account</Link></nav>
          <nav aria-label="Contact"><b>Contact</b><a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></nav>
        </div>
      </footer>
    </>
  )
}

const NotFound = () => (
  <section className="wrap plain-page">
    <Meta title="Page not found" />
    <h1>This page does not exist</h1>
    <p>The address may have a typing mistake, or the page has moved.</p>
    <Link className="btn" to="/">Go to the home page</Link>
  </section>
)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<Site />}>
          <Route index element={<Home />} />
          <Route path="privacy" element={<Privacy />} />
          <Route path="terms" element={<Terms />} />
          <Route path="delete-account" element={<DeleteAccount />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="admin/*" element={<Suspense fallback={null}><Admin /></Suspense>} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
