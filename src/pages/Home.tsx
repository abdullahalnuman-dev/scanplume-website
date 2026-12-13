import { Link } from 'react-router-dom'

const PLAY = import.meta.env.VITE_PLAY_URL as string | undefined
const tools: [string, string][] = [
  ['Scan', 'Finds the edges, straightens the page, and takes the next one when you turn it.'],
  ['Read the text', 'Copies text out of scans in Bangla and English, then lets you search for it.'],
  ['Merge, split, reorder', 'Put pages together, take them apart, or drag them into the right order.'],
  ['Make it smaller', 'Shrink a PDF to fit an upload limit.'],
  ['Lock it', 'Add a password to a PDF, or a fingerprint lock to the whole app.'],
  ['Back it up', 'Copy your PDFs to your own Google Drive, and nowhere else.'],
]

export default function Home() {
  return (
    <>
      <section className="hero wrap">
        <div>
          <h1>Your paperwork, flat and findable</h1>
          <p className="lead">Scanplume turns paper into clean PDFs on your Android phone. It works offline, reads Bangla and English, and never asks you to make an account.</p>
          {PLAY ? <a className="btn marker" href={PLAY}>Get it on Google Play</a> : <p className="soon">Coming soon to Google Play</p>}
        </div>
        <div className="desk" aria-hidden="true">
          <div className="paper">
            <b>বই ঘর</b><span>12 March 2026</span><hr />
            <p><span>খাতা, ২টি</span><span>৳ 120</span></p>
            <p><span>Gel pen, blue</span><span>৳ 45</span></p>
            <p><span>অভিধান</span><span>৳ 380</span></p>
            <hr /><p className="sum"><span>মোট</span><span>৳ 545</span></p>
            <i className="sweep" />
          </div>
        </div>
      </section>
      <section className="wrap tools">
        <h2>Everything happens on the phone</h2>
        <dl>{tools.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
      </section>
      <section className="deal">
        <div className="wrap">
          <h2>How it stays free</h2>
          <div className="two">
            <div className="sheet"><h3>Clean copy</h3><p>Watch one ad, get a PDF with nothing added to it.</p></div>
            <div className="sheet"><h3>With our mark</h3><p>Skip that ad. A small line in the corner says where it was scanned.</p><img src="/mark.svg" alt="" width="18" /> <small>Scanned with Scanplume</small></div>
          </div>
          <p>You choose each time you export. There are never ads before a scan or while you read.</p>
        </div>
      </section>
      <section className="wrap closing">
        <h2>We cannot see your documents</h2>
        <p>They are not sent to us. An account is optional, and holds only your name, email and settings. <Link to="/privacy">Read the privacy policy</Link></p>
      </section>
    </>
  )
}
