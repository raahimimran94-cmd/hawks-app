'use client';
import { Component, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Icon from './icons';
import { Logo } from './interactive';
import { brand, nav, heroExamples, heroPlaceholders, heroCycle, howSteps, faqs, useCases, fallbackPhoto } from './content';
import { FEATURES, GROUPS, INDUSTRIES, featureLabel, normalizeApp } from '../../lib/templates';

const GeneratedApp = dynamic(() => import('../app/generated'), { ssr: false, loading: () => null });
const reduce = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Photo with fallbacks: category photo → legacy photo → gradient ---------- */
export const photoFor = (key, n = 1) => [`/media/c/${key}-${n}.jpg`, `/media/${fallbackPhoto[key] || 'i-office'}.jpg`];
export function Photo({ srcs, alt = '', className = '', tint = '#0b73b9' }) {
  const [i, setI] = useState(0);
  useEffect(() => setI(0), [srcs[0]]);
  if (i >= srcs.length) return <span className={'hh-ph ' + className} style={{ background: `linear-gradient(135deg, ${tint}, color-mix(in srgb, ${tint} 40%, #fff))` }} aria-hidden="true"/>;
  return <img className={className} src={srcs[i]} alt={alt} loading="lazy" decoding="async" onError={() => setI(i + 1)}/>;
}

/* ---------- Scroll reveal ---------- */
export function Reveal({ children, as: Tag = 'div', className = '', delay = 0, ...rest }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (reduce()) { setOn(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return <Tag ref={ref} className={'hh-rv ' + (on ? 'in ' : '') + className} style={{ transitionDelay: delay + 'ms' }} {...rest}>{children}</Tag>;
}

/* ---------- Header ---------- */
export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(scrollY > 12);
    on(); addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);
  return <header className={'hh-header' + (scrolled ? ' scrolled' : '') + (open ? ' open' : '')}>
    <div className="hh-wrap hh-header-in">
      <a href="#top" className="hh-brand" aria-label={brand.legal + ' home'}><Logo/></a>
      <nav className="hh-nav" aria-label="Main navigation">{nav.map(([l, h]) => <a key={h} href={h}>{l}</a>)}</nav>
      <div className="hh-header-cta">
        <a className="hh-btn ghost" href="#contact"><Icon name="headset" size={16}/>Talk to an expert</a>
        <a className="hh-btn dark" href="/build">Build my app <Icon name="arrowRight" size={15}/></a>
        <button className="hh-burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}><Icon name={open ? 'x' : 'menu'} size={18}/></button>
      </div>
    </div>
    {open && <div className="hh-mobile" onClick={() => setOpen(false)}>{nav.map(([l, h]) => <a key={h} href={h}>{l}</a>)}<a href="#contact">Talk to an expert</a><a className="hh-btn dark" href="/build">Build my app</a></div>}
  </header>;
}

/* ---------- Idea prompt (hero + final CTA) ---------- */
export function IdeaPrompt({ variant = 'hero' }) {
  const [idea, setIdea] = useState('');
  const [ph, setPh] = useState(heroPlaceholders[0]);
  const ref = useRef(null);
  useEffect(() => {
    if (reduce()) return;
    let i = 0, c = 0, del = false, wait = 0;
    const id = setInterval(() => {
      if (wait) { wait--; return; }
      const full = heroPlaceholders[i];
      c += del ? -3 : 1;
      if (!del && c >= full.length) { del = true; wait = 45; }
      if (del && c <= 0) { del = false; i = (i + 1) % heroPlaceholders.length; c = 0; wait = 6; }
      setPh(full.slice(0, Math.max(0, c)));
    }, 42);
    return () => clearInterval(id);
  }, []);
  const go = e => { e.preventDefault(); const v = idea.trim(); location.assign(v ? '/build?idea=' + encodeURIComponent(v.slice(0, 300)) : '/build'); };
  return <div className={'hh-prompt ' + variant}>
    <form onSubmit={go} className="hh-prompt-box">
      <span className="hh-prompt-ic"><Icon name="sparkles" size={18}/></span>
      <textarea ref={ref} rows={2} value={idea} onChange={e => setIdea(e.target.value)} placeholder={ph || ' '} aria-label="Describe your business" maxLength={300}
        onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) go(e); }}/>
      <button className="hh-btn brand" type="submit">Build my app <Icon name="arrowRight" size={15}/></button>
    </form>
    <div className="hh-chips" role="list">{heroExamples.map(([e, l, text]) => <button key={l} type="button" role="listitem" onClick={() => { setIdea(text); ref.current?.focus(); }}><span aria-hidden="true">{e}</span>{l}</button>)}</div>
  </div>;
}

/* ---------- Mini app (lightweight phone screen used by hero + fallbacks) ---------- */
export function MiniApp({ industry, stage = 9, accent }) {
  const t = INDUSTRIES[industry];
  const c = accent || t.color;
  const feats = t.f.filter(k => k !== 'contact').slice(0, 4);
  const dark = t.arch === 'fitness';
  return <div className={'hh-mini' + (dark ? ' dark' : '')} style={{ '--ac': c }}>
    <div className="hh-mini-status"><b>9:41</b><span><i/><i/><i/></span></div>
    <div className={'hh-mini-head st' + (stage >= 1 ? ' on' : '')}><span className="hh-mini-logo" style={{ background: c }}>{t.name[0]}</span><div><small>Welcome to</small><b>{t.name}</b></div><span className="hh-mini-bell"><Icon name="bell" size={13}/></span></div>
    <div className={'hh-mini-hero st' + (stage >= 2 ? ' on' : '')}><Photo srcs={photoFor(industry, 1)} tint={c}/><div><small>{t.label.toUpperCase()}</small><b>{t.tagline}</b><em style={{ background: c }}>{t.cta} →</em></div></div>
    <div className="hh-mini-tiles">{feats.map((k, i) => <span key={k} className={'st' + (stage >= 3 ? ' on' : '')} style={{ transitionDelay: i * 90 + 'ms' }}><i style={{ color: c, background: `color-mix(in srgb, ${c} 14%, ${dark ? '#111' : '#fff'})` }}><Icon name={FEATURES[k].icon} size={14}/></i>{FEATURES[k].tab}</span>)}</div>
    <div className={'hh-mini-sec st' + (stage >= 4 ? ' on' : '')}><b>Popular</b><small style={{ color: c }}>See all</small></div>
    <div className="hh-mini-list">{t.items.slice(0, 2).map((it, i) => <div key={it.n} className={'st' + (stage >= 4 ? ' on' : '')} style={{ transitionDelay: i * 120 + 'ms' }}><Photo srcs={photoFor(industry, i + 2).concat(photoFor(industry, 1))} tint={c}/><div><b>{it.n}</b><small>{it.d}</small></div><em style={{ background: c }}>{it.p ? '$' + it.p.toLocaleString('en-US') : 'Free'}</em></div>)}</div>
    <div className={'hh-mini-tabs st' + (stage >= 5 ? ' on' : '')}>{['home', ...feats.slice(0, 3)].map((k, i) => <span key={k} style={i === 0 ? { color: c } : undefined}><Icon name={k === 'home' ? 'home' : FEATURES[k].icon} size={15}/></span>)}</div>
  </div>;
}

/* ---------- Hero phone that builds itself ---------- */
export function HeroPhone() {
  const [idx, setIdx] = useState(0);
  const [stage, setStage] = useState(0);
  const key = heroCycle[idx], t = INDUSTRIES[key];
  useEffect(() => {
    if (reduce()) { setStage(9); return; }
    setStage(0);
    const timers = [1, 2, 3, 4, 5, 6].map((s, i) => setTimeout(() => setStage(s), 450 + i * 520));
    timers.push(setTimeout(() => setIdx(n => (n + 1) % heroCycle.length), 6400));
    return () => timers.forEach(clearTimeout);
  }, [idx]);
  const feats = t.f.filter(k => k !== 'contact').slice(0, 3);
  return <div className="hh-hero-stage" style={{ '--ac': t.color }}>
    <div className="hh-glow" aria-hidden="true"/>
    <div className={'hh-float chat' + (stage >= 0 ? ' on' : '')} key={'c' + idx}><span className="hh-av">You</span><p>I run a {t.noun}. Customers should {t.f[0] === 'menu' ? 'order ahead' : FEATURES[t.f[0]].label.toLowerCase()}.</p></div>
    <div className="hh-phone hero"><div className="hh-phone-notch"/><div className="hh-phone-screen"><MiniApp industry={key} stage={stage}/>
      <div className={'hh-building' + (stage >= 6 ? ' done' : '')}><span/><b>{stage >= 6 ? 'App ready' : 'Building ' + t.name + '…'}</b></div></div></div>
    <div className="hh-float feats" key={'f' + idx}>{feats.map((k, i) => <span key={k} className={stage >= 3 + i ? 'on' : ''}><Icon name="check" size={12} stroke={3}/>{featureLabel(key, k)}</span>)}</div>
    <div className={'hh-float brandcard' + (stage >= 2 ? ' on' : '')} key={'b' + idx}><i style={{ background: t.color }}/><div><small>Brand colour</small><b>{t.color.toUpperCase()}</b></div></div>
    <div className="hh-hero-dots" role="tablist" aria-label="Example industries">{heroCycle.map((k, i) => <button key={k} role="tab" aria-selected={i === idx} aria-label={INDUSTRIES[k].label} className={i === idx ? 'on' : ''} onClick={() => setIdx(i)}><span>{INDUSTRIES[k].emoji}</span></button>)}</div>
  </div>;
}

/* ---------- Industry ticker ---------- */
export function Ticker() {
  const keys = GROUPS.flatMap(g => g[1]);
  const half = Math.ceil(keys.length / 2);
  const rows = [keys.slice(0, half), keys.slice(half)];
  return <div className="hh-ticker" aria-label="Industries we design for">{rows.map((row, r) => <div key={r} className={'hh-ticker-row' + (r ? ' rev' : '')}><div>{[...row, ...row].map((k, i) => <a key={k + i} href={'/build?category=' + k} tabIndex={i >= row.length ? -1 : 0} aria-hidden={i >= row.length}><span>{INDUSTRIES[k].emoji}</span>{INDUSTRIES[k].label}</a>)}</div></div>)}</div>;
}

/* ---------- Industry explorer with the real generated app ---------- */
class Boundary extends Component {
  constructor(p) { super(p); this.state = { err: false }; }
  static getDerivedStateFromError() { return { err: true }; }
  componentDidUpdate(prev) { if (prev.resetKey !== this.props.resetKey && this.state.err) this.setState({ err: false }); }
  render() { return this.state.err ? this.props.fallback : this.props.children; }
}
export function AppPreview({ industry, accent }) {
  const cfg = useMemo(() => normalizeApp({ i: industry, ...(accent ? { c: accent } : {}) }), [industry, accent]);
  const fallback = <MiniApp industry={industry} accent={accent}/>;
  return <Boundary resetKey={industry + accent} fallback={fallback}><div className="hh-gen"><GeneratedApp key={industry + (accent || '')} cfg={cfg} compact splash={false}/></div></Boundary>;
}
export function Explorer() {
  const [g, setG] = useState(0);
  const [key, setKey] = useState('restaurant');
  const t = INDUSTRIES[key];
  const pick = (gi) => { setG(gi); setKey(GROUPS[gi][1][0]); };
  return <div className="hh-explorer">
    <div className="hh-tabs" role="tablist" aria-label="Industry groups">{GROUPS.map(([label], i) => <button key={label} role="tab" aria-selected={g === i} className={g === i ? 'on' : ''} onClick={() => pick(i)}>{label}</button>)}</div>
    <div className="hh-ex-grid">
      <div className="hh-ex-side">
        <div className="hh-ex-chips">{GROUPS[g][1].map(k => <button key={k} className={k === key ? 'on' : ''} onClick={() => setKey(k)}><span>{INDUSTRIES[k].emoji}</span>{INDUSTRIES[k].label}</button>)}</div>
        <div className="hh-ex-info" key={key}>
          <p className="hh-kicker" style={{ color: t.color === '#c6f432' ? '#65a30d' : t.color }}>{t.emoji} {t.label}</p>
          <h3>{t.name}</h3>
          <p className="hh-ex-tag">{t.tagline}. A {t.noun} app with the features that actually fit, nothing you don&apos;t need.</p>
          <ul>{t.f.map((k, i) => <li key={k} style={{ animationDelay: i * 50 + 'ms' }}><span style={{ color: t.color === '#c6f432' ? '#65a30d' : t.color }}><Icon name={FEATURES[k].icon} size={16}/></span><div><b>{featureLabel(key, k)}</b><small>{FEATURES[k].hint}</small></div></li>)}</ul>
          <div className="hh-ex-cta"><a className="hh-btn dark" href={'/build?category=' + key}>Build my {t.label.toLowerCase()} app <Icon name="arrowRight" size={15}/></a><small>Free · about 3 minutes</small></div>
        </div>
      </div>
      <div className="hh-ex-phone"><div className="hh-phone"><div className="hh-phone-notch"/><div className="hh-phone-screen"><AppPreview industry={key}/></div></div><p className="hh-ex-hint">↑ Live app. Tap around.</p></div>
    </div>
  </div>;
}

/* ---------- How it works: split-screen story ---------- */
export function HowItWorks() {
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || reduce()) return;
    const id = setTimeout(() => setStep(s => (s + 1) % 3), 4200);
    return () => clearTimeout(id);
  }, [step, paused]);
  return <div className="hh-how" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
    <ol className="hh-how-steps">{howSteps.map(([k, title, copy], i) => <li key={k}><button className={step === i ? 'on' : ''} onClick={() => setStep(i)} aria-current={step === i}>
      <span className="hh-how-n">{String(i + 1).padStart(2, '0')}</span><div><b>{title}</b><p>{copy}</p></div><i className="hh-how-bar"><em key={step === i ? 'a' + step : 'x'}/></i></button></li>)}</ol>
    <div className={'hh-split s' + step} aria-hidden="true">
      <div className="hh-split-top"><span/><span/><span/><b>hawkhorizon.app/build</b></div>
      <div className="hh-split-body">
        <div className="hh-split-chat">
          <p className="bot">What kind of business are you building for?</p>
          <p className="me">🍽️ Restaurant</p>
          <p className="bot">What should we call it?</p>
          <p className="me">The Corner Table</p>
          {step >= 1 && <p className="bot">Building your app now ✨</p>}
          {step >= 2 && <p className="bot">Done! Scan the code to install it.</p>}
          <div className="hh-split-input"><span>Type a message…</span><i><Icon name="arrowRight" size={12}/></i></div>
        </div>
        <div className="hh-split-app">
          {step === 0 && <div className="hh-split-empty"><Icon name="phone" size={28}/><b>Your app appears here</b><small>as soon as you answer</small></div>}
          {step === 1 && <div className="hh-phone sm"><div className="hh-phone-notch"/><div className="hh-phone-screen"><BuildingMini/></div></div>}
          {step === 2 && <div className="hh-split-install"><div className="hh-qr">{Array.from({ length: 81 }, (_, i) => <i key={i} className={(i * 37 + (i % 7) * 11) % 5 < 2 || [0, 1, 2, 9, 11, 18, 19, 20, 6, 7, 8, 15, 17, 24, 25, 26, 54, 55, 56, 63, 65, 72, 73, 74].includes(i) ? 'b' : ''}/>)}</div><div className="hh-home-icons">{['🍽️', '📷', '🎵', '💬'].map((e, i) => <span key={e} className={i === 0 ? 'mine' : ''}>{e}</span>)}</div><b>Added to home screen</b></div>}
        </div>
      </div>
    </div>
  </div>;
}
function BuildingMini() {
  const [s, setS] = useState(0);
  useEffect(() => { const t = [1, 2, 3, 4, 5].map((v, i) => setTimeout(() => setS(v), 300 + i * 450)); return () => t.forEach(clearTimeout); }, []);
  return <MiniApp industry="restaurant" stage={s}/>;
}

/* ---------- Bento: colour picker tile ---------- */
export function BrandTile() {
  const colors = ['#0b73b9', '#ef4723', '#16a34a', '#7c3aed', '#111827', '#db2777'];
  const [c, setC] = useState(colors[0]);
  return <div className="hh-brandtile">
    <div className="hh-swatches">{colors.map(x => <button key={x} aria-label={'Use colour ' + x} className={x === c ? 'on' : ''} style={{ background: x }} onClick={() => setC(x)}/>)}</div>
    <div className="hh-brand-demo" style={{ '--ac': c }}><span className="hh-bd-logo">C</span><div className="hh-bd-lines"><i/><i/></div><span className="hh-bd-btn">Book now</span><div className="hh-bd-tabs"><i/><i/><i/><i/></div></div>
  </div>;
}
export function LeadsTile() {
  const rows = [['S', 'Sarah · Dental clinic', 'Email captured'], ['M', 'Marco · Restaurant', 'App built'], ['A', 'Aisha · Gym', 'Started building'], ['T', 'Tom · Plumbing', 'Phone captured']];
  const [n, setN] = useState(2);
  useEffect(() => { if (reduce()) { setN(4); return; } const id = setInterval(() => setN(x => x >= 4 ? 1 : x + 1), 1800); return () => clearInterval(id); }, []);
  return <div className="hh-leads">{rows.slice(0, n).map(([a, who, what], i) => <div key={who} className={i === n - 1 ? 'new' : ''}><span>{a}</span><div><b>{who}</b><small>{what}</small></div>{i === n - 1 && <em>New</em>}</div>)}</div>;
}

/* ---------- Use cases carousel ---------- */
export function UseCases() {
  const ref = useRef(null);
  const scroll = d => ref.current?.scrollBy({ left: d * (ref.current.clientWidth * 0.8), behavior: 'smooth' });
  return <div className="hh-cases">
    <div className="hh-cases-nav"><button aria-label="Previous" onClick={() => scroll(-1)}><Icon name="chevronRight" size={18} style={{ transform: 'rotate(180deg)' }}/></button><button aria-label="Next" onClick={() => scroll(1)}><Icon name="chevronRight" size={18}/></button></div>
    <div className="hh-cases-track" ref={ref}>{useCases.map(([key, title, copy]) => { const t = INDUSTRIES[key]; return <a key={key} href={'/build?category=' + key} className="hh-case">
      <div className="hh-case-img"><Photo srcs={photoFor(key, 1)} alt="" tint={t.color}/><span>{t.emoji} {t.label}</span></div>
      <div className="hh-case-body"><b>{title}</b><p>{copy}</p><div className="hh-case-feats">{t.f.slice(0, 3).map(k => <span key={k}>{featureLabel(key, k)}</span>)}</div><em>Build this app <Icon name="arrowRight" size={13}/></em></div>
    </a>; })}</div>
  </div>;
}

/* ---------- FAQ ---------- */
export function Faq() {
  const [open, setOpen] = useState(0);
  return <div className="hh-faq-list">{faqs.map(([q, a], i) => <div key={q} className={'hh-faq-item' + (open === i ? ' open' : '')}>
    <button aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}><span>{q}</span><i><Icon name="plus" size={16}/></i></button>
    <div className="hh-faq-a"><div><p>{a}</p></div></div>
  </div>)}</div>;
}

/* ---------- Contact form (saves to admin "Website enquiries") ---------- */
export function ContactForm() {
  const [state, setState] = useState('');
  const [ok, setOk] = useState(false);
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setState('sending'); setOk(false);
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(out.message);
      setOk(true); setState('Thanks! Our team will be in touch shortly.');
      form.reset();
    } catch (e) { setState(e.message || 'Something went wrong. Please try again.'); }
  }
  return <form className="hh-form" onSubmit={submit}>
    <label><span>Your name</span><input name="name" required maxLength={120} autoComplete="name" placeholder="Jane Smith"/></label>
    <label><span>Phone number</span><input name="phone" type="tel" maxLength={40} autoComplete="tel" placeholder="+1 555 123 4567"/></label>
    <label className="full"><span>Email address</span><input name="email" type="email" required maxLength={200} autoComplete="email" placeholder="you@business.com"/></label>
    <div className="full hh-form-foot"><button className="hh-btn brand" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send message'} <Icon name="arrowRight" size={15}/></button>
      <p role="status" className={ok ? 'ok' : state && state !== 'sending' ? 'err' : ''}>{state === 'sending' ? '' : state}</p></div>
  </form>;
}
