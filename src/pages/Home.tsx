import { useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { Mail, Meta } from '../Doc'

const PLAY = import.meta.env.VITE_PLAY_URL as string | undefined
const Get = () => PLAY
  ? <a className="btn marker" href={PLAY}>Get it on Google Play</a>
  : <p className="soon">Coming soon to Google Play</p>

/** A photo of a receipt on one side of the line, and what the app saved from it on the other. */
function BeforeAfter() {
  const [at, setAt] = useState<number>()
  return (
    <figure className="compare" data-touched={at !== undefined || undefined} style={{ '--at': `${at ?? 46}%` } as CSSProperties}>
      <div className="view">
        <img src="/img/before.webp" alt="A photo of a creased receipt lying crooked on a wooden table, half in shadow" width="1120" height="1400" fetchPriority="high" />
        <div className="after"><img src="/img/after.webp" alt="The same receipt saved by Scanplume: straight, white and easy to read" width="976" height="1380" /></div>
        <i className="line" />
        <input type="range" min="0" max="100" value={at ?? 46} onChange={e => setAt(Number(e.target.value))} aria-label="Compare the photo with the scan" />
      </div>
      <figcaption>Drag the line. Left is the photo, right is the page Scanplume saved.</figcaption>
    </figure>
  )
}

const Phone = ({ shot, alt }: { shot: string; alt: string }) =>
  <div className="phone"><img src={`/img/${shot}.webp`} alt={alt} loading="lazy" /></div>

const steps = [
  { shot: 'edges', title: 'It finds the page', text: 'Hold the phone over the paper. Automatic mode waits until the page is whole, still and in focus, then takes the photo for you.', alt: 'The app has marked the four corners of a receipt in a photo' },
  { shot: 'check', title: 'It cleans the page', text: 'Shadows go and the print gets darker. Blurry pages are pointed out, so you can scan them again while the paper is still there.', alt: 'The same receipt, flat and white, with four looks to choose from' },
  { shot: 'export', title: 'You send it', text: 'Save the PDF to the phone, share it or print it. Every page stays in your library, where you can search the words inside.', alt: 'The export sheet with Save, Share and Print' },
]

const groups: { tint: string; title: string; items: [string, string, boolean?][] }[] = [
  { tint: 'iris', title: 'Make something', items: [['Photos to PDF', 'pictures you already have, in one file'], ['ID card', 'both sides on one page'], ['Form photo', 'the exact size and KB limit a form asks for'], ['QR code', 'for a link, Wi-Fi or contact'], ['Book pages', 'two pages in one photo, cut apart and straightened'], ['Business card', 'saved as a contact']] },
  { tint: 'coral', title: 'Change a PDF', items: [['Sign and mark up', 'signature, pen, highlighter, notes'], ['Fill in a form', 'type into the boxes of a PDF form'], ['Change text', 'correct a line in a typed PDF'], ['Arrange', 'move, turn, delete or split out pages'], ['Merge', 'several PDFs into one'], ['Make smaller', 'to fit an upload limit'], ['Watermark', 'your own words across the page', true], ['Page numbers', 'at the bottom of each page', true]] },
  { tint: 'teal', title: 'Use the words', items: [['Read the text', 'copy it, search it or listen to it'], ['Searchable PDF', 'find words in any PDF app', true], ['Read a code', 'QR codes and barcodes'], ['PDF to images', 'each page as a picture', true]] },
  { tint: 'violet', title: 'Keep it safe', items: [['Hide private details', 'black out numbers, names or faces for good'], ['Add a password', 'a locked copy of a PDF', true], ['Remove a password', 'if you know it'], ['App lock', 'open Scanplume with your fingerprint or face'], ['Drive backup', 'to your own Google Drive, if you turn it on']] },
]

const languages: [string, string][] = [
  ['en', 'English'], ['bn', 'বাংলা'], ['hi', 'हिन्दी'], ['ar', 'العربية'], ['ur', 'اردو'], ['fa', 'فارسی'], ['zh-Hans', '简体中文'], ['zh-Hant', '繁體中文'], ['ja', '日本語'], ['ko', '한국어'],
  ['es', 'Español'], ['pt', 'Português'], ['fr', 'Français'], ['de', 'Deutsch'], ['it', 'Italiano'], ['ru', 'Русский'], ['tr', 'Türkçe'], ['id', 'Indonesia'], ['ms', 'Melayu'], ['vi', 'Tiếng Việt'], ['th', 'ไทย'], ['ta', 'தமிழ்'],
]

const questions: [string, React.ReactNode][] = [
  ['Does it work without the internet?', 'Yes. Scanning, editing, signing and reading text all run on the phone. Reading Chinese, Hindi, Japanese or Korean needs one small download the first time. Ads, sign-in and backup need a connection.'],
  ['Do I need an account?', 'No. Every tool works without one. An account is optional and never holds your documents.'],
  ['What does it cost?', 'Nothing. The app is paid for by ads. A few extras, marked with a yellow play badge, ask you to watch one short ad first. You always see that before you tap. Now and then a full-screen ad may also appear after you finish something.'],
  ['What happens if I lose my phone?', 'Documents live only on the phone unless you turn on backup. With Google Drive backup on, you can bring them back on a new phone.'],
  ['Can it read handwriting?', 'It is made for printed text. Handwriting may come out wrong, so check it before you rely on it.'],
  ['Which phones does it run on?', 'Android 8.0 and newer, on phones and tablets. There is no iPhone version.'],
  ['How do I get help?', <>Write to <Mail />. Say which phone you have and what you were trying to do. Please do not attach private documents.</>],
]

export default function Home() {
  return (
    <>
      <Meta path="/" text="Scan paper with your Android phone and get a straight, clean PDF. Sign, merge, shrink and read text in 22 languages. Your documents stay on your phone, and no account is needed." />
      <section className="hero">
        <div className="wrap">
          <div>
            <h1>Paper in, PDF out</h1>
            <p className="lead">Scanplume turns a crooked photo of a page into a straight, clean PDF. It works on your Android phone, without an account, and your documents stay there.</p>
            <Get />
          </div>
          <BeforeAfter />
        </div>
      </section>

      <section className="steps wrap">
        <h2>From the table to a PDF</h2>
        <ol>{steps.map(s => <li key={s.shot}><div><h3>{s.title}</h3><p>{s.text}</p></div><Phone shot={s.shot} alt={s.alt} /></li>)}</ol>
      </section>

      <section className="tools wrap" id="tools">
        <div className="side"><h2>The rest of the paperwork, too</h2><p>Every tool is in the one app. The yellow badge means it costs one short ad.</p><Phone shot="tools" alt="The Tools screen of the app" /></div>
        <div className="groups">{groups.map(g => (
          <section key={g.title} data-tint={g.tint}>
            <h3>{g.title}</h3>
            <dl>{g.items.map(([name, what, ad]) => <div key={name}><dt>{name}{ad && <i className="ad" role="img" aria-label="Costs one ad" />}</dt><dd>{what}</dd></div>)}</dl>
          </section>))}
        </div>
      </section>

      <section className="langs" id="languages">
        <div className="wrap">
          <div>
            <h2>Speaks 22 languages, and reads them</h2>
            <ul>{languages.map(([code, name]) => <li key={code} lang={code}>{name}</li>)}</ul>
            <p>Use the app in any of these, and copy printed text out of scans in all of them. No recognition is perfect, so check names and numbers.</p>
          </div>
          <div className="fan"><Phone shot="ar" alt="The home screen in Arabic, laid out from right to left" /><Phone shot="ja" alt="The home screen in Japanese" /><Phone shot="hi" alt="The home screen in Hindi" /></div>
        </div>
      </section>

      <section className="keep wrap" id="privacy">
        <h2>We never receive your documents</h2>
        <div className="sides">
          <div><h3>Stays on your phone</h3><ul><li>Your scans, photos and PDFs</li><li>The text read from them</li><li>Your signature, stored encrypted</li><li>Your folders and settings</li></ul></div>
          <div><h3>Leaves it, and why</h3><dl>
            <div><dt>Copies of your PDFs</dt><dd>go to your own Google Drive, only if you turn on backup</dd></div>
            <div><dt>Your name and email</dt><dd>come to us, only if you make an account</dd></div>
            <div><dt>An advertising ID and device details</dt><dd>go to Google, to show and measure ads</dd></div>
            <div><dt>Technical details, not pictures</dt><dd>may go to Google, whose software helps read text and codes</dd></div>
          </dl></div>
        </div>
        <p>The full list, with your choices, is in the <Link to="/privacy">privacy policy</Link>.</p>
      </section>

      <section className="free wrap">
        <div className="say"><h2>How it stays free</h2><p>You choose each time you export. There is never an ad before a scan or while you read.</p></div>
        <div className="copy"><img src="/img/after.webp" alt="" width="976" height="1380" loading="lazy" /><div><h3>Clean copy</h3><p>Watch one ad. Nothing is added to your pages.</p></div></div>
        <div className="copy"><span><img src="/img/after.webp" alt="" width="976" height="1380" loading="lazy" /><small><img src="/mark.svg" alt="" width="14" height="14" />Scanned with Scanplume</small></span><div><h3>With a small mark</h3><p>No ad to unlock it. One line in the corner says where it was scanned.</p></div></div>
      </section>

      <section className="faq wrap" id="questions">
        <h2>Questions</h2>
        <div>{questions.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
      </section>
    </>
  )
}
