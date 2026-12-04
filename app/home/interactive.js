'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Icon from './icons';
import { brand, heroExamples, heroPlaceholders } from './content';
import { AppPhone } from './phones';
import { FEATURES, GROUPS, INDUSTRIES, INDUSTRY_META, featureLabel } from '../../lib/templates';

export function Logo({ className = '', light = false }) {
  return <img className={'hx-logo ' + className} src={light ? '/brand/logo-white.png' : '/brand/logo-dark.png'} alt={brand.name} width="640" height="152"/>;
}

/* Letter-by-letter blur reveal used for every large heading. */
export function Reveal({ as: Tag = 'h2', lines, className, delay = 0, step = 18, fade }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const io = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setShown(true); io.disconnect(); } }, { threshold: 0.2 });
    io.observe(node);
    return () => io.disconnect();
  }, []);
  let count = 0;
  return <Tag ref={ref} className={'hx-reveal ' + (shown ? 'in ' : '') + (className || '')} aria-label={lines.map(l => typeof l === 'string' ? l : l.map(p => p[0]).join('')).join(' ')}>
    {lines.map((line, li) => {
      const parts = typeof line === 'string' ? [[line, '']] : line;
      const total = parts.reduce((n, [t]) => n + t.length, 0);
      let pos = 0;
      const tint = () => {
        if (!fade) return undefined;
        const [start, from, to] = fade[li] || fade[fade.length - 1];
        const f = Math.max(0, Math.min(1, (pos++ / Math.max(1, total - 1) - start) / Math.max(0.01, 1 - start)));
        return 'color-mix(in srgb,' + to + ' ' + Math.round(f * 100) + '%,' + from + ')';
      };
      return <span className="hx-line" key={li} aria-hidden="true">{parts.map(([text, cls], pi) => text.split(' ').map((word, wi, arr) => word && <span className={'hx-word ' + cls} key={pi + '-' + wi}>
        {[...word].map((ch, ci) => <span className="hx-ch" key={ci} style={{ transitionDelay: delay + (count++) * step + 'ms', color: tint() }}>{ch}</span>)}
        {(wi < arr.length - 1 || pi < parts.length - 1) && <span className="hx-sp" data-t={tint() ? 1 : undefined}> </span>}
      </span>))}</span>;
    })}
  </Tag>;
}

export function FadeIn({ children, className = '', as: Tag = 'div', delay = 0, ...rest }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return <Tag ref={ref} className={'hx-fade ' + (shown ? 'in ' : '') + className} style={{ transitionDelay: delay + 'ms' }} {...rest}>{children}</Tag>;
}

export function SiteHeader() {
  const [dark, setDark] = useState(true);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const check = () => {
      const probe = 30;
      setDark([...document.querySelectorAll('[data-header="dark"]')].some(el => { const r = el.getBoundingClientRect(); return r.top <= probe && r.bottom > probe; }));
    };
    check();
    addEventListener('scroll', check, { passive: true });
    addEventListener('resize', check);
    return () => { removeEventListener('scroll', check); removeEventListener('resize', check); };
  }, []);
  return <header className={'hx-header' + (dark ? ' dark' : '') + (open ? ' open' : '')}>
    <div className="hx-hrow">
      <div className="hx-hleft">
        <a className="hx-pill hx-brand" href="#top" aria-label={brand.name + ' home'}><Logo light={dark}/></a>
        <nav className="hx-pill hx-nav" aria-label="Main navigation"><a href="#how">How it works</a><a href="#industries">Industries</a><a href="#examples">Examples</a><a href="#faq">FAQ</a></nav>
      </div>
      <div className="hx-hright">
        <a className="hx-pill hx-call" href={brand.phoneHref}><Icon name="headset" size={24}/><span><small>{brand.phoneLabel}</small><b>{brand.phone}</b></span></a>
        <Link className="hx-cta" href="/build">Build my app</Link>
        <button className="hx-pill hx-burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}><Icon name={open ? 'x' : 'menu'} size={16}/></button>
      </div>
    </div>
    {open && <div className="hx-mobile" onClick={() => setOpen(false)}><a href="#how">How it works</a><a href="#industries">Industries</a><a href="#examples">Examples</a><a href="#faq">FAQ</a><a href={brand.phoneHref}>{brand.phoneLabel}: {brand.phone}</a><Link href="/build">Build my app</Link></div>}
  </header>;
}

/* Thin flowing light lines over the hero, drawn on canvas. */
export function HeroLines() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, raf = 0;
    const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
    const lines = Array.from({ length: 64 }, () => ({ a: rnd() * Math.PI * 2, len: 0.55 + rnd() * 0.9, bend: (rnd() - 0.5) * 1.6, phase: rnd() * 6.28, alpha: 0.08 + rnd() * 0.22 }));
    const stars = Array.from({ length: 70 }, () => ({ x: rnd(), y: rnd(), r: rnd() * 1.1 + 0.2, a: rnd() * 0.5 + 0.1 }));
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const draw = t => {
      ctx.clearRect(0, 0, w, h);
      const cx = w * 0.5, cy = h * 0.47, R = Math.max(w, h);
      for (const s of stars) { ctx.fillStyle = `rgba(190,205,255,${s.a})`; ctx.beginPath(); ctx.arc(s.x * w, s.y * h, s.r, 0, 7); ctx.fill(); }
      ctx.lineWidth = 0.7;
      for (const l of lines) {
        const wob = Math.sin(t / 4200 + l.phase) * 0.12;
        const a = l.a + wob * 0.3, r = R * l.len;
        const ex = cx + Math.cos(a) * r, ey = cy + Math.sin(a) * r;
        const ca = a + l.bend + wob, cr = r * 0.5;
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        grad.addColorStop(0, `rgba(255,255,255,${l.alpha * 1.6})`);
        grad.addColorStop(0.35, `rgba(220,228,255,${l.alpha})`);
        grad.addColorStop(1, 'rgba(220,228,255,0)');
        ctx.strokeStyle = grad;
        ctx.beginPath(); ctx.moveTo(cx, cy);
        ctx.bezierCurveTo(cx + Math.cos(ca) * cr * 0.6, cy + Math.sin(ca) * cr * 0.6, cx + Math.cos(ca - l.bend * 0.6) * cr * 1.4, cy + Math.sin(ca - l.bend * 0.6) * cr * 1.4, ex, ey);
        ctx.stroke();
      }
      if (!reduce) raf = requestAnimationFrame(draw);
    };
    size(); addEventListener('resize', size);
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size); };
  }, []);
  return <canvas ref={ref} className="hx-lines" aria-hidden="true"/>;
}

export function HeroForm() {
  const [idea, setIdea] = useState('');
  const [ph, setPh] = useState(heroPlaceholders[0]);
  useEffect(() => {
    let i = 0, c = 0, del = false, wait = 0;
    const id = setInterval(() => {
      if (wait) { wait--; return; }
      const full = heroPlaceholders[i];
      c += del ? -2 : 1;
      if (!del && c >= full.length) { del = true; wait = 40; }
      if (del && c <= 0) { del = false; i = (i + 1) % heroPlaceholders.length; c = 0; }
      setPh(full.slice(0, Math.max(0, c)));
    }, 45);
    return () => clearInterval(id);
  }, []);
  return <>
    <form className="hx-ask" action="/build">
      <div className="hx-askbox">
        <input name="idea" value={idea} onChange={e => setIdea(e.target.value)} placeholder={ph} aria-label="Describe your app idea" maxLength={300} required/>
        <button className={idea.trim() ? 'ready' : ''}>Build My App <Icon name="arrowRight" size={15}/></button>
      </div>
    </form>
    <div className="hx-tryrow"><p>Just explain your idea, try an example</p>
      <div>{heroExamples.map(([label, icon, text]) => <button key={label} type="button" className={idea === text ? 'on' : ''} onClick={() => setIdea(text)}><Icon name={icon} size={13}/>{label}</button>)}</div>
    </div>
  </>;
}

/* Sticky 3D phone carousel driven by scroll position. */
export function Showcase({ apps }) {
  const ref = useRef(null);
  const [pos, setPos] = useState(0);
  useEffect(() => {
    const on = () => {
      const r = ref.current.getBoundingClientRect();
      const total = r.height - innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / total));
      setPos(p * (apps.length - 1));
    };
    on();
    addEventListener('scroll', on, { passive: true });
    addEventListener('resize', on);
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); };
  }, [apps.length]);
  const active = Math.round(pos);
  return <section className="hx-show" id="examples" ref={ref} style={{ height: apps.length * 600 + 'px' }}>
    <div className="hx-show-stick">
      <div className="hx-show-head">
        <Reveal lines={['NOT A MOCKUP.', 'A WORKING APP FOR EVERY BUSINESS.']} step={12}/>
        <p>Six of the apps people build here. Scroll to flip through them.</p>
      </div>
      <div className="hx-stage">
        {apps.map(([name, screen], i) => {
          const d = i - pos, ad = Math.abs(d);
          const style = {
            transform: `translate(-50%,-50%) translateX(${d * 46}vw) translateZ(${-ad * 140}px) rotateY(${-d * 28}deg) rotateZ(${d * 3}deg) scale(${1 - Math.min(ad, 2) * 0.04})`,
            opacity: ad > 1.6 ? 0 : 1 - Math.max(0, ad - 0.8) * 0.9,
            zIndex: 10 - Math.round(ad * 2),
          };
          return <div className="hx-slot" key={name} style={style} aria-hidden={i !== active}><AppPhone industry={screen}/></div>;
        })}
        <div className="hx-show-label" key={active}>{apps[active][0]}</div>
      </div>
      <div className="hx-show-foot"><span>{String(active + 1).padStart(2, '0')} / {String(apps.length).padStart(2, '0')}</span><Link href="/build">Build yours</Link></div>
    </div>
  </section>;
}

export function Faq({ items }) {
  const [open, setOpen] = useState(0);
  return <div className="hx-faqlist">{items.map(([q, a], i) => <div className={'hx-faqitem' + (open === i ? ' open' : '')} key={q}>
    <button aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}><span>{q}</span><Icon name="chevronDown" size={20} stroke={1.75}/></button>
    <div className="hx-faqbody"><div><p>{a}</p></div></div>
  </div>)}</div>;
}

export function ContactForm() {
  const [state, setState] = useState('');
  async function submit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setState('sending');
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      const out = await res.json();
      if (!res.ok) throw new Error(out.message);
      setState('Thanks. We will be in touch shortly.');
      event.target.reset();
    } catch (e) { setState(e.message || 'Something went wrong. Please try again.'); }
  }
  return <form className="hx-cform" onSubmit={submit}>
    <div className="hx-crow">
      <label className="hx-field"><span className="sr">Name</span><input name="name" placeholder="YOUR NAME" required maxLength={120}/><i/></label>
      <label className="hx-field"><span className="sr">Phone number</span><input name="phone" type="tel" placeholder="PHONE NUMBER" maxLength={40}/><i/></label>
    </div>
    <label className="hx-field"><span className="sr">Email</span><input name="email" type="email" placeholder="EMAIL ADDRESS" required maxLength={200}/><i/></label>
    <div className="hx-csend"><button disabled={state === 'sending'}>Send</button><p role="status">{state === 'sending' ? '' : state}</p></div>
  </form>;
}

/* Horizontal strip that slides on hover near its edges and on press-and-drag, with edge fades. */
export function useSlideStrip() {
  const ref = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: true });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0, speed = 0, drag = null, moved = false;
    const update = () => setEdge({ start: el.scrollLeft < 4, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 4 });
    const loop = () => { if (speed) { el.scrollLeft += speed; update(); raf = requestAnimationFrame(loop); } else raf = 0; };
    const onMove = e => {
      if (drag) { const dx = e.clientX - drag.x; if (Math.abs(dx) > 4 && !moved) { moved = true; el.classList.add('dragging'); } if (!moved) return; el.scrollLeft = drag.left - dx; update(); return; }
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect(), zone = 56, x = e.clientX - r.left;
      const canL = el.scrollLeft > 2, canR = el.scrollLeft + el.clientWidth < el.scrollWidth - 2;
      speed = x < zone && canL ? -Math.ceil((zone - x) / 7) - 1 : x > r.width - zone && canR ? Math.ceil((x - (r.width - zone)) / 7) + 1 : 0;
      if (speed && !raf) raf = requestAnimationFrame(loop);
    };
    const onLeave = () => { speed = 0; };
    const onDown = e => { speed = 0; if (e.pointerType !== 'mouse' || e.button !== 0) return; drag = { x: e.clientX, left: el.scrollLeft }; moved = false; speed = 0; };
    const onUp = () => { drag = null; el.classList.remove('dragging'); };
    const onClick = e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } };
    update();
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('scroll', update, { passive: true });
    el.addEventListener('click', onClick, true);
    addEventListener('pointerup', onUp);
    addEventListener('resize', update);
    return () => { cancelAnimationFrame(raf); el.removeEventListener('pointermove', onMove); el.removeEventListener('pointerleave', onLeave); el.removeEventListener('pointerdown', onDown); el.removeEventListener('scroll', update); el.removeEventListener('click', onClick, true); removeEventListener('pointerup', onUp); removeEventListener('resize', update); };
  }, []);
  const cls = 'hx-strip' + (edge.start ? '' : ' fade-l') + (edge.end ? '' : ' fade-r');
  return [ref, cls];
}

/* Industry configurator: sector tabs, then three columns (businesses · live app · what's inside).
   On desktop/laptop it is a sticky scroll section: scrolling down steps through the sectors. */
const PHONE_H = 566;
export function Explorer() {
  const [group, setGroup] = useState(0);
  const [key, setKey] = useState(GROUPS[0][1][0]);
  const [sticky, setSticky] = useState(false);
  const [dims, setDims] = useState({ step: 0, top: 96, scale: 1, h: null });
  const outer = useRef(null);
  const lock = useRef(0);
  const groupRef = useRef(0);
  const t = INDUSTRIES[key];
  const [tabsRef, tabsCls] = useSlideStrip();

  const apply = i => {
    if (i === groupRef.current) return;
    groupRef.current = i;
    setGroup(i); setKey(GROUPS[i][1][0]);
    const el = tabsRef.current, tab = el?.children[i];
    if (tab) el.scrollTo({ left: tab.offsetLeft - el.clientWidth / 2 + tab.offsetWidth / 2, behavior: 'smooth' });
  };

  useEffect(() => {
    const mq = matchMedia('(min-width: 1024px) and (min-height: 700px)');
    const measure = () => {
      const on = mq.matches && !matchMedia('(prefers-reduced-motion: reduce)').matches;
      setSticky(on);
      if (!on) { setDims(d => ({ ...d, h: null, scale: 1 })); return; }
      const vh = innerHeight, step = Math.round(vh * 0.6);
      const avail = vh - 96 - 40 - 120;
      const scale = Math.max(0.72, Math.min(1, avail / PHONE_H));
      const panel = 120 + PHONE_H * scale;
      const top = Math.max(84, Math.round((vh - panel) / 2) + 20);
      setDims({ step, top, scale, h: panel + step * (GROUPS.length - 1) + 40 });
    };
    measure();
    addEventListener('resize', measure);
    mq.addEventListener?.('change', measure);
    return () => { removeEventListener('resize', measure); mq.removeEventListener?.('change', measure); };
  }, []);

  useEffect(() => {
    if (!sticky) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (Date.now() < lock.current || !outer.current) return;
        const passed = dims.top - outer.current.getBoundingClientRect().top;
        const i = Math.max(0, Math.min(GROUPS.length - 1, Math.floor((passed + dims.step * 0.5) / dims.step)));
        apply(i);
      });
    };
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
    return () => { removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, [sticky, dims]);

  const pickGroup = (i, e) => {
    if (sticky && outer.current) {
      lock.current = Date.now() + 1200;
      const y = outer.current.getBoundingClientRect().top + scrollY - dims.top + i * dims.step;
      apply(i);
      window.scrollTo({ top: y, behavior: 'smooth' });
      return;
    }
    groupRef.current = i; setGroup(i); setKey(GROUPS[i][1][0]);
    e?.currentTarget.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  };

  const panel = <div className={'hx-cfg' + (sticky ? ' is-sticky' : '')} style={sticky ? { top: dims.top, '--s': dims.scale } : undefined}>
    <div className="hx-cfg-tabs-wrap"><div ref={tabsRef} className={'hx-cfg-tabs ' + tabsCls} role="tablist" aria-label="Sectors">{GROUPS.map(([g, keys], i) => <button key={g} role="tab" aria-selected={group === i} className={group === i ? 'on' : ''} onClick={e => pickGroup(i, e)}>{g}</button>)}</div>
      <div className="hx-cfg-progress"><i style={{ width: ((group + 1) / GROUPS.length) * 100 + '%' }}/></div></div>
    <div className="hx-cfg-grid">
      <div className="hx-cfg-list" role="listbox" aria-label="Businesses">
        <p className="hx-cfg-h"><span>{String(group + 1).padStart(2, '0')}</span>{GROUPS[group][0]}</p>
        {GROUPS[group][1].map(k => <button key={k} role="option" aria-selected={k === key} className={k === key ? 'on' : ''} style={{ '--c': INDUSTRIES[k].color }} onClick={() => setKey(k)}>
          <span className="hx-cfg-ico"><Icon name={INDUSTRY_META[k].icon} size={15}/></span>
          <b>{INDUSTRIES[k].label}</b><small>{INDUSTRIES[k].f.length} screens</small>
        </button>)}
      </div>
      <div className="hx-cfg-stage" style={sticky ? { height: PHONE_H * dims.scale + 6 } : undefined}><div className="hx-cfg-phone"><AppPhone industry={key}/></div></div>
      <div className="hx-cfg-info" key={key}>
        <p className="hx-cfg-h">Sample app · {t.label}</p>
        <h3>{t.name}</h3>
        <p className="hx-cfg-tag">{t.tagline}.</p>
        <p className="hx-cfg-sub">{t.f.length} screens included</p>
        <ul>{t.f.map(f => <li key={f}><Icon name={FEATURES[f].icon} size={13}/>{featureLabel(key, f)}</li>)}</ul>
        <Link className="hx-btn-dark" href={'/build?category=' + key}>Build this app <Icon name="arrowRight" size={15}/></Link>
      </div>
    </div>
  </div>;
  return sticky ? <div ref={outer} className="hx-cfg-outer" style={{ height: dims.h }}>{panel}</div> : <div ref={outer}>{panel}</div>;
}

/* App gallery: as the page scrolls, the row of real apps glides sideways (desktop & tablet).
   On phones it is a native swipe row. No buttons. */
const RAIL = ['restaurant', 'salon', 'gym', 'realestate', 'healthcare', 'petshop', 'finance', 'college', 'hotel', 'coffee'];
export function AppRail() {
  const wrap = useRef(null);
  const track = useRef(null);
  const [h, setH] = useState(null);
  const [p, setP] = useState(0);
  const [mode, setMode] = useState('swipe');
  useEffect(() => {
    const measure = () => {
      const pinned = innerWidth > 820 && !matchMedia('(prefers-reduced-motion: reduce)').matches;
      setMode(pinned ? 'pin' : 'swipe');
      if (!pinned || !track.current) { setH(null); return; }
      const extra = Math.max(0, track.current.scrollWidth - innerWidth);
      setH(innerHeight + extra);
    };
    const onScroll = () => {
      const el = wrap.current; if (!el) return;
      const r = el.getBoundingClientRect(), total = el.offsetHeight - innerHeight;
      setP(total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0);
    };
    measure(); onScroll();
    addEventListener('resize', measure); addEventListener('scroll', onScroll, { passive: true });
    return () => { removeEventListener('resize', measure); removeEventListener('scroll', onScroll); };
  }, []);
  const shift = mode === 'pin' && track.current ? -p * Math.max(0, track.current.scrollWidth - innerWidth) : 0;
  return <div ref={wrap} className={'hx-rail-wrap ' + mode} style={h ? { height: h } : undefined}>
    <div className="hx-rail-sticky">
      <div ref={track} className="hx-rail" style={mode === 'pin' ? { transform: `translate3d(${shift}px,0,0)` } : undefined}>
        {RAIL.map(k => { const t = INDUSTRIES[k]; return <article key={k} className="hx-rail-card">
          <div className="hx-rail-stage" style={{ '--c': t.color }}><AppPhone industry={k}/></div>
          <div className="hx-rail-cap"><small>{t.label}</small><b>{t.name}</b><p>{t.f.slice(0, 3).map(f => featureLabel(k, f)).join(' · ')}</p>
            <Link href={'/build?category=' + k}>Build one like this <Icon name="arrowRight" size={14}/></Link></div>
        </article>; })}
      </div>
      {mode === 'pin' && <div className="hx-rail-progress"><i style={{ transform: `scaleX(${0.08 + p * 0.92})` }}/></div>}
    </div>
  </div>;
}

/* Hero phone: cycles through real industry apps, with glass cards that describe the build. */
const HERO_APPS = [
  ['gym', 'I run a gym. Members should book classes.'],
  ['restaurant', 'We\'re a burger place with delivery.'],
  ['salon', 'Hair salon, clients book by phone today.'],
  ['realestate', 'Estate agency, buyers want to book viewings.'],
  ['petshop', 'Pet shop with grooming appointments.'],
];
export function HeroPhone() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => setI(v => (v + 1) % HERO_APPS.length), 5200);
    return () => clearInterval(id);
  }, [paused]);
  const [key, said] = HERO_APPS[i];
  const t = INDUSTRIES[key];
  return <div className="hx-hp" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
    <div className="hx-hp-phone" key={key}><AppPhone industry={key} eager/></div>
    <div className="hx-glass hx-hp-chat" key={'c' + key}><header><span className="hx-chip"><Icon name="chat" size={14}/></span><small>You said</small></header><p>{said}</p></div>
    <div className="hx-glass hx-hp-log" key={'l' + key}><header><span className="hx-chip"><Icon name={INDUSTRY_META[key].icon} size={14}/></span><small>{t.label}</small></header>
      <ul>{t.f.slice(0, 3).map((f, n) => <li key={f} style={{ animationDelay: 0.35 + n * 0.35 + 's' }}><Icon name="check" size={12}/>{featureLabel(key, f)}</li>)}</ul></div>
    <div className="hx-glass hx-hp-color" key={'b' + key}><header><span className="hx-chip"><Icon name="palette" size={14}/></span><small>Brand colour</small></header><div className="hx-hp-sw"><i style={{ background: t.color }}/><b>{t.color.toUpperCase()}</b></div></div>
    <div className="hx-hp-dots">{HERO_APPS.map(([k], n) => <button key={k} aria-label={INDUSTRIES[k].label} className={n === i ? 'on' : ''} onClick={() => setI(n)}/>)}</div>
  </div>;
}

/* How it works: a small browser window replaying the /build experience. */
const HOW = [
  ['01', 'Tell us what you do', 'Pick your industry or describe the business in a sentence. A couple of quick questions, no jargon.'],
  ['02', 'Watch it build, live', 'The screen splits. You keep chatting on the left while your app puts itself together on the right.'],
  ['03', 'Install it in one tap', 'Scan the code, add it to your home screen, share the link. When you want the real thing, we build it with you.'],
];
const HOW_ICONS = ['chat', 'wand', 'qr'];
export function HowItWorks() {
  const [step, setStep] = useState(0);
  const [tick, setTick] = useState(0);
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold: 0.3 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!on) return;
    const id = setInterval(() => setTick(v => v + 1), 120);
    return () => clearInterval(id);
  }, [on]);
  useEffect(() => { if (tick >= 100) { setTick(0); setStep(s => (s + 1) % 3); } }, [tick]);
  const pick = n => { setStep(n); setTick(0); };
  return <div className="hx-how" ref={ref}>
    <ol className="hx-how-steps">{HOW.map(([n, h, p], k) => <li key={n} className={k === step ? 'on' : ''}><button onClick={() => pick(k)}>
      <span className="hx-how-top"><span className="hx-how-ico"><Icon name={HOW_ICONS[k]} size={16}/></span><span className="hx-num">{n}</span></span><b>{h}</b><p>{p}</p><i><em style={{ width: (k === step ? tick : k < step ? 100 : 0) + '%' }}/></i></button></li>)}</ol>
    <div className="hx-win">
      <div className="hx-win-bar"><span/><span/><span/><p>hawkhorizon.app/build</p></div>
      <div className={'hx-win-body s' + step}>
        <div className="hx-win-chat">
          <p className="bot">What kind of business is it?</p>
          <p className="me"><Icon name={INDUSTRY_META.gym.icon} size={13}/> Gym &amp; Fitness</p>
          {step >= 1 && <><p className="bot">What should customers be able to do?</p><p className="me">Classes, memberships, workouts</p></>}
          {step >= 2 && <p className="bot ok"><Icon name="checkCircle" size={13}/> Iron &amp; Oak Fitness is ready.</p>}
          <div className="hx-win-input">Type a message…</div>
        </div>
        <div className="hx-win-app">
          {step === 0 ? <div className="hx-win-empty"><Icon name="phone" size={22}/><b>Your app appears here</b><small>as soon as you answer</small></div>
            : <div className="hx-win-phone"><AppPhone industry="gym"/>{step === 1 && <div className="hx-win-scan" style={{ '--p': tick }}><i/></div>}</div>}
          {step === 2 && <div className="hx-win-qr"><div className="hx-win-qrbox">{Array.from({ length: 49 }, (_, n) => <i key={n} className={(n * 7 + (n % 5)) % 3 ? 'f' : ''}/>)}</div><b>Scan to install</b><small>Add to Home Screen</small></div>}
        </div>
      </div>
    </div>
  </div>;
}

/* Feature tiles */
export function BookingTile() {
  const days = [['Mon', 12], ['Tue', 13], ['Wed', 14], ['Thu', 15]];
  const times = ['9:00', '10:30', '13:00', '15:30'];
  const [d, setD] = useState(1);
  const [t, setT] = useState(2);
  return <div className="hx-tile-demo">
    <div className="hx-days">{days.map(([w, n], k) => <button key={n} className={k === d ? 'on' : ''} onClick={() => setD(k)}><small>{w}</small><b>{n}</b></button>)}</div>
    <div className="hx-times">{times.map((x, k) => <button key={x} className={k === t ? 'on' : ''} onClick={() => setT(k)}>{x}</button>)}</div>
    <p className="hx-booked"><Icon name="check" size={14}/>Booked · {days[d][0]} {days[d][1]}, {times[t]}</p>
  </div>;
}
const LEADS = [['S', 'Sarah · Dental clinic', 'Email captured'], ['M', 'Marco · Restaurant', 'App built'], ['A', 'Aisha · Gym', 'Phone number'], ['T', 'Tom · Plumbing', 'Just arrived']];
export function LeadsTile() {
  const [n, setN] = useState(0);
  useEffect(() => { const id = setInterval(() => setN(v => (v + 1) % LEADS.length), 2600); return () => clearInterval(id); }, []);
  const rows = [0, 1, 2].map(k => LEADS[(n + k) % LEADS.length]);
  return <div className="hx-tile-demo hx-leads">{rows.map(([a, who, what], k) => <div key={who} className={k === 0 ? 'new' : ''}><span>{a}</span><p><b>{who}</b><small>{what}</small></p>{k === 0 && <em>NEW</em>}</div>)}</div>;
}
export function BrandTile() {
  const colors = ['#0b73b9', '#ef4723', '#16a34a', '#7c3aed', '#111827', '#db2777'];
  const [c, setC] = useState(colors[0]);
  return <div className="hx-tile-demo">
    <div className="hx-swatch-row">{colors.map(x => <button key={x} aria-label={x} className={x === c ? 'on' : ''} style={{ background: x }} onClick={() => setC(x)}/>)}</div>
    <div className="hx-mini-app" style={{ '--c': c }}><div><span>B</span><i/><i/></div><button>Book now</button><nav><i/><i/><i/><i/></nav></div>
  </div>;
}
