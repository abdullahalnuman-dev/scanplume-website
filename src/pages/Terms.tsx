import { Link } from 'react-router-dom'
import { Doc, LAW, Mail, Meta, PUBLISHER, type Part } from '../Doc'

const parts: Part[] = [
  { id: 'agree', title: 'These terms', body: <>
    <p>These terms are an agreement between you and the publisher of Scanplume{PUBLISHER && <>, {PUBLISHER}</>} (“we”, “us”). They cover the Scanplume app for Android, the website scanplume.site and the Scanplume account. By using them you accept these terms. If you do not accept them, please do not use Scanplume.</p>
    <p>Our <Link to="/privacy">privacy policy</Link> explains how information about you is handled.</p>
  </> },
  { id: 'age', title: 'Who can use Scanplume', body: <p>You must be at least 13, or the age at which you can agree to the use of your personal data where you live, if that is higher. If you are not yet an adult, a parent or guardian must agree to these terms for you. If you use Scanplume for an organisation, you confirm that you may accept these terms for it.</p> },
  { id: 'licence', title: 'What you may do with the app', body: <>
    <p>We give you a personal, non-exclusive, non-transferable right to install and use Scanplume on your devices, for private or work use. We can end that right if you break these terms.</p>
    <p>You may not sell or rent the app, pass off a changed copy as Scanplume, or try to get around its ads, limits or security. Nothing here takes away rights that the law or an open-source licence gives you.</p>
  </> },
  { id: 'files', title: 'Your documents belong to you', body: <>
    <p>You keep all rights to everything you scan, open or make with Scanplume. We claim none, and we never receive your documents.</p>
    <p>You are responsible for having the right to copy, change and share them. Scan other people’s papers only when you are allowed to, and take special care with identity documents.</p>
  </> },
  { id: 'use', title: 'Rules for fair use', body: <>
    <p>You agree not to use Scanplume to:</p>
    <ul>
      <li>break the law, or someone else’s copyright, privacy or other rights,</li>
      <li>forge or falsify documents, signatures or identity papers, or deceive anyone with them,</li>
      <li>remove a password from a file you are not allowed to open,</li>
      <li>attack, overload or probe our servers, or enter other people’s accounts,</li>
      <li>create accounts or watch ads automatically.</li>
    </ul>
  </> },
  { id: 'backup', title: 'Keep your own copies', body: <>
    <p>Documents are stored on your phone. If you lose it, reset it or uninstall the app without a backup, <b>we cannot get them back</b>. Check an important scan before you throw away the paper, and keep a second copy of anything you cannot replace.</p>
    <p>Google Drive backup is a copy from phone to Drive, not a full sync. It depends on your connection, your Drive space and your Google account, so check now and then that it has finished.</p>
    <p>We also cannot recover the password of a PDF you have locked. Keep it somewhere safe.</p>
  </> },
  { id: 'results', title: 'Check the results', body: <>
    <p>Some results can be wrong, and you should check them before you rely on them:</p>
    <ul>
      <li><b>Recognised text</b> can contain mistakes, above all in names, numbers and dates.</li>
      <li><b>Scans</b> can be cropped, cleaned or blurred in a way that hides a detail.</li>
      <li><b>Form photos</b> are made to the size you choose. Compare it with the current official instructions, because forms change.</li>
      <li><b>Drawn signatures</b> are pictures of your signature. They are not certified digital signatures, and some offices or laws do not accept them.</li>
      <li><b>QR codes</b> can lead anywhere. Look at the address before you open it.</li>
    </ul>
    <p>Scanplume does not give legal, financial or other professional advice.</p>
  </> },
  { id: 'ads', title: 'Ads, rewards and the Scanplume mark', body: <>
    <p>Scanplume is free and paid for by ads. When you export, you can watch an ad for a clean copy, or take a copy with a small “Scanned with Scanplume” mark. Some tools also ask you to watch an ad first. The app always tells you before you tap, and you can always say no. Apart from these, a full-screen ad may appear now and then after you finish something, but never before a scan or while you read.</p>
    <p>The reward for an ad is that one export or use of a tool. It has no cash value, and cannot be kept for later or given to someone else. If you close an ad early, you may not get the reward. If no ad is available, the app may let you go on without one, up to a daily limit.</p>
    <p>Ads come from Google and its partners. We do not control or recommend what they advertise. We may change which features need an ad. If we offer a paid plan one day, its price and terms will be shown before you buy.</p>
  </> },
  { id: 'account', title: 'Your account', body: <>
    <p>An account is optional. Give a correct email address, keep your password private, and tell us if you think someone else is using your account. You are responsible for what is done with it.</p>
    <p>You can <Link to="/delete-account">delete your account</Link> at any time. We may suspend or close an account that breaks these terms, harms the service or other people, or when the law requires it. When we can, we will tell you why, and you can write to us if you think we are wrong. The app keeps working without an account.</p>
  </> },
  { id: 'others', title: 'Services from other companies', body: <p>Parts of Scanplume use services from Google, such as ads, sign-in, text recognition and Drive. Their own terms apply to your use of them. They can change or stop, and we are not responsible for them. Google Play is not a party to these terms and has no duty to support the app.</p> },
  { id: 'ours', title: 'What belongs to us', body: <p>The Scanplume name, logo, design and our own software belong to us. The app also contains open-source software and a font, each under its own licence. If you send us an idea or a suggestion, we may use it without owing you anything.</p> },
  { id: 'changes', title: 'Updates and changes', body: <>
    <p>We improve Scanplume over time, so features may be added, changed or removed, and an old version may stop working with our server. We may also stop offering Scanplume. If we do, we will give reasonable notice where we can, so you can export your documents.</p>
    <p>When these terms change, we update the date at the top. We will tell you in the app or by email before an important change takes effect. If you go on using Scanplume after that, the new terms apply. If you do not agree, you can stop using it and delete your account.</p>
  </> },
  { id: 'warranty', title: 'No guarantee', body: <p>Scanplume is provided “as is” and “as available”. As far as the law allows, we give no promise, stated or implied, that it will always work, be free of errors, suit a particular purpose, or that a document made with it will be accepted by anyone.</p> },
  { id: 'liability', title: 'Limits of our responsibility', body: <>
    <p>As far as the law allows, we are not responsible for lost documents or data, lost income or business, or any indirect damage that comes from using Scanplume or not being able to use it. As far as the law allows, our total responsibility to you is limited to the amount you paid us for Scanplume in the twelve months before the problem.</p>
    <p>Some laws do not allow such limits, so they may not all apply to you. Nothing in these terms limits responsibility for death or injury caused by carelessness, for fraud, for intentional harm, or for anything else that the law does not allow us to limit. Your rights as a consumer stay as they are.</p>
  </> },
  { id: 'law', title: 'Law and disagreements', body: <>
    <p>If something goes wrong, please write to us first. We will try to settle it with you within 30 days.</p>
    <p>{LAW ? <>These terms follow the laws of {LAW}, and its courts decide disputes.</> : <>These terms follow the laws of the country where the publisher of Scanplume is established, and its courts decide disputes.</>} If you are a consumer, you also keep the protection of the laws of the country where you live, and may go to court there.</p>
    <p>If one part of these terms turns out not to be valid, the rest still applies. If we do not act on a breach at once, we can still do so later.</p>
  </> },
  { id: 'contact', title: 'Contact', body: <p>Write to <Mail subject="Terms" /> about anything in these terms.</p> },
]

export default function Terms() {
  return (
    <>
      <Meta title="Terms of use" path="/terms" text="The rules for using Scanplume: your documents, ads and rewards, accounts, backups and the limits of our responsibility." />
      <Doc title="Terms of use" parts={parts} short={<>
        <h2>The short version</h2>
        <ul>
          <li>Your documents are yours. Scan and change only what you are allowed to.</li>
          <li>They live on your phone, so keep a backup. We cannot recover them.</li>
          <li>Check recognised text, form sizes and scans before you rely on them.</li>
          <li>The app is free and paid for by ads. No feature makes you watch an ad without telling you first.</li>
        </ul>
      </>} />
    </>
  )
}
