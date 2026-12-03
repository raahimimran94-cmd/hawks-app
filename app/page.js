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
import { showcaseApps } from './home/phones';
import { GROUPS, INDUSTRIES } from '../lib/templates';
import { SiteHeader, HeroLines, HeroForm, Reveal, FadeIn, Showcase, Faq, ContactForm, Explorer, HeroPhone, HowItWorks, BookingTile, LeadsTile, BrandTile } from './home/interactive';
import { brand, stats, services, faqs, footerColumns } from './home/content';

export const metadata = {
  title: 'Hawk Horizon Digital | Your business, built into an app',
  description: 'Describe your business in one sentence and watch a real, installable mobile app being built for it. Free, no code, 50 industries.',
};
export const viewport = { themeColor: '#04070f' };

const JOURNEY = [
  ['Free', 'Your interactive app', 'Built in minutes from your answers. Tap every screen, share the link, install it.'],
  ['Week 1', 'Product workshop', 'Our product and UI/UX team refine the flows around your real customers.'],
  ['Weeks 2–6', 'Engineering', 'Backend, admin panel, payments, notifications and the integrations you need.'],
  ['Launch', 'App Store & Google Play', 'Store listings, review and release. Then ongoing support as you grow.'],
];

export default function Home() {
  const ticker = GROUPS.flatMap(([, keys]) => keys);
  return <div className="hx">
    <SiteHeader/>
    <main id="top">
      {/* HERO: cinematic dark background, split composition with a live app */}
      <section className="hx-hero split" data-header="dark">
        <div className="hx-hero-bg"><HeroLines/><div className="hx-hero-veil"/></div>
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
      <section className="hx-marquee" aria-label="Industries we build for"><div className="hx-track">{[0, 1].flatMap(k => ticker.map((key, i) => <a href={'/build?category=' + key} key={k + key} aria-hidden={k > 0} tabIndex={k > 0 ? -1 : undefined}><i className={'shape s' + (i % 3)}/>{INDUSTRIES[key].label}</a>))}</div></section>

      {/* HOW IT WORKS: live split-screen replay */}
      <section className="hx-howsec" id="how">
        <div className="hx-sec-head">
          <p className="hx-eyebrow"><span/>How it works</p>
          <Reveal lines={['Chat on the left.', 'Your app builds on the right.']} step={12}/>
          <FadeIn as="p">No forms, no templates to wrestle with. A short conversation and a live preview that updates with every answer.</FadeIn>
        </div>
        <FadeIn><HowItWorks/></FadeIn>
      </section>

      {/* STATS + FEATURES */}
      <section className="hx-free" id="features">
        <Reveal lines={['FREE TO BUILD.', 'YOURS TO KEEP.']} step={14}/>
        <FadeIn as="p" delay={300}>Build it first. Decide what to do with it later.</FadeIn>
      </section>
      <section className="hx-stats">
        <div className="hx-bento">
          <FadeIn as="article" className="hx-st photo">
            <img className="hx-st-photo" src="/media/coach.jpg" alt="Business owner smiling"/><div className="hx-st-shade"/>
            <img className="hx-st-brand" src="/brand/logo-light.png" alt=""/><span className="hx-st-icon"><Icon name="chart" size={20}/></span>
            <div className="hx-st-card"><p className="hx-big dark">{stats.speed[0]}</p><p>{stats.speed[1]}</p></div>
          </FadeIn>
          <FadeIn as="article" className="hx-st grey" delay={100}>
            <p className="hx-st-k">{stats.install[0]}</p><p className="hx-big dark">{stats.install[1]}</p>
            <div className="hx-st-q"><div className="hx-avs">{['av3', 'av1', 'av5', 'av2'].map(a => <img key={a} src={'/media/' + a + '.jpg'} alt=""/>)}</div><blockquote>{stats.quote}</blockquote></div>
          </FadeIn>
          <div className="hx-st-col">
            <FadeIn as="article" className="hx-st blue" delay={200}><p className="hx-st-k">{stats.created[0]}</p><p className="hx-big">{stats.created[1]}</p><p className="hx-st-b">{stats.created[2]}</p></FadeIn>
            <FadeIn as="article" className="hx-st black" delay={300}><p>{stats.tap[0]}</p><p className="hx-big">{stats.tap[1]}</p></FadeIn>
          </div>
        </div>
        <div className="hx-tiles">
          <FadeIn as="article" className="hx-tile"><p className="hx-tile-k">Bookings, orders & payments</p><h3>Real flows customers can try.</h3><BookingTile/></FadeIn>
          <FadeIn as="article" className="hx-tile" delay={100}><p className="hx-tile-k">Every lead, live</p><h3>Know who&apos;s building, the moment they start.</h3><LeadsTile/></FadeIn>
          <FadeIn as="article" className="hx-tile" delay={200}><p className="hx-tile-k">Your brand</p><h3>Pick a colour. Every screen follows.</h3><BrandTile/></FadeIn>
        </div>
      </section>

      {/* SHOWCASE: sticky 3D phones */}
      <Showcase apps={showcaseApps}/>

      {/* INDUSTRY EXPLORER */}
      <section className="hx-industries" id="industries">
        <p className="hx-eyebrow"><span/>50 industries · 12 design families</p>
        <div className="hx-ind-head">
          <Reveal lines={['A bakery shouldn’t', 'look like a law firm.']} step={14}/>
          <FadeIn as="p">Every business gets a design family made for it, and only the features that make sense. Pick yours and try the real app.</FadeIn>
        </div>
        <Explorer/>
      </section>

      {/* PRODUCTION: from free app to App Store */}
      <section className="hx-prod" id="engineering">
        <div className="hx-prod-bg"/>
        <div className="hx-prod-in">
          <p className="hx-eyebrow light"><span/>From prototype to production</p>
          <div className="hx-prod-head">
            <Reveal lines={['Start with a free app.', 'Launch with a real team.']} step={14}/>
            <FadeIn as="p">{brand.name} is backed by product designers and engineers. When your app is ready for real customers, we build the production version with you.</FadeIn>
          </div>
          <FadeIn as="ol" className="hx-journey">{JOURNEY.map(([when, title, copy]) => <li key={title}><i/><small>{when}</small><b>{title}</b><p>{copy}</p></li>)}</FadeIn>
          <div className="hx-prod-grid">
            <FadeIn className="hx-prod-services">{services.map(([icon, t, c]) => <div key={t}><span><Icon name={icon} size={18}/></span><div><b>{t}</b><p>{c}</p></div></div>)}</FadeIn>
            <FadeIn className="hx-prod-cta" delay={120}><p>You don&apos;t start development with an idea. You start with an app you&apos;ve already seen, used and validated.</p><a href="#contact">Speak to an App Engineer <Icon name="arrowRight" size={15}/></a></FadeIn>
          </div>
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

      {/* CONTACT + FOOTER */}
      <div className="hx-end">
        <section className="hx-contact" id="contact">
          <h2>You already have the idea.<br/>Now see it as an app.</h2>
          <ContactForm/>
        </section>
        <footer className="hx-foot">
          <div className="hx-foot-bg"/>
          <div className="hx-foot-in">
            <div className="hx-foot-cta"><Reveal lines={['Got a question?', 'We’re one message away.']} step={18}/><a href="#contact">Fill in the form</a></div>
            <div className="hx-foot-links">
              <div className="hx-foot-cols">{footerColumns.map(([h, links]) => <div key={h}><p>{h}</p><ul>{links.map(([t, href]) => <li key={t}><a href={href}>{t}</a></li>)}</ul></div>)}</div>
              <div className="hx-foot-cols right">
                <div className="addr"><p>Contact</p><address><span>{brand.city}</span>{brand.address}</address><a href={'mailto:' + brand.email}>{brand.email}</a></div>
                <div><p>Follow us</p><ul>{brand.socials.map(([t, href]) => <li key={t}><a href={href} target="_blank" rel="noreferrer">{t}</a></li>)}</ul></div>
              </div>
            </div>
            <p className="hx-copy">© {new Date().getFullYear()} {brand.legal}. Describe your business, install your app. · <Link href="/login">Log in</Link></p>
          </div>
        </footer>
      </div>
    </main>
  </div>;
}
