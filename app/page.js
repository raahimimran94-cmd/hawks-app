import Link from 'next/link';
import '@fontsource/poppins/300.css';
import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import './home/home.css';
import Icon from './home/icons';
import { Phone, PropertyApp, showcaseApps } from './home/phones';
import { SiteHeader, HeroLines, HeroForm, Reveal, FadeIn, Showcase, Faq, ContactForm } from './home/interactive';
import { brand, marquee, stats, steps, productCards, services, faqs, footerColumns } from './home/content';

export const metadata = {
  title: 'Hawk Horizon Digital: Turn one sentence into a working app.',
  description: 'Tell us your idea, and Hawk Horizon will turn it into an interactive mobile app for free.',
};
export const viewport = { themeColor: '#04070f' };

function MiniScreens({ small }) {
  return <div className={'hx-minis' + (small ? ' sm' : '')}>{['#0b73b9', '#e2e8f0', '#e2e8f0', '#e2e8f0', '#10b981'].map((c, i) => <div key={i}><span style={{ background: c }}/><div><i/><i/><i/>{i > 0 && <em/>}</div></div>)}</div>;
}

function StepVisual({ index }) {
  if (index === 0) return <div className="hx-vcard"><p className="hx-vlabel">Tell us about your business</p>
    <div className="hx-bubbles"><div className="me">I run a hair salon and want clients to book in</div><div>Got it. Do people book online today?</div><div className="me">No, just by phone</div></div>
    <div className="hx-done"><Icon name="check" size={16}/><span>That&apos;s everything we need</span></div></div>;
  if (index === 1) return <div className="hx-vcard"><p className="hx-vlabel">Your app, built</p><MiniScreens/><p className="hx-vnote">A complete, connected app, not a single page. Everything appears together, in minutes.</p></div>;
  if (index === 2) return <div className="hx-vcard"><p className="hx-vlabel">Brand kit</p>
    <div className="hx-kit"><span className="hx-kitlogo"><Icon name="sparkles" size={20}/></span><div><b>Aurora</b><small>Logo · generated</small></div></div>
    <p className="hx-vsmall">Accent</p><div className="hx-swatches">{['#0b73b9', '#7c3aed', '#0f766e', '#b45309', '#db2777'].map((c, i) => <span key={c} className={i === 0 ? 'on' : ''} style={{ background: c }}/>)}</div>
    <div className="hx-kitbtn"><b>Book your visit</b><small>Applied across your whole app</small></div></div>;
  return <div className="hx-vcard hx-install"><div className="hx-homescreen">{Array.from({ length: 8 }, (_, i) => <span key={i} className={i === 5 ? 'app' : ''}>{i === 5 && <Icon name="calendar" size={16}/>}<i/></span>)}</div>
    <div className="hx-add"><span><Icon name="plus" size={16}/></span><div><b>Add to Home Screen</b><small>No app store, no review queue</small></div></div>
    <div className="hx-installbtn">Install</div></div>;
}

export default function Home() {
  const grads = ['linear-gradient(160deg,#e9f4fb 0%,#c3e0f3 100%)', 'linear-gradient(160deg,#f1f5f9 0%,#d8dfe9 100%)', 'linear-gradient(160deg,#f3efff 0%,#dcd2ff 100%)', 'linear-gradient(160deg,#e8fbf3 0%,#c4ecdd 100%)'];
  const showcase = [0, 1, 4, 3, 2, 5].map(i => { const [name, Screen] = showcaseApps[i]; return [name, <Screen key={name}/>]; });
  return <div className="hx">
    <SiteHeader/>
    <main id="top">
      <section className="hx-hero" data-header="dark">
        <div className="hx-hero-bg"><HeroLines/><div className="hx-hero-veil"/></div>
        <div className="hx-hero-in">
          <Reveal as="h1" lines={['Your Idea, Engineered', 'Into an App.']} delay={150} step={28} fade={[[0.45, '#ffffff', '#aeb5c4'], [0, '#e3e6ee', '#c4c9d4']]}/>
          <FadeIn className="hx-hero-copy" delay={500}>
            <p className="hx-lead">Tell us your idea, and {brand.name} will turn it into an interactive mobile app for free.</p>
            <HeroForm/>
            <ul className="hx-nos">{['technical brief', 'wireframes', 'development knowledge'].map(t => <li key={t}><Icon name="check" size={15}/><span><b>No</b> {t}</span></li>)}</ul>
          </FadeIn>
        </div>
      </section>

      <section className="hx-marquee" aria-label="Popular industries"><div className="hx-track">{[0, 1, 2, 3].flatMap(k => marquee.map((m, i) => <span key={k + m} aria-hidden={k > 0}><i className={'shape s' + (i % 3)}/>{m}</span>))}</div></section>

      <section className="hx-free">
        <Reveal lines={['YES. THE AI APP', 'BUILDER REALLY IS FREE.']} step={14}/>
        <FadeIn as="p" delay={300}>Create First. Decide What to Do With It Later.</FadeIn>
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
      </section>

      <section className="hx-steps" id="showcase">
        {steps.map(([n, title, copy], i) => <article key={n} className="hx-step">
          <div className="hx-step-vis" style={{ background: grads[i] }}><StepVisual index={i}/></div>
          <div className="hx-step-txt"><span className="hx-num">{n}</span><h3>{title}</h3><p>{copy}</p></div>
        </article>)}
      </section>

      <Showcase apps={showcase}/>

      <div className="hx-product" id="product">
        <section className="hx-tell">
          <div className="hx-tell-bg"/>
          <div className="hx-tell-in">
            <Reveal lines={['Tell it what your', 'business does']} step={22} fade={[[0.3, '#ffffff', '#8d94a5'], [0.25, '#ffffff', '#7d8496']]}/>
            <div className="hx-tell-copy">
              <p>It works out how the app should work. You shouldn&apos;t have to tell an AI how to design every screen, or spend a thousand prompts describing one.</p>
              <div><p className="hx-tell-h">AND WHEN YOU&apos;RE READY, WE CAN FINISH THE JOB.</p><p className="hx-tell-s">From AI-Generated App to a Real Business.</p></div>
            </div>
            <div className="hx-tell-phone"><Phone><PropertyApp/></Phone></div>
          </div>
        </section>
        <section className="hx-think">
          <div className="hx-think-head">
            <Reveal lines={['You explain the business.', brand.name + ' thinks like the product team.']} step={10}/>
            <Link className="hx-btn-dark" href="/chat">Build My App</Link>
          </div>
          <div className="hx-think-grid">{productCards.map(([t, c], i) => <FadeIn as="article" key={t} delay={i * 90} className={i === 0 ? 'first' : ''}><h3>{t}</h3>{i === 1 && <MiniScreens small/>}<p>{c}</p></FadeIn>)}</div>
        </section>
      </div>

      <section className="hx-eng" id="engineering">
        <p className="hx-eyebrow"><span/>From AI app to real business</p>
        <div className="hx-eng-head">
          <Reveal lines={['AI gets you started.', 'A real team can', 'take you further.']} step={14}/>
          <FadeIn as="p">{brand.name} is an AI-powered app builder backed by a real product, UI/UX, engineering and DevOps team. When you&apos;re ready to turn your app into a production application, {brand.name} can take it forward.</FadeIn>
        </div>
        <div className="hx-eng-grid">{services.map(([icon, t, c], i) => <FadeIn as="article" key={t} delay={(i % 3) * 90}><span><Icon name={icon} size={20}/></span><h3>{t}</h3><p>{c}</p></FadeIn>)}</div>
        <FadeIn className="hx-eng-cta"><p>You don&apos;t start development with an idea. You start with an app you&apos;ve already seen, used and validated.</p><a href="#contact">Speak to an App Engineer</a></FadeIn>
      </section>

      <section className="hx-faq" id="faq">
        <p className="hx-eyebrow center">FAQ</p>
        <Reveal lines={['Questions, answered']} step={16}/>
        <Faq items={faqs}/>
      </section>

      <div className="hx-end">
        <section className="hx-contact" id="contact">
          <h2>You already have the idea.<br/>Now see it as an app.</h2>
          <ContactForm/>
        </section>
        <footer className="hx-foot">
          <div className="hx-foot-bg"/>
          <div className="hx-foot-in">
            <div className="hx-foot-cta"><Reveal lines={['Have questions?', 'Let’s talk.']} step={18}/><a href="#contact">Fill in the form</a></div>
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
