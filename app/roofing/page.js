import EmailLink from '../email-link';
import Link from 'next/link';
import '@fontsource/poppins/300.css';
import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import '../home/home.css';
import './roofing.css';
import '../app/generated.css';
import Icon from '../home/icons';
import { ROOF_SPECIALTIES, roofingFaqs as faqs } from '../../lib/roofing';
import { Reveal, FadeIn, Faq, ContactForm } from '../home/interactive';
import { SiteHeader, HeroForm, Explorer, AppRail, HeroPhone, HowItWorks, LeadsTile, BrandTile, BookingTile } from './interactive';
import { brand } from '../home/content';
import { siteOrigin } from '../../lib/site-url';
import { faqSchema } from '../../lib/schema';
import { JsonLd } from '../json-ld';

const siteUrl = siteOrigin();
const organizationId = new URL('/#organization', siteUrl).toString();
const pageTitle = 'Roofing App Builder for US Contractors | Hawk Horizon Apps';
const pageDescription = 'Build a free roofing app for your US roofing business. Residential, commercial, storm restoration, metal roofs, inspections and more. Explore roofing demos and customize your app.';
const homepageSchemas = [faqSchema(faqs), { '@type': 'SoftwareApplication', '@id': new URL('/roofing#app', siteUrl).toString(), name: 'Hawk Horizon Roofing App Builder', applicationCategory: 'BusinessApplication', operatingSystem: 'Web', url: new URL('/roofing/build', siteUrl).toString(), description: pageDescription, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, provider: { '@id': organizationId } }];

export const metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: { canonical: '/roofing' },
  openGraph: {
    type: 'website',
    url: new URL('/roofing', siteUrl).toString(),
    siteName: brand.legal,
    title: pageTitle,
    description: pageDescription,
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'Hawk Horizon roofing app builder for US contractors' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: pageTitle,
    description: pageDescription,
    images: ['/og.png'],
  },
  robots: { index: true, follow: true, 'max-image-preview': 'large' },
};
export const viewport = { themeColor: '#04070f' };

const JOURNEY = [
  ['wand', 'Free', 'Your interactive app', 'Built in minutes from your answers. Tap every screen, share the link, install it.'],
  ['users', 'Week 1', 'Product workshop', 'Our product and UI/UX team refine the flows around your real customers.'],
  ['code', 'Weeks 2–6', 'Engineering', 'Roofing leads, customer records, project updates and the integrations you need.'],
  ['rocket', 'Launch', 'Production launch', 'Connect your roofing services, test the customer journey and plan your release.'],
];
const NUMBERS = [['21', 'Roofing specialties to start from'], ['28', 'Roofing services to choose from'], ['24', 'Roof systems and materials'], ['7', 'Roofing home layouts']];

function InstallTile() {
  return <div className="hx-tile-demo hx-inst">
    <div className="hx-inst-grid">{['#f97316', '#22c55e', '#a855f7', '#0ea5e9', '#ef4444', null, '#eab308', '#64748b'].map((c, i) => <span key={i} className={c ? '' : 'me'} style={c ? { background: c } : undefined}>{!c && <img src="/brand/mark-dark.png" alt=""/>}</span>)}</div>
    <p><b>Add to Home Screen</b><small>No app store, no review queue</small></p>
  </div>;
}

const roofingFooter = [['Roofing apps', [['Residential', '/roofing/build?category=residential'], ['Commercial', '/roofing/build?category=commercial'], ['Storm restoration', '/roofing/build?category=storm'], ['Metal roofing', '/roofing/build?category=metal']]], ['Explore', [['Roofing demos', '#examples'], ['Roofing types', '#industries'], ['How it works', '#how'], ['FAQ', '#faq']]], ['Company', [['Hawk Horizon', '/'], ['Contact', '/contact'], ['Blog', '/blog'], ['Production development', '#engineering'], ['Privacy Policy', '/privacy']]]];

export default function RoofingHome() {
  const ticker = ROOF_SPECIALTIES;
  return <div className="hx rf-landing">
    <JsonLd data={homepageSchemas}/>
    <SiteHeader/>
    <main id="top">
      {/* HERO */}
      <section className="hx-hero split" data-header="dark">
        <div className="hx-wave" aria-hidden="true"><div className="hx-wave-img"/><div className="hx-wave-shade"/><div className="hx-wave-sheen"/></div>
        <div className="hx-hero-grid">
          <div className="hx-hero-text">
            <FadeIn as="p" className="hx-hero-kicker"><span>New</span>Built for US roofing contractors</FadeIn>
            <Reveal as="h1" lines={['Your roofing business,', 'built into', 'an app.']} delay={150} step={26} fade={[[0.2, '#ffffff', '#ffffff'], [0, '#ffffff', '#c9d4e6'], [0, '#9fc6e6', '#5aa9e0']]}/>
            <FadeIn className="hx-hero-copy" delay={450}>
              <p className="hx-lead">Turn roof inspections, estimate requests and customer projects into your own branded app. Tell us about your roofing business, choose your services and watch your prototype take shape. Free to start.</p>
              <HeroForm/>
              <ul className="hx-nos">{['coding', 'design skills', 'credit card'].map(t => <li key={t}><Icon name="check" size={15}/><span><b>No</b> {t}</span></li>)}</ul>
            </FadeIn>
          </div>
          <FadeIn className="hx-hero-visual" delay={300}><HeroPhone/></FadeIn>
        </div>
      </section>

      {/* INDUSTRY TICKER */}
      <section className="hx-marquee" aria-label="Roofing specialties"><div className="hx-track" style={{ '--n': ticker.length }}>{[0,1].flatMap(k=>ticker.map(t=><a href={'/roofing/build?category='+t.id} key={k+t.id} aria-hidden={k>0} tabIndex={k>0?-1:undefined}><span className="hx-tk-ico"><Icon name="roof" size={20}/></span>{t.label}</a>))}</div></section>

      {/* HOW IT WORKS */}
      <section className="hx-howsec" id="how">
        <div className="hx-sec-head">
          <p className="hx-eyebrow"><span/>How it works</p>
          <Reveal lines={['Chat on the left.', 'Your app builds on the right.']} step={12}/>
          <FadeIn as="p">No forms, no templates to wrestle with. Roofing questions, one step at a time, and a preview built around your answers.</FadeIn>
        </div>
        <HowItWorks/>
      </section>

      {/* PROOF: numbers strip, testimonial and live tiles */}
      <section className="hx-proof" id="features">
        <div className="hx-proof-head">
          <div><p className="hx-eyebrow"><span/>Why it works</p><Reveal lines={['Built around roofs.', 'Ready to explore.']} step={14}/></div>
          <FadeIn as="p">Try a roofing prototype with estimate intake, your service catalog and customer project journeys. Review it before scoping live integrations.</FadeIn>
        </div>
        <FadeIn as="dl" className="hx-numbers">{NUMBERS.map(([n, l]) => <div key={l}><dt>{n}</dt><dd>{l}</dd></div>)}</FadeIn>
        <div className="hx-proof-grid">
          <FadeIn as="article" className="rf-proof-card"><p className="hx-eyebrow"><span/>Your customer journey</p><h3>From “my roof needs work” to a clear next step.</h3><p>Let homeowners share roof details. Give property managers a starting point for an inspection. Show the roofing work you actually offer.</p><ol><li>Choose your roofing specialty and service area</li><li>Add materials, property types and customer actions</li><li>Brand the app, verify your details and explore</li></ol><small>Interactive prototypes use sample projects. Live customer delivery is scoped during production setup.</small><Link className="hx-btn-dark" href="/roofing/build">Build my roofing app <Icon name="arrowRight" size={15}/></Link></FadeIn>
          <div className="hx-proof-tiles">
            <FadeIn as="article" className="hx-tile"><p className="hx-tile-k">Roof inspections</p><h3>Try an inspection date.</h3><BookingTile/></FadeIn>
            <FadeIn as="article" className="hx-tile" delay={80}><p className="hx-tile-k">Roofing request journeys</p><h3>From roof details to estimate requests.</h3><LeadsTile/></FadeIn>
            <FadeIn as="article" className="hx-tile" delay={160}><p className="hx-tile-k">Your brand</p><h3>Pick a colour. Every screen follows.</h3><BrandTile/></FadeIn>
            <FadeIn as="article" className="hx-tile dark" delay={240}><p className="hx-tile-k">Installable</p><h3>On their home screen in one tap.</h3><InstallTile/></FadeIn>
          </div>
        </div>
      </section>

      {/* APP GALLERY */}
      <section className="hx-gallery" id="examples">
        <div className="hx-gallery-head">
          <div><p className="hx-eyebrow"><span/>Roofing app gallery</p><Reveal lines={['Different roofing work.', 'Different app experiences.']} step={14}/></div>
          <FadeIn as="p">Eight interactive roofing samples. Explore a residential estimate app, a commercial roof portal, storm intake, metal roofing, tile, gutters, maintenance and flat-roof services.</FadeIn>
        </div>
        <AppRail/>
      </section>

      {/* INDUSTRY CONFIGURATOR */}
      <section className="hx-industries" id="industries">
        <div className="hx-sec-head">
          <p className="hx-eyebrow"><span/>Built for US roofing contractors</p>
          <Reveal lines={['Made for your kind', 'of roofing work.']} step={14}/>
          <FadeIn as="p">From asphalt shingles to commercial membranes, choose your specialty to explore its roofing services, materials and app screens.</FadeIn>
        </div>
        <FadeIn><Explorer/></FadeIn>
      </section>

      {/* PRODUCTION */}
      <section className="hx-prod" id="engineering">
        <div className="hx-prod-bg"/>
        <div className="hx-prod-in">
          <p className="hx-eyebrow light"><span/>From prototype to production</p>
          <div className="hx-prod-head">
            <Reveal lines={['Start with a roofing app.', 'Launch with a real team.']} step={14}/>
            <FadeIn as="p">{brand.name} is backed by product designers and engineers. When you are ready, we scope live roofing lead delivery, crew updates, CRM connections and production features with you.</FadeIn>
          </div>
          <FadeIn as="ol" className="hx-journey">{JOURNEY.map(([icon, when, title, copy], n) => <li key={title}>
            <div className="hx-jr-top"><span className="hx-jr-ico"><Icon name={icon} size={18}/></span><em>0{n + 1}</em></div>
            <small>{when}</small><b>{title}</b><p>{copy}</p>
          </li>)}</FadeIn>
          <div className="hx-prod-sub"><p>What our team builds</p></div>
          <FadeIn className="hx-prod-services">{[['layers','Roofing app design','Design your inspection, estimate and project journeys.'],['server','Roofing CRM & backend','Scope lead routing, customer records and service workflows.'],['card','Production integrations','Connect scheduling, documents, payments and your chosen providers.'],['rocket','Launch & support','Prepare your roofing app for customers and support your launch.']].map(([icon, t, c]) => <div key={t}><span><Icon name={icon} size={18}/></span><b>{t}</b><p>{c}</p></div>)}</FadeIn>
          <FadeIn className="hx-prod-cta" delay={120}><p>You don&apos;t start development with an idea. You start with an app you&apos;ve already seen, used and validated.</p><a href="/contact">Speak to an App Engineer <Icon name="arrowRight" size={15}/></a></FadeIn>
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
        <Reveal lines={['Your roofing app is one', 'sentence away.']} step={16}/>
        <FadeIn as="p">Tell us your roofing specialty. Add your systems, services and coverage area. Build a prototype around the work you actually do.</FadeIn>
        <FadeIn className="hx-band-form"><HeroForm/></FadeIn>
      </section>

      {/* CONTACT */}
      <section className="hx-contact2" id="contact">
        <div className="hx-contact2-text">
          <p className="hx-eyebrow"><span/>Talk to us</p>
          <h2>You know your roofing business.<br/>Now give it an app.</h2>
          <p>Talk through your roofing app, estimate flow or customer portal with our app team.</p>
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
            <p>Your roofing business, as an app. Choose your services, preview your customer experience and plan your production launch.</p>
            <Link className="hx-foot2-btn" href="/roofing/build">Build my roofing app <Icon name="arrowRight" size={14}/></Link>
          </div>
          <div className="hx-foot2-cols">
            {roofingFooter.map(([h, links]) => <div key={h}><p>{h}</p><ul>{links.map(([t, href]) => <li key={t}><a href={href}>{t}</a></li>)}</ul></div>)}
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
