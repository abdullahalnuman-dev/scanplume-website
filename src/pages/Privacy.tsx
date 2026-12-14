import { Link } from 'react-router-dom'
import { Doc, Mail, Meta, Out, PUBLISHER, Table, type Part } from '../Doc'

const parts: Part[] = [
  { id: 'who', title: 'Who we are and what this covers', body: <>
    <p>This policy covers the Scanplume app for Android (package name com.scanplume.app), the website scanplume.site and the Scanplume account service. {PUBLISHER && <>Scanplume is published by {PUBLISHER}. </>}“We” and “us” mean the publisher of Scanplume, which decides how the personal data described here is used.</p>
    <p>For any privacy question or request, write to <Mail subject="Privacy" />.</p>
  </> },
  { id: 'documents', title: 'Your documents', body: <>
    <p>Scanning, cleaning, editing, signing and text recognition run on your phone. <b>Your documents, photos and the text in them are never sent to us.</b> We have no copy and no way to look at them.</p>
    <p>The app keeps the following in its own private storage, which Android closes to other apps:</p>
    <ul>
      <li>Your PDFs, small previews of them, folders and file names.</li>
      <li>The text read from your documents, so you can search it.</li>
      <li>An unfinished scan, so you can go on with it later.</li>
      <li>Your drawn signature, if you save one. It is encrypted with a key held by Android’s secure key store.</li>
      <li>Your settings, and a count of ads shown, so that ads stay within our limits.</li>
    </ul>
    <p>Documents are not encrypted separately inside the app, so protect your phone with a screen lock. The app also has its own lock, which uses Android’s fingerprint, face or screen lock check. We never receive that fingerprint or face data.</p>
    <p>The app keeps itself out of Android’s automatic cloud backup.</p>
    <p>When you export, share or print, the document goes to the app, person or printer you choose. What happens there follows their rules, not ours.</p>
  </> },
  { id: 'collect', title: 'Information that leaves your phone', body: <>
    <p>This table lists everything the app and website send, and everything you can choose to send. What you share or print yourself, and the Listen feature, are covered in their own parts.</p>
    <Table head={['Information', 'When', 'Who receives it', 'Why']} rows={[
      ['Username, email, display name, password', 'If you make an account', 'Us', 'To sign you in and recover your account'],
      ['Your name, email and Google account ID', 'If you sign in with Google', 'Us, from Google', 'To sign you in without a password'],
      ['Date you joined and were last active', 'If you have an account', 'Us', 'To run the service and count active accounts'],
      ['IP address and basic connection details', 'When the app or website contacts our server. The app does this when it opens, to fetch its ad limits', 'Us and our hosting providers', 'To answer the request, limit repeated sign-in attempts and stop attacks'],
      ['Advertising ID and other device IDs, IP address, approximate location worked out from it, use of ads and the app, diagnostics', 'While the app is used and ads are on', 'Google AdMob and its ad partners', 'To show, limit and measure ads, and prevent fraud'],
      ['Device and app details, an ID for this installation, performance and error information', 'When Google’s reading or scanning software is used', 'Google', 'To keep that software working and improve it'],
      ['Copies of your PDFs, with their names, folder names and dates', 'If you turn on Drive backup', 'Your own Google Drive', 'So you can get them back'],
      ['Whatever you write to us', 'If you send an email', 'Us and our email provider', 'To answer you'],
    ]} />
    <p>We do not collect your contacts, precise location, call or message history, or a list of your other apps. We do not use separate analytics or tracking tools, in the app or on this website.</p>
  </> },
  { id: 'account', title: 'Your account', body: <>
    <p>An account is optional. If you make one, we store your username, email address, display name, whether the email is confirmed, your plan, and the two dates in the table above.</p>
    <p>We never store your password itself, only a scrambled (hashed) form that cannot be turned back. If you sign in with Google, we receive your name, email address and Google account ID. We do not receive your Google password, and we do not keep your profile picture.</p>
    <p>To keep you signed in, the app holds a sign-in token, encrypted on your phone. Our server stores only a hash of it. If you ask to reset your password, we email you a code that works for 15 minutes.</p>
  </> },
  { id: 'ads', title: 'Advertising', body: <>
    <p>Scanplume is paid for by ads from Google AdMob. To show and measure them, Google’s software in the app collects the information listed in the table. Depending on your choices and where you live, ads may be personalised, which means they are based on your interests. Your documents and their text are never used for ads or shared with advertisers.</p>
    <p>Where the law requires it, the app asks for your choice before it requests ads. Google and the ad partners you allow are named in that message.</p>
    <h3>Your choices about ads</h3>
    <ul>
      <li>Open <b>Settings, Ad privacy choices</b> in the app to change or withdraw your consent. This appears where such a choice is required.</li>
      <li>Delete or reset your advertising ID in your phone’s settings, usually under Google or Privacy, then Ads.</li>
      <li>Turn off personalised ads for your Google account in <Out to="https://myadcenter.google.com">My Ad Center</Out>.</li>
    </ul>
    <p>You may still see ads after that, but they will be less related to your interests. Google explains <Out to="https://policies.google.com/technologies/partner-sites">how it uses information from apps that use its services</Out> and <Out to="https://policies.google.com/technologies/ads">how it uses data in advertising</Out>.</p>
  </> },
  { id: 'google', title: 'Google software for reading and scanning', body: <>
    <p>The app uses Google ML Kit to read text and codes. If you choose Google’s scanner in Settings, it uses that too. Your images are processed on the phone. Google may receive technical information about how the software performs, such as the phone’s model and Android version, the app’s version, an ID for this installation, speed and errors. Google describes this in its <Out to="https://developers.google.com/ml-kit/android-data-disclosure">ML Kit data disclosure</Out>.</p>
    <p>Reading Chinese, Hindi, Japanese or Korean needs a language file, which Google Play services downloads the first time. Bangla, Arabic, Persian, Russian, Tamil, Thai and Urdu are read by software inside the app that sends nothing.</p>
    <p>When you use Listen, the app passes the text to the speech engine set up on your phone. That engine has its own privacy policy, and some voices may use the internet. Check your phone’s text-to-speech settings if this matters to you.</p>
  </> },
  { id: 'drive', title: 'Google Drive backup', body: <>
    <p>Backup is off until you turn it on. You then pick a Google account and approve access. The app copies your PDFs to a “Scanplume” folder in that Drive, straight from your phone to Google. They do not pass through our server.</p>
    <p>We ask for the narrowest permission Google offers for this, called drive.file. With it the app can see and change only the files it created. It cannot see anything else in your Drive. The app shows the email address of the account you picked, and keeps it only on your phone.</p>
    <p>Moving a document to the Trash in the app does not delete its copy in Drive. You can turn backup off in Settings, delete the folder in Drive, and remove Scanplume’s access in <Out to="https://myaccount.google.com/connections">your Google account</Out>.</p>
    <h3>Our promise about Google user data</h3>
    <p>Scanplume’s use of information received from Google APIs follows the <Out to="https://developers.google.com/terms/api-services-user-data-policy">Google API Services User Data Policy</Out>, including its Limited Use requirements. We use Drive access only to back up and restore your documents, and Google sign-in details only to run your account. We do not sell this information, use it for ads, use it to train artificial intelligence, or let people read it.</p>
  </> },
  { id: 'permissions', title: 'Permissions the app asks for', body: <>
    <Table head={['Permission', 'What it is for']} rows={[
      ['Camera', 'Scanning pages and reading codes. Android asks you first, and you can refuse and use photos instead'],
      ['Internet and network state', 'Ads, sign-in, backup and language downloads'],
      ['Fingerprint or face unlock', 'The app lock, if you turn it on'],
      ['Advertising ID and Android’s ad services', 'Showing and measuring ads'],
      ['Run in the background', 'Finishing a backup or reading the text of a new document'],
    ]} />
    <p>The app does not ask for access to all your files or photos. It opens only what you pick or share with it. It does not ask for your contacts either: when you scan a business card, the app reads it on your phone and opens your contacts app with the details filled in. Nothing is saved until you save it there.</p>
  </> },
  { id: 'share', title: 'Who we share information with', body: <>
    <p>We do not sell your personal information for money. We share it only with:</p>
    <ul>
      <li><b>Companies that run our service for us:</b> Render (server), Supabase (database), Cloudflare (website and network) and Brevo (password reset emails). They may use it only to provide that service.</li>
      <li><b>Google,</b> for ads, sign-in, reading software and backup, as described above. For ads, Google also decides for itself how to use the information, under its <Out to="https://policies.google.com/privacy">privacy policy</Out>.</li>
      <li><b>Authorities or courts,</b> when the law requires it, or when it is needed to protect people or our rights.</li>
      <li><b>A new owner,</b> if Scanplume is ever transferred. We would tell you first, and this policy would go on applying until you are told otherwise.</li>
    </ul>
    <p>Under some laws, such as those of several US states, sending an advertising ID for personalised ads can count as “selling” or “sharing” personal information, even though we receive no money for the data itself. You can opt out with the choices under <a href="#ads">Advertising</a>.</p>
  </> },
  { id: 'retention', title: 'How long information is kept', body: <>
    <Table head={['Information', 'Kept for']} rows={[
      ['Documents and text on your phone', 'Until you delete them. Files in the Trash are deleted after 30 days. Uninstalling the app removes everything in it'],
      ['Account details', 'Until you delete the account'],
      ['Sign-in records', 'Up to 60 days after they were created, then deleted automatically'],
      ['Password reset codes', 'They stop working after 15 minutes. Only a hash is stored, and expired codes are deleted every day'],
      ['Record of changes our administrators make to accounts', 'One year. It holds no names or emails, and its link to your account is removed when the account is deleted'],
      ['IP addresses we use to limit sign-in attempts', 'About one minute, in memory only'],
      ['Technical logs and backups of our providers', 'A limited time set by each provider, then overwritten'],
      ['Emails you send us', 'As long as we need them to help you, and no longer than two years'],
      ['Copies in your Google Drive', 'Until you delete them'],
      ['Information collected by Google for ads', 'As set out in Google’s privacy policy'],
    ]} />
  </> },
  { id: 'delete', title: 'Deleting your information', body: <>
    <p>You can delete your account at any time, in three ways: in the app under Settings, then your account; on the <Link to="/delete-account">account deletion page</Link>; or by writing to <Mail subject="Delete my Scanplume account" /> from the address on the account.</p>
    <p>In the app and on the website, your account record and sign-in records are deleted straight away. Requests by email are finished within 30 days. A copy may stay in our database provider’s backups for a limited time, until it is replaced, and is not used for anything else.</p>
  </> },
  { id: 'rights', title: 'Your rights', body: <>
    <p>Depending on where you live, you may have the right to:</p>
    <ul>
      <li>ask whether we hold information about you, and get a copy of it,</li>
      <li>have wrong information corrected,</li>
      <li>have your information deleted,</li>
      <li>receive it in a form you can take to another service,</li>
      <li>object to our use of it, or ask us to limit that use,</li>
      <li>withdraw consent at any time, without affecting what was done before,</li>
      <li>opt out of the sale or sharing of personal information and of targeted advertising.</li>
    </ul>
    <p>You can delete your account yourself. For anything else, such as a copy or a correction, write to <Mail subject="Privacy request" />. We may ask you to show that the account is yours. We answer within 30 days, at no cost, and will never treat you worse for asking. If you are not satisfied, you can complain to the data protection authority where you live.</p>
    <h3>Legal reasons, for people in the EEA, the UK and Switzerland</h3>
    <ul>
      <li><b>Contract:</b> running the account you asked for.</li>
      <li><b>Consent:</b> personalised ads, access to the camera, and Drive backup. You can withdraw it at any time.</li>
      <li><b>Legitimate interests:</b> keeping the service secure, preventing abuse, and answering your messages.</li>
      <li><b>Legal duty:</b> keeping or giving information when the law demands it.</li>
    </ul>
  </> },
  { id: 'security', title: 'How we protect it', body: <>
    <p>Connections to our server are encrypted with HTTPS. Passwords, sign-in tokens and reset codes are stored only as hashes. Sign-in attempts are limited, and only administrators of Scanplume can see the list of accounts. The sign-in token and your signature are encrypted on the phone.</p>
    <p>No system is perfectly secure. If a breach puts your information at risk, we will tell you and the authorities as the law requires.</p>
  </> },
  { id: 'transfers', title: 'Where information is processed', body: <>
    <p>Our providers and Google work in several countries, so your information may be processed outside your own, including in the United States and the European Union. Where the law requires protection for such transfers, we rely on recognised safeguards, such as the standard contractual clauses in our providers’ terms.</p>
  </> },
  { id: 'website', title: 'This website and cookies', body: <>
    <p>This website shows no ads, uses no analytics and sets no cookies of its own. Cloudflare, which delivers it, may set a cookie that is strictly needed for security.</p>
    <p>The account deletion page loads Google’s sign-in button, and Google may then set its own cookies. If you sign in there, the session is held in memory and ends when you close or reload the page.</p>
  </> },
  { id: 'children', title: 'Children', body: <>
    <p>Scanplume is made for a general audience, not for children under 13. Where the law sets a higher age for agreeing to the use of personal data, such as 16 in some countries, that age applies. We do not knowingly keep accounts of children below it. If you think a child has made one, write to us and we will delete it.</p>
  </> },
  { id: 'changes', title: 'Changes to this policy', body: <>
    <p>When this policy changes, we update the date at the top. If a change affects how we use your information in an important way, we will tell you in the app or by email before it takes effect.</p>
  </> },
  { id: 'contact', title: 'Contact', body: <p>Write to <Mail subject="Privacy" /> about anything in this policy.</p> },
]

export default function Privacy() {
  return (
    <>
      <Meta title="Privacy policy" path="/privacy" text="What Scanplume keeps on your phone, what leaves it, who receives it, how long it is kept and how to delete it." />
      <Doc title="Privacy policy" parts={parts} short={<>
        <h2>The short version</h2>
        <ul>
          <li>Your documents stay on your phone. We never receive them.</li>
          <li>An account is optional. It holds your name, email and sign-in details, and you can delete it at any time.</li>
          <li>Ads pay for the app. Google receives an advertising ID and device details to show them.</li>
          <li>Backup goes to your own Google Drive, only if you turn it on.</li>
        </ul>
      </>} />
    </>
  )
}
