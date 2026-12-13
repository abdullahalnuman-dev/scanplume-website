import { useContext, useEffect, useState, type SubmitEvent } from 'react'
import { api, type AdConfig } from '../api'
import { Frame, Trouble, useLoad, useProblem } from './kit'

type Field = keyof Omit<AdConfig, 'adsEnabled' | 'minSupportedVersion'>
const fields: { key: Field; label: string; hint: string; unit: string; min: number; max: number }[] = [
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

function Row({ title, ads }: { title: string; ads: boolean[] }) {
  const n = ads.filter(Boolean).length
  return <div className="play"><h3>{title}</h3><p>{n ? `${n} ${n === 1 ? 'ad' : 'ads'} in ${ads.length} actions` : `No ads in ${ads.length} actions`}</p><div aria-hidden="true">{ads.map((ad, i) => <i key={i} data-ad={ad || undefined} />)}</div></div>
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
  if (!cfg) return error ? <Trouble text={error} retry={reload} /> : <p className="wait">Loading</p>

  async function save(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault(); setProblemText(''); setBusy(true)
    try { setSaved(await api<AdConfig>('PUT', '/admin/config', cfg)); say('Saved. Apps pick this up the next time they open.') } catch (err) { setProblemText(problem(err)) }
    setBusy(false)
  }
  const valid = fields.every(f => Number.isInteger(cfg[f.key]))
  return (
    <>
      <header className="head"><h1>Ads</h1></header>
      <p className="intro">How often the app may show a full-screen ad after someone finishes something. Ads people choose to watch for a clean copy or a tool are not affected.</p>
      <div className="pair wide">
        <form className="card settings" onSubmit={save}>
          <label className="switch"><span><b>Show full-screen ads</b><small>Turn this off to stop them in every app.</small></span><input type="checkbox" role="switch" checked={cfg.adsEnabled} onChange={e => setCfg({ ...cfg, adsEnabled: e.target.checked })} /></label>
          {fields.map(f => (
            <label key={f.key}><span><b>{f.label}</b><small>{f.hint}</small></span>
              <span className="amount"><input type="number" inputMode="numeric" required min={f.min} max={f.max} disabled={!cfg.adsEnabled} value={Number.isNaN(cfg[f.key]) ? '' : cfg[f.key]} onChange={e => setCfg({ ...cfg, [f.key]: e.target.valueAsNumber })} />{f.unit}</span></label>
          ))}
          {problemText && <p className="error" role="alert">{problemText}</p>}
          <div className="row">
            <button className="btn" disabled={!dirty || busy}>Save changes</button>
            {dirty && <button type="button" className="btn quiet" onClick={() => setCfg(saved)}>Discard</button>}
            <button type="button" className="plain" onClick={() => setCfg({ ...cfg, ...defaults })}>Use the standard values</button>
          </div>
        </form>
        <section className="card preview">
          <h2>What people would see</h2>
          <label>Someone finishes something every {gap === 1 ? 'minute' : `${gap} minutes`}<input type="range" min="1" max="10" value={gap} onChange={e => setGap(Number(e.target.value))} /></label>
          {valid ? <><Row title="Just installed" ads={play(cfg, gap * 60, 0, 18)} /><Row title="Uses it every day" ads={play(cfg, gap * 60, 1000, 18)} /></> : <p className="hint">Fill in every number to see this.</p>}
          <p className="key"><i />Finished action <i data-ad />Followed by an ad</p>
          <p className="hint">Worked out with the app’s own rules{dirty ? ', from the values you have not saved yet' : ''}. Fewer ads appear when Google has none to show.</p>
        </section>
      </div>
    </>
  )
}
