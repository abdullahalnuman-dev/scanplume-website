import { Link } from 'react-router-dom'
import { SUPPORT_EMAIL } from '../api'

const mail = <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>

export function Privacy() {
  return (
    <article className="wrap prose">
      <h1>Privacy policy</h1>
      <p>Last updated 13 December 2026. This covers the Scanplume Android app and this website.</p>
      <h2>Your documents</h2>
      <p>Scanning, text recognition and PDF editing happen on your phone. Your documents and the text in them are not sent to us.</p>
      <p>If you turn on Google Drive backup, the app copies your PDFs to a folder in the Drive account you pick. The app can only see files it created there. The copy goes straight from your phone to Google.</p>
      <h2>Your account, if you make one</h2>
      <p>We store your username, email, display name, a scrambled (hashed) password or your Google account ID, when you joined, and when you were last active. We use these to sign you in and help you recover the account.</p>
      <h2>Ads</h2>
      <p>The app shows ads from Google AdMob. Google may collect your device's advertising ID, IP address, approximate location and how you interact with ads. Where the law requires it, the app asks for your choice first, and you can change it in Settings. See <a href="https://policies.google.com/technologies/partner-sites">how Google uses this data</a>.</p>
      <h2>Google components</h2>
      <p>The scanner and text recognition use Google ML Kit. It processes images on the phone, and may send Google technical data such as performance and device details.</p>
      <h2>Permissions</h2>
      <p>The app uses the internet for ads, sign-in and backup, and notifications if you allow them. It opens only the files you pick. It asks for the camera only when you read a code or use the simple camera, and those pictures stay on your phone.</p>
      <h2>Your signature</h2>
      <p>If you draw a signature, the app keeps it encrypted on your phone so you can use it again. It is not sent to us, and you can remove it at any time.</p>
      <h2>Deleting your data</h2>
      <p>Uninstalling the app removes the documents stored in it. You can <Link to="/delete-account">delete your account</Link> in the app or on this site. That removes your account record straight away. Files in your own Google Drive stay there until you delete them.</p>
      <h2>Children</h2>
      <p>Scanplume is not aimed at children under 13.</p>
      <h2>Contact</h2>
      <p>Write to {mail}.</p>
    </article>
  )
}

export function Terms() {
  return (
    <article className="wrap prose">
      <h1>Terms of use</h1>
      <p>Last updated 13 December 2026. By using Scanplume you agree to these terms.</p>
      <h2>Your files are yours</h2>
      <p>You keep all rights to your documents. You are responsible for having the right to copy or change them. Only remove a password from a file that is yours or that you are allowed to open.</p>
      <h2>Keep your own copies</h2>
      <p>Documents live on your phone. If you lose the phone without a backup, we cannot recover them. Check important scans before throwing away the paper.</p>
      <h2>Ads and exports</h2>
      <p>The app is paid for by ads. Some features ask you to watch an ad first, and always tell you what you get for it.</p>
      <h2>Text recognition</h2>
      <p>Recognised text can contain mistakes. Check names, numbers and dates before relying on them.</p>
      <h2>Your account</h2>
      <p>Keep your password private. We may turn off accounts that are used to attack or abuse the service.</p>
      <h2>No warranty</h2>
      <p>The app is provided as it is. As far as the law allows, we are not liable for lost files or losses that come from using it.</p>
      <h2>Contact</h2>
      <p>Write to {mail}.</p>
    </article>
  )
}
