import '@fontsource/poppins/300.css';
import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import './app/generated.css';
import './home/home.css';
import Icon from './home/icons';
import { Logo } from './home/interactive';
import { SiteHeader, IdeaPrompt, HeroPhone, Ticker, Explorer, HowItWorks, BrandTile, LeadsTile, UseCases, Faq, ContactForm, Reveal } from './home/ui';
import { brand, bento, journey, services, footerColumns } from './home/content';
import { GROUPS, INDUSTRIES } from '../lib/templates';

export const metadata = {
  title: 'Hawk Horizon Digital: your business as an app, built while you chat',
  description: 'Describe your business and watch a real, installable mobile app build itself. Free to try, designed for 50+ industries.',
};
export const viewport = { themeColor: '#ffffff' };

const count = GROUPS.reduce((n, g) => n + g[1].length, 0);

export default function Home() {
  return <div className="hh" id="top">
    <SiteHeader/>
    <main>
      {/* HERO */}
      <section className="hh-hero">
        <div className="hh-hero-bg" aria-hidden="true"><i className="a"/><i className="b"/><i className="grid"/></div>
        <div className="hh-wrap hh-hero-in">
          <div className="hh-hero-copy">
            <a className="hh-badge" href="#industries"><span>New</span>{count} industries, 12 design styles <Icon name="arrowRight" size={13}/></a>
            <h1>Your business,<br/><span className="hh-grad">as an app.</span><br/>Built while you chat.</h1>
            <p className="hh-lead">Tell us what you do in one sentence. Watch a real mobile app design itself around your customers, then install it on your phone. Free, no code.</p>
            <IdeaPrompt/>
            <ul className="hh-trust"><li><Icon name="check" size={14} stroke={3}/>Free to try</li><li><Icon name="check" size={14} stroke={3}/>No code or design skills</li><li><Icon name="check" size={14} stroke={3}/>Installs in one tap</li></ul>
          </div>
          <HeroPhone/>
        </div>
      </section>

      {/* INDUSTRIES TICKER */}
      <section className="hh-strip">
        <p className="hh-strip-label">Designed for <b>{count}+ industries</b>, from cafés to colleges</p>
        <Ticker/>
      </section>

      {/* HOW IT WORKS */}
      <section className="hh-sec" id="how">
        <div className="hh-wrap">
          <Reveal className="hh-head"><p className="hh-kicker">How it works</p><h2>Chat on the left.<br/>Your app builds on the right.</h2><p>No forms, no templates to wrestle with. A short conversation and a live preview that updates with every answer.</p></Reveal>
          <Reveal><HowItWorks/></Reveal>
        </div>
      </section>

      {/* INDUSTRY EXPLORER */}
      <section className="hh-sec tint" id="industries">
        <div className="hh-wrap">
          <Reveal className="hh-head"><p className="hh-kicker">Explore industries</p><h2>Every business gets<br/>its own design.</h2><p>A restaurant gets menus and table bookings. A property manager gets rent and repairs. Pick an industry and try its real app.</p></Reveal>
          <Reveal><Explorer/></Reveal>
        </div>
      </section>

      {/* BENTO */}
      <section className="hh-sec" id="features">
        <div className="hh-wrap">
          <Reveal className="hh-head"><p className="hh-kicker">What you get</p><h2>Everything a real app has.<br/>Ready in minutes.</h2></Reveal>
          <div className="hh-bento">
            <Reveal className="hh-tile t-install">
              <div className="hh-tile-copy"><Icon name="download" size={20}/><h3>{bento.install[0]}</h3><p>{bento.install[1]}</p></div>
              <div className="hh-install-demo" aria-hidden="true"><div className="hh-homegrid">{['📷', '🗺️', '🎵', '💬', '📅', '⚙️', '🛒'].map(e => <span key={e}>{e}</span>)}<span className="mine"><img src="/brand/mark-light.png" alt=""/></span></div><div className="hh-sheet"><b>Add to Home Screen</b><small>{brand.domain}</small><em>Add</em></div></div>
            </Reveal>
            <Reveal className="hh-tile t-ind" delay={80}>
              <div className="hh-tile-copy"><Icon name="layers" size={20}/><h3>{bento.industries[0]}</h3><p>{bento.industries[1]}</p></div>
              <div className="hh-emoji-wall" aria-hidden="true">{GROUPS.flatMap(g => g[1]).slice(0, 30).map(k => <span key={k}>{INDUSTRIES[k].emoji}</span>)}</div>
            </Reveal>
            <Reveal className="hh-tile t-book" delay={120}>
              <div className="hh-tile-copy"><Icon name="calendar" size={20}/><h3>{bento.booking[0]}</h3><p>{bento.booking[1]}</p></div>
              <div className="hh-book-demo" aria-hidden="true"><div className="hh-days">{['Mon 12', 'Tue 13', 'Wed 14', 'Thu 15'].map((d, i) => <span key={d} className={i === 1 ? 'on' : ''}>{d.split(' ')[0]}<b>{d.split(' ')[1]}</b></span>)}</div><div className="hh-slots">{['9:00', '10:30', '13:00', '15:30'].map((s, i) => <span key={s} className={i === 2 ? 'on' : ''}>{s}</span>)}</div><div className="hh-paid"><Icon name="check" size={14} stroke={3}/>Booked · Tue 13, 1:00 PM</div></div>
            </Reveal>
            <Reveal className="hh-tile t-leads" delay={60}>
              <div className="hh-tile-copy"><Icon name="chart" size={20}/><h3>{bento.leads[0]}</h3><p>{bento.leads[1]}</p></div>
              <LeadsTile/>
            </Reveal>
            <Reveal className="hh-tile t-brand" delay={100}>
              <div className="hh-tile-copy"><Icon name="palette" size={20}/><h3>{bento.brand[0]}</h3><p>{bento.brand[1]}</p></div>
              <BrandTile/>
            </Reveal>
            <Reveal className="hh-tile t-share" delay={140}>
              <div className="hh-tile-copy"><Icon name="sparkles" size={20}/><h3>{bento.share[0]}</h3><p>{bento.share[1]}</p></div>
              <div className="hh-share-demo" aria-hidden="true"><div className="hh-qr sm">{Array.from({ length: 49 }, (_, i) => <i key={i} className={(i * 29 + (i % 5) * 7) % 5 < 2 || [0, 1, 2, 7, 9, 14, 15, 16, 4, 5, 6, 11, 13, 18, 19, 20, 28, 29, 30, 35, 37, 42, 43, 44].includes(i) ? 'b' : ''}/>)}</div><span className="hh-link-chip">{brand.domain}/app/…<em>Copy</em></span></div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* USE CASES */}
      <section className="hh-sec tint" id="examples">
        <div className="hh-wrap">
          <Reveal className="hh-head row"><div><p className="hh-kicker">Examples</p><h2>See what yours could do.</h2></div><p>Six businesses, six very different apps. Tap any card to start building that app.</p></Reveal>
          <Reveal><UseCases/></Reveal>
        </div>
      </section>

      {/* PRODUCTION */}
      <section className="hh-sec dark" id="production">
        <div className="hh-dark-bg" aria-hidden="true"/>
        <div className="hh-wrap">
          <Reveal className="hh-head light"><p className="hh-kicker">From prototype to production</p><h2>Love your app?<br/>Our team takes it live.</h2><p>Hawk Horizon is backed by real product designers and engineers. Start with the free app, then we build the production version with you.</p></Reveal>
          <div className="hh-journey">{journey.map(([when, title, copy], i) => <Reveal key={title} className="hh-jstep" delay={i * 90}><span className="hh-jdot"/><small>{when}</small><b>{title}</b><p>{copy}</p></Reveal>)}</div>
          <div className="hh-prod">
            <Reveal className="hh-prod-list">{services.map(([t, c]) => <div key={t}><Icon name="check" size={16} stroke={3}/><div><b>{t}</b><small>{c}</small></div></div>)}</Reveal>
            <Reveal className="hh-prod-cta" delay={120}><p>You don&apos;t start development with an idea. You start with an app you&apos;ve already seen, used and validated.</p><a className="hh-btn light" href="#contact">Speak to an app engineer <Icon name="arrowRight" size={15}/></a></Reveal>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="hh-sec" id="faq">
        <div className="hh-wrap hh-faq">
          <Reveal className="hh-faq-side"><p className="hh-kicker">FAQ</p><h2>Questions,<br/>answered.</h2><p>Can&apos;t find what you need? Our team replies within one business day.</p><a className="hh-btn ghost" href="#contact">Ask a question</a></Reveal>
          <Reveal delay={80}><Faq/></Reveal>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="hh-band">
        <div className="hh-wrap"><Reveal className="hh-band-in"><h2>Your app is one sentence away.</h2><p>Describe your business and watch it come to life. It takes about three minutes.</p><IdeaPrompt variant="band"/></Reveal></div>
      </section>

      {/* CONTACT */}
      <section className="hh-sec" id="contact">
        <div className="hh-wrap hh-contact">
          <Reveal className="hh-contact-side"><p className="hh-kicker">Talk to us</p><h2>Already have the idea?<br/>Let&apos;s talk about it.</h2><p>Leave your details and an app specialist will get back to you. No pressure, no jargon.</p>
            <ul><li><Icon name="phone" size={16}/><a href={brand.phoneHref}>{brand.phone}</a></li><li><Icon name="chat" size={16}/><a href={'mailto:' + brand.email}>{brand.email}</a></li><li><Icon name="pin" size={16}/><span>{brand.address}</span></li></ul></Reveal>
          <Reveal className="hh-contact-card" delay={80}><ContactForm/></Reveal>
        </div>
      </section>
    </main>

    <footer className="hh-foot">
      <div className="hh-wrap">
        <div className="hh-foot-top">
          <div className="hh-foot-brand"><a href="#top" aria-label={brand.legal}><Logo light/></a><p>Your business, as an app. Built while you chat.</p><a className="hh-btn brand" href="/build">Build my app <Icon name="arrowRight" size={15}/></a></div>
          <div className="hh-foot-cols">{footerColumns.map(([h, links]) => <div key={h}><p>{h}</p><ul>{links.map(([t, href]) => <li key={t}><a href={href}>{t}</a></li>)}</ul></div>)}
            <div><p>Follow us</p><ul>{brand.socials.map(([t, href]) => <li key={t}><a href={href} target="_blank" rel="noreferrer">{t}</a></li>)}</ul></div></div>
        </div>
        <div className="hh-foot-bottom"><span>© {new Date().getFullYear()} {brand.legal}. All rights reserved.</span><span>{brand.city} · {brand.email}</span></div>
      </div>
    </footer>
  </div>;
}
