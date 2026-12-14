import { useContext, useEffect, useState, type SubmitEvent } from 'react'
import { api, type AdConfig } from '../api'
import { Frame, Trouble, useLoad, useProblem } from './kit'
import { t, translate, type Phrase } from './lang'

type Field = keyof Omit<AdConfig, 'adsEnabled' | 'minSupportedVersion'>
const fields: { key: Field; label: Phrase; hint: Phrase; unit: Phrase; min: number; max: number }[] = [
  { key: 'actionsBetweenInterstitials', label: 'Finished actions between ads', hint: 'A scan saved or a file exported is one action.', unit: 'actions', min: 2, max: 50 },
  { key: 'minSecondsBetweenInterstitials', label: 'Shortest time between ads', hint: 'However many actions someone finishes.', unit: 'seconds', min: 60, max: 86400 },
  { key: 'quietSecondsAfterReward', label: 'Quiet time after a chosen ad', hint: 'Someone who just watched an ad for a reward is left alone this long.', unit: 'seconds', min: 0, max: 86400 },
  { key: 'maxInterstitialsPerDay', label: 'Most ads in a day', hint: 'For one person.', unit: 'ads', min: 0, max: 20 },
  { key: 'graceActions', label: 'First actions without ads', hint: 'Counted once, from when the app is installed.', unit: 'actions', min: 0, max: 50 },
]
const defaults: Omit<AdConfig, 'minSupportedVersion'> = { adsEnabled: true, actionsBetweenInterstitials: 3, minSecondsBetweenInterstitials: 180, quietSecondsAfterReward: 120, maxInterstitialsPerDay: 8, graceActions: 2 }

/** The same rules as AdPacer in the app, for someone who finishes an action every [gap] seconds. True means an ad follows it. */
function play(c: AdConfig, gap: number, before: number, count: number) {
  let total = before, since = 0, last = -Infinity, shown = 0
  return Array.from({ length: count }, (_, i) => {
    const now = i * gap
    total++; since++
    const ad = c.adsEnabled && total > c.graceActions && since >= c.actionsBetweenInterstitials && shown < c.maxInterstitialsPerDay && now - last >= c.minSecondsBetweenInterstitials
    if (ad) { since = 0; last = now; shown++ }
    return ad
  })
}

function Row({ title, ads }: { title: Phrase; ads: boolean[] }) {
  const n = ads.filter(Boolean).length
  return <div className="play"><h3>{t(title)}</h3><p>{t(!n ? 'No ads in {all} actions' : n === 1 ? '{n} ad in {all} actions' : '{n} ads in {all} actions', { n, all: ads.length })}</p><div aria-hidden="true">{ads.map((ad, i) => <i key={i} data-ad={ad || undefined} />)}</div></div>
}

export default function Ads() {
  const { data: saved, setData: setSaved, error, reload } = useLoad('config', () => api<AdConfig>('GET', '/config'))
  const [cfg, setCfg] = useState<AdConfig>()
  const [gap, setGap] = useState(2)
  const [problemText, setProblemText] = useState('')
  const [busy, setBusy] = useState(false)
  const { say } = useContext(Frame)
  const problem = useProblem()
  useEffect(() => { if (saved) setCfg(saved) }, [saved])
  const dirty = !!cfg && !!saved && (Object.keys(saved) as (keyof AdConfig)[]).some(k => cfg[k] !== saved[k])
  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])
  if (!cfg) return error ? <Trouble text={error} retry={reload} /> : <p className="wait">{t('Loading')}</p>

  async function save(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault(); setProblemText(''); setBusy(true)
    try { setSaved(await api<AdConfig>('PUT', '/admin/config', cfg)); say(t('Saved. Apps pick this up the next time they open.')) } catch (err) { setProblemText(problem(err)) }
    setBusy(false)
  }
  const valid = fields.every(f => Number.isInteger(cfg[f.key]))
  return (
    <>
      <header className="head"><h1>{t('Ads')}</h1></header>
      <p className="intro">{t('How often the app may show a full-screen ad after someone finishes something. Ads people choose to watch for a clean copy or a tool are not affected.')}</p>
      <div className="pair wide">
        <form className="card settings" onSubmit={save}>
          <label className="switch"><span><b>{t('Show full-screen ads')}</b><small>{t('Turn this off to stop them in every app.')}</small></span><input type="checkbox" role="switch" checked={cfg.adsEnabled} onChange={e => setCfg({ ...cfg, adsEnabled: e.target.checked })} /></label>
          {fields.map(f => (
            <label key={f.key}><span><b>{t(f.label)}</b><small>{t(f.hint)}</small></span>
              <span className="amount"><input type="number" inputMode="numeric" required min={f.min} max={f.max} disabled={!cfg.adsEnabled} value={Number.isNaN(cfg[f.key]) ? '' : cfg[f.key]} onChange={e => setCfg({ ...cfg, [f.key]: e.target.valueAsNumber })} />{t(f.unit)}</span></label>
          ))}
          {problemText && <p className="error" role="alert">{translate(problemText)}</p>}
          <div className="row">
            <button className="btn" disabled={!dirty || busy}>{t('Save changes')}</button>
            {dirty && <button type="button" className="btn quiet" onClick={() => setCfg(saved)}>{t('Discard')}</button>}
            <button type="button" className="plain" onClick={() => setCfg({ ...cfg, ...defaults })}>{t('Use the standard values')}</button>
          </div>
        </form>
        <section className="card preview">
          <h2>{t('What people would see')}</h2>
          <label>{gap === 1 ? t('Someone finishes something every minute') : t('Someone finishes something every {n} minutes', { n: gap })}<input type="range" min="1" max="10" value={gap} onChange={e => setGap(Number(e.target.value))} /></label>
          {valid ? <><Row title="Just installed" ads={play(cfg, gap * 60, 0, 18)} /><Row title="Uses it every day" ads={play(cfg, gap * 60, 1000, 18)} /></> : <p className="hint">{t('Fill in every number to see this.')}</p>}
          <p className="key"><i />{t('Finished action')} <i data-ad />{t('Followed by an ad')}</p>
          <p className="hint">{dirty && t('These are the values you have not saved yet.')} {t('Worked out with the app’s own rules. Fewer ads appear when Google has none to show.')}</p>
        </section>
      </div>
    </>
  )
}
