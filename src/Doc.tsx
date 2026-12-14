import { useEffect, type ReactNode } from 'react'
import { SUPPORT_EMAIL } from './api'

/** Change this whenever the privacy policy or the terms change. */
export const UPDATED = '14 December 2026'

/** Optional, set at build time. The policies name them when they are filled in. */
export const PUBLISHER: string = import.meta.env.VITE_PUBLISHER_NAME ?? ''
export const LAW: string = import.meta.env.VITE_LAW_COUNTRY ?? ''

export const Mail = ({ subject }: { subject?: string }) =>
  <a href={`mailto:${SUPPORT_EMAIL}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`}>{SUPPORT_EMAIL}</a>

export const Out = ({ to, children }: { to: string; children: ReactNode }) => <a href={to} rel="noreferrer">{children}</a>

/** Sets the tab title, and the description and address that search engines read. */
export function Meta({ title, text, path }: { title?: string; text?: string; path?: string }) {
  useEffect(() => {
    document.title = title ? `${title} | Scanplume` : 'Scanplume: document scanner and PDF tools for Android'
    const set = (q: string, name: string, v?: string) => { if (v) document.querySelector(q)?.setAttribute(name, v) }
    set('meta[name=description]', 'content', text)
    set('link[rel=canonical]', 'href', path && `https://scanplume.site${path}`)
  }, [title, text, path])
  return null
}

export interface Part { id: string; title: string; body: ReactNode }

/** A long document: the short version first, a list of parts beside it, then the parts. */
export function Doc({ title, short, parts }: { title: string; short: ReactNode; parts: Part[] }) {
  return (
    <article className="doc wrap">
      <header>
        <h1>{title}</h1>
        <p>In effect from {UPDATED}</p>
      </header>
      <details className="contents" open={window.innerWidth > 960}>
        <summary>On this page</summary>
        <ol>{parts.map(p => <li key={p.id}><a href={`#${p.id}`}>{p.title}</a></li>)}</ol>
      </details>
      <div className="text">
        <section className="short" aria-label="The short version">{short}</section>
        {parts.map((p, i) => <section key={p.id} id={p.id}><h2>{i + 1}. {p.title}</h2>{p.body}</section>)}
      </div>
    </article>
  )
}

/** On a phone each row becomes a small block, so nothing has to be scrolled sideways. */
export function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <table className="facts">
      <thead><tr>{head.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => j ? <td key={j} data-label={head[j]}>{c}</td> : <th key={j} scope="row">{c}</th>)}</tr>)}</tbody>
    </table>
  )
}
