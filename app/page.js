import EmailLink from './email-link';
import Link from 'next/link';
import '@fontsource/poppins/300.css';
import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import './home/home.css';
import './app/generated.css';
import Icon from './home/icons';
import { GROUPS, INDUSTRIES, INDUSTRY_META } from '../lib/templates';
import { SiteHeader, HeroForm, Reveal, FadeIn, Faq, ContactForm, Explorer, AppRail, HeroPhone, HowItWorks, BookingTile, LeadsTile, BrandTile } from './home/interactive';
import { brand, stats, services, faqs, footerColumns } from './home/content';
import { siteOrigin } from '../lib/site-url';

export const metadata = {
  title: 'Hawk Horizon Apps — AI Mobile App Builder for Small Businesses',
  description: 'Describe your business in one sentence and watch a real, installable mobile app being built for it. Free, no code, 50 industries.',
};
export const viewport = { themeColor: '#04070f' };

const siteUrl = siteOrigin();
const organizationId = siteUrl + '/#organization';
const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': organizationId,
      name: brand.legal,
      url: siteUrl,
      logo: new URL('/brand/logo-dark.png', siteUrl).toString(),
      email: brand.email,
      telephone: '+13524772788',
      address: {
        '@type': 'PostalAddress',
        streetAddress: '5 Hillcrest Dr',
        addressLocality: 'Downingtown',
        addressRegion: 'PA',
        postalCode: '19335',
        addressCountry: 'US',
      },
      sameAs: brand.socials.map(([, , url]) => url),
    },
    {
      '@type': 'WebSite',
      '@id': siteUrl + '/#website',
      name: brand.legal,
      url: siteUrl,
      publisher: { '@id': organizationId },
    },
    {
      '@type': 'SoftwareApplication',
      '@id': siteUrl + '/#app',
      name: 'Hawk Horizon AI Mobile App Builder',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      url: new URL('/build', siteUrl).toString(),
      description: 'Build a free, interactive mobile app for your small business without code.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
        url: new URL('/build', siteUrl).toString(),
      },
      provider: { '@id': organizationId },
    },
  ],
};

const JOURNEY = [
  ['wand', 'Free', 'Your interactive app', 'Built in minutes from your answers. Tap every screen, share the link, install it.'],
  ['users', 'Week 1', 'Product workshop', 'Our product and UI/UX team refine the flows around your real customers.'],
  ['code', 'Weeks 2–6', 'Engineering', 'Backend, admin panel, payments, notifications and the integrations you need.'],
  ['rocket', 'Launch', 'App Store & Google Play', 'Store listings, review and release. Then ongoing support as you grow.'],
];
const NUMBERS = [
  [stats.speed[0], 'From one sentence to an app on your phone'],
  [stats.install[1], stats.install[0]],
  [stats.created[1], stats.created[0] + ' by businesses like yours'],
  [stats.tap[1], stats.tap[0]],
];

function InstallTile() {
  return <div className="hx-tile-demo hx-inst">
    <div className="hx-inst-grid">{['#f97316', '#22c55e', '#a855f7', '#0ea5e9', '#ef4444', null, '#eab308', '#64748b'].map((c, i) => <span key={i} className={c ? '' : 'me'} style={c ? { background: c } : undefined}>{!c && <img src="/brand/mark-dark.png" alt=""/>}</span>)}</div>
    <p><b>Add to Home Screen</b><small>No app store, no review queue</small></p>
  </div>;
}

export default function Home() {
  const ticker = GROUPS.flatMap(([, keys]) => keys);
  return <div className="hx">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}/>
    <SiteHeader/>
    <main id="top">
      {/* HERO */}
      <section className="hx-hero split" data-header="dark">
        <div className="hx-wave" aria-hidden="true"><div className="hx-wave-img"/><div className="hx-wave-shade"/><div className="hx-wave-sheen"/></div>
        <div className="hx-hero-grid">
          <div className="hx-hero-text">
            <FadeIn as="p" className="hx-hero-kicker"><span>New</span>50 industries · 12 design families</FadeIn>
            <Reveal as="h1" lines={['Your business,', 'built into', 'an app.']} delay={150} step={26} fade={[[0.2, '#ffffff', '#ffffff'], [0, '#ffffff', '#c9d4e6'], [0, '#9fc6e6', '#5aa9e0']]}/>
            <FadeIn className="hx-hero-copy" delay={450}>
              <p className="hx-lead">Describe what you do in one sentence. We design and build a real mobile app around your customers while you watch. Free, no code.</p>
              <HeroForm/>
              <ul className="hx-nos">{['technical brief', 'wireframes', 'development knowledge'].map(t => <li key={t}><Icon name="check" size={15}/><span><b>No</b> {t}</span></li>)}</ul>
            </FadeIn>
          </div>
          <FadeIn className="hx-hero-visual" delay={300}><HeroPhone/></FadeIn>
        </div>
      </section>

      {/* INDUSTRY TICKER */}
      <section className="hx-marquee" aria-label="Industries we build for"><div className="hx-track" style={{ '--n': ticker.length }}>{[0, 1].flatMap(k => ticker.map(key => <a href={'/build?category=' + key} key={k + key} aria-hidden={k > 0} tabIndex={k > 0 ? -1 : undefined}><span className="hx-tk-ico"><Icon name={INDUSTRY_META[key].icon} size={20}/></span>{INDUSTRIES[key].label}</a>))}</div></section>

      {/* HOW IT WORKS */}
      <section className="hx-howsec" id="how">
        <div className="hx-sec-head">
          <p className="hx-eyebrow"><span/>How it works</p>
          <Reveal lines={['Chat on the left.', 'Your app builds on the right.']} step={12}/>
          <FadeIn as="p">No forms, no templates to wrestle with. A short conversation and a live preview that updates with every answer.</FadeIn>
        </div>
        <HowItWorks/>
      </section>

      {/* PROOF: numbers strip, testimonial and live tiles */}
      <section className="hx-proof" id="features">
        <div className="hx-proof-head">
          <div><p className="hx-eyebrow"><span/>Why it works</p><Reveal lines={['Free to build.', 'Yours to keep.']} step={14}/></div>
          <FadeIn as="p">Build it first and decide what to do with it later. Everything below is what you get, free, the moment your app is ready.</FadeIn>
        </div>
        <FadeIn as="dl" className="hx-numbers">{NUMBERS.map(([n, l]) => <div key={l}><dt>{n}</dt><dd>{l}</dd></div>)}</FadeIn>
        <div className="hx-proof-grid">
          <FadeIn as="figure" className="hx-quote">
            <img src="/media/coach.jpg" alt="Salon owner who built her app with Hawk Horizon"/>
            <figcaption>
              <div className="hx-avs">{['av3', 'av1', 'av5', 'av2'].map(a => <img key={a} src={'/media/' + a + '.jpg'} alt=""/>)}<span>+ thousands of owners</span></div>
              <blockquote>{stats.quote}</blockquote>
              <small>Salon owner · built in one afternoon</small>
            </figcaption>
          </FadeIn>
          <div className="hx-proof-tiles">
            <FadeIn as="article" className="hx-tile"><p className="hx-tile-k">Bookings & orders</p><h3>Real flows customers can try.</h3><BookingTile/></FadeIn>
            <FadeIn as="article" className="hx-tile" delay={80}><p className="hx-tile-k">Every lead, live</p><h3>Know who&apos;s building, the moment they start.</h3><LeadsTile/></FadeIn>
            <FadeIn as="article" className="hx-tile" delay={160}><p className="hx-tile-k">Your brand</p><h3>Pick a colour. Every screen follows.</h3><BrandTile/></FadeIn>
            <FadeIn as="article" className="hx-tile dark" delay={240}><p className="hx-tile-k">Installable</p><h3>On their home screen in one tap.</h3><InstallTile/></FadeIn>
          </div>
        </div>
      </section>

      {/* APP GALLERY */}
      <section className="hx-gallery" id="examples">
        <div className="hx-gallery-head">
          <div><p className="hx-eyebrow"><span/>App gallery</p><Reveal lines={['Not a mockup.', 'Working apps, every one.']} step={14}/></div>
          <FadeIn as="p">Ten of the apps businesses build here. Every phone below is the real thing: tap, scroll, book, order.</FadeIn>
        </div>
        <AppRail/>
      </section>

      {/* INDUSTRY CONFIGURATOR */}
      <section className="hx-industries" id="industries">
        <div className="hx-sec-head">
          <p className="hx-eyebrow"><span/>50 industries · 12 design families</p>
          <Reveal lines={['Made for your kind', 'of business.']} step={14}/>
          <FadeIn as="p">A bakery shouldn&apos;t look like a law firm. Choose your sector and business to see its design and the screens it comes with.</FadeIn>
        </div>
        <FadeIn><Explorer/></FadeIn>
      </section>

      {/* PRODUCTION */}
      <section className="hx-prod" id="engineering">
        <div className="hx-prod-bg"/>
        <div className="hx-prod-in">
          <p className="hx-eyebrow light"><span/>From prototype to production</p>
          <div className="hx-prod-head">
            <Reveal lines={['Start with a free app.', 'Launch with a real team.']} step={14}/>
            <FadeIn as="p">{brand.name} is backed by product designers and engineers. When your app is ready for real customers, we build the production version with you.</FadeIn>
          </div>
          <FadeIn as="ol" className="hx-journey">{JOURNEY.map(([icon, when, title, copy], n) => <li key={title}>
            <div className="hx-jr-top"><span className="hx-jr-ico"><Icon name={icon} size={18}/></span><em>0{n + 1}</em></div>
            <small>{when}</small><b>{title}</b><p>{copy}</p>
          </li>)}</FadeIn>
          <div className="hx-prod-sub"><p>What our team builds</p></div>
          <FadeIn className="hx-prod-services">{services.map(([icon, t, c]) => <div key={t}><span><Icon name={icon} size={18}/></span><b>{t}</b><p>{c}</p></div>)}</FadeIn>
          <FadeIn className="hx-prod-cta" delay={120}><p>You don&apos;t start development with an idea. You start with an app you&apos;ve already seen, used and validated.</p><a href="#contact">Speak to an App Engineer <Icon name="arrowRight" size={15}/></a></FadeIn>
        </div>
      </section>

      {/* FAQ */}
      <section className="hx-faq two" id="faq">
        <div className="hx-faq-side">
          <p className="hx-eyebrow"><span/>FAQ</p>
          <Reveal lines={['Questions,', 'answered.']} step={16}/>
          <FadeIn as="p">Can&apos;t find what you need? Our team replies within one business day.</FadeIn>
          <a className="hx-ghost" href="#contact">Ask a question</a>
        </div>
        <Faq items={faqs}/>
      </section>

      {/* CTA BAND */}
      <section className="hx-band" data-header="dark">
        <div className="hx-band-bg"/>
        <Reveal lines={['Your app is one', 'sentence away.']} step={16}/>
        <FadeIn as="p">Describe your business and watch it come to life. It takes about three minutes.</FadeIn>
        <FadeIn className="hx-band-form"><HeroForm/></FadeIn>
      </section>

      {/* CONTACT */}
      <section className="hx-contact2" id="contact">
        <div className="hx-contact2-text">
          <p className="hx-eyebrow"><span/>Talk to us</p>
          <h2>You already have the idea.<br/>Now see it as an app.</h2>
          <p>Leave your details and an app specialist will get back to you. No pressure, no jargon.</p>
          <ul>
            <li><span><Icon name="phone" size={16}/></span><a href={brand.phoneHref}>{brand.phone}</a></li>
            <li><span><Icon name="chat" size={16}/></span><EmailLink email={brand.email}>{brand.email}</EmailLink></li>
            <li><span><Icon name="pin" size={16}/></span>{brand.address}</li>
          </ul>
        </div>
        <div className="hx-contact2-card"><ContactForm/></div>
      </section>
    </main>

    {/* FOOTER */}
    <footer className="hx-foot2">
      <div className="hx-foot2-in">
        <div className="hx-foot2-top">
          <div className="hx-foot2-brand">
            <img src="/brand/logo-white.png" alt={brand.legal}/>
            <p>Your business, as an app. Describe it in one sentence, watch it build, install it in one tap.</p>
            <Link className="hx-foot2-btn" href="/build">Build my app <Icon name="arrowRight" size={14}/></Link>
          </div>
          <div className="hx-foot2-cols">
            {footerColumns.map(([h, links]) => <div key={h}><p>{h}</p><ul>{links.map(([t, href]) => <li key={t}><a href={href}>{t}</a></li>)}</ul></div>)}
            <div><p>Contact</p><ul><li><a href={brand.phoneHref}>{brand.phone}</a></li><li><EmailLink email={brand.email}>{brand.email}</EmailLink></li><li className="muted">{brand.address}</li></ul></div>
          </div>
        </div>
        <div className="hx-foot2-bottom">
          <p>© {new Date().getFullYear()} {brand.legal}. All rights reserved.</p>
          <nav className="hx-socials">{brand.socials.map(([t, icon, href]) => <a key={t} href={href} target="_blank" rel="noreferrer" aria-label={t}><Icon name={icon} size={16}/><span>{t}</span></a>)}</nav>
        </div>
      </div>
      <div className="hx-foot2-word" aria-hidden="true">HAWK HORIZON</div>
    </footer>
  </div>;
}
