import Link from 'next/link';
import '@fontsource/poppins/300.css';
import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import './contact.css';
import { brand } from '../home/content';
import { JsonLd } from '../json-ld';
import { faqSchema } from '../../lib/schema';
import { siteOrigin } from '../../lib/site-url';
import ExpertForm from './form';

const siteUrl = siteOrigin();
const organizationId = new URL('/#organization', siteUrl).toString();
const websiteId = new URL('/#website', siteUrl).toString();
const title = 'Talk to an App Specialist | Hawk Horizon Apps';
const description = 'Talk to a Hawk Horizon app specialist about turning your free AI app preview into a production iOS and Android app.';
const questions = [
  ['Do I need to build a preview before talking to you?', 'No. You can contact us with just an idea. A preview helps us scope faster, and building one is free.'],
  ['Is the app preview still free if I contact you?', 'Yes. Building and testing your preview stays free. You only pay if you choose to commission the production app.'],
  ['Can you connect the app to tools we already use?', 'In most cases, yes. List your CRM, booking, payment or listing tools in the form and we will confirm what is possible on the call.'],
  ['What does a production app cost?', 'It depends on features, integrations and platforms. After the planning call, you will get a custom quote based on your scope.'],
];

export const metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: '/contact' },
  openGraph: {
    type: 'website',
    url: new URL('/contact', siteUrl).toString(),
    siteName: brand.legal,
    title,
    description,
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'Talk to a Hawk Horizon app specialist' }],
  },
  twitter: { card: 'summary_large_image', title, description, images: ['/og.png'] },
};

export default async function TalkToExpert({ searchParams }) {
  const params = await searchParams;
  const topic = typeof params?.topic === 'string' && /^[a-z0-9-]{1,60}$/i.test(params.topic) ? params.topic : '';
  const realEstate = topic === 'real-estate';
  const pageUrl = new URL('/contact', siteUrl).toString();
  const schemas = [
    {
      '@type': 'ContactPage',
      '@id': pageUrl + '#webpage',
      url: pageUrl,
      name: title,
      description,
      isPartOf: { '@id': websiteId },
      about: { '@id': organizationId },
      breadcrumb: { '@id': pageUrl + '#breadcrumb' },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': pageUrl + '#breadcrumb',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl + '/' },
        { '@type': 'ListItem', position: 2, name: 'Talk to an App Specialist', item: pageUrl },
      ],
    },
    faqSchema(questions),
  ];

  return <div className="expert-page">
    <JsonLd data={schemas}/>
    <header className="expert-header">
      <div className="expert-wrap expert-nav">
        <Link href="/" aria-label="Hawk Horizon home"><img src="/brand/logo-dark.png" alt="Hawk Horizon Apps"/></Link>
        <Link className="expert-nav-cta" href="/build">Build an app free <span aria-hidden="true">→</span></Link>
      </div>
    </header>

    <section className="expert-hero">
      <div className="expert-wrap">
        <nav className="expert-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span>Talk to an App Specialist</nav>
        <span className="expert-eyebrow">{realEstate ? 'Real estate app planning' : 'Talk to an App Specialist'}</span>
        <h1>{realEstate ? 'Plan your real estate app with an app specialist' : 'Turn your app idea into a production iOS & Android app'}</h1>
        <p>{realEstate
          ? 'Tell us about your brokerage or agency. We will plan listings, map search, viewing requests, agent chat and your integrations, then send a custom quote.'
          : 'Tell us what you are building. A Hawk Horizon specialist will review it and help plan features, integrations, timeline and next steps.'}</p>
      </div>
    </section>

    <main className="expert-wrap expert-grid">
      <section className="expert-card expert-form-card" aria-labelledby="expert-form-title">
        <ExpertForm initialTopic={topic}/>
      </section>

      <aside className="expert-sidebar">
        <section className="expert-card">
          <h2>What happens next</h2>
          <ol className="expert-steps">
            <li><strong>We review your request</strong><span>Your industry, goals and any preview you have built.</span></li>
            <li><strong>A planning call</strong><span>We discuss features, integrations and launch options.</span></li>
            <li><strong>Scope and custom quote</strong><span>You get a clear plan, timeline and quote for your production app.</span></li>
          </ol>
        </section>
        <section className="expert-card">
          <h2>Helpful to have ready</h2>
          <ul className="expert-prep">
            <li>Your free preview link, if you made one</li>
            <li>Tools you already use, like CRM or booking</li>
            <li>Two or three apps you like</li>
            <li>Your target launch date</li>
          </ul>
        </section>
        <section className="expert-card expert-preview">
          <h2>Haven&apos;t built a preview yet?</h2>
          <p>Describe your business and see a working app on your phone in a few minutes. It is free, and you can talk to us after.</p>
          <Link className="expert-secondary" href="/build">Build my app free <span aria-hidden="true">→</span></Link>
        </section>
      </aside>
    </main>

    <section className="expert-faq">
      <div className="expert-wrap">
        <p className="expert-faq-kicker">Before you reach out</p>
        <h2>Questions, answered.</h2>
        <div className="expert-faq-grid">{questions.map(([question, answer]) => <details key={question}>
          <summary>{question}</summary><p>{answer}</p>
        </details>)}</div>
      </div>
    </section>

    <footer className="expert-footer">
      <div className="expert-wrap expert-footer-inner">
        <span>© {new Date().getFullYear()} {brand.legal}</span>
        <nav aria-label="Footer links"><Link href="/privacy">Privacy Policy</Link>{brand.socials.map(([label, , href]) => <a key={label} href={href} target="_blank" rel="noreferrer">{label}</a>)}</nav>
      </div>
    </footer>
  </div>;
}
