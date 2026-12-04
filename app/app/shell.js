'use client';
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import GeneratedApp from './generated';
import Icon from '../home/icons';
import { brand } from '../home/content';
import { COLORS, FEATURES, INDUSTRIES, STYLES, encodeApp, featureLabel, normalizeApp } from '../../lib/templates';

// Details the visitor already gave in the /build chat, if this is their app.
function buildContact() {
  try { const a = JSON.parse(localStorage.getItem('hh-build-v3'))?.a || {}; return { name: a.first || '', email: a.email || '', phone: a.phone || '', business: a.business || '' }; } catch { return {}; }
}

// Call-back request to the Hawk Horizon team (saved with the contact form).
function useCallback(appName) {
  const [state, setState] = useState('');
  const send = async ({ name, email, phone }) => {
    setState('sending');
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: (name + ' · ' + appName + ' (call back)').slice(0, 120), email, phone }) });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(out.message);
      setState('sent');
    } catch (e) { setState(e.message || 'Couldn’t send that. Please call us instead.'); }
  };
  return [state, send];
}

const AVATARS = ['av1', 'av3', 'av2'];
const Avatars = () => <span className="en-avs">{AVATARS.map(x => <img key={x} src={'/media/' + x + '.jpg'} alt=""/>)}</span>;

function CallbackForm({ appName, onDone }) {
  const [known, setKnown] = useState({});
  const [f, setF] = useState({ name: '', email: '', phone: '' });
  const [state, send] = useCallback(appName);
  useEffect(() => { const k = buildContact(); setKnown(k); setF({ name: k.name || '', email: k.email || '', phone: k.phone || '' }); }, []);
  useEffect(() => { if (state === 'sent') onDone?.(); }, [state]);
  if (state === 'sent') return <p className="en-ok"><Icon name="checkCircle" size={14}/> Thanks{f.name ? ', ' + f.name : ''}. An engineer will call {f.phone || 'you'} shortly.</p>;
  const ready = known.email && known.phone;
  return <form className="en-form" onSubmit={e => { e.preventDefault(); send(f); }}>
    {!ready && <>
      <input required maxLength={80} placeholder="Your name" value={f.name} onChange={e => setF({ ...f, name: e.target.value })}/>
      <input required type="tel" maxLength={30} placeholder="Phone number" value={f.phone} onChange={e => setF({ ...f, phone: e.target.value })}/>
      <input required type="email" maxLength={200} placeholder="Email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })}/>
    </>}
    <button disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : ready ? 'Call me back on ' + known.phone : 'Request a call back'}</button>
    {state && state !== 'sending' && <p className="en-err">{state}</p>}
  </form>;
}

// Left column card on the app page.
function EngineerPanel({ appName }) {
  const [open, setOpen] = useState(false);
  return <div className="en-card">
    <div className="en-head"><Avatars/><p><span className="en-dot"/>App engineers online now</p></div>
    <b>Love it? Take it live.</b>
    <p>Talk to an App Engineer about the full production app: backend, payments and App Store launch. Free, no obligation.</p>
    <div className="en-btns"><a className="en-call" href={brand.phoneHref}><Icon name="phoneCall" size={13}/> Call {brand.phone}</a>{!open && <button className="en-ghost" onClick={() => setOpen(true)}>Request a call back</button>}</div>
    {open && <CallbackForm appName={appName}/>}
  </div>;
}

// Small widget inside the phone: slides in from the left after a few seconds.
function EngineerPop({ appName }) {
  const [show, setShow] = useState(false);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(false);
  useEffect(() => {
    if (sessionStorage.getItem('hh-eng-x') || matchMedia('(display-mode: standalone)').matches || navigator.standalone) return;
    const id = setTimeout(() => setShow(true), 6000);
    return () => clearTimeout(id);
  }, []);
  if (!show) return null;
  const close = e => { e?.stopPropagation(); setShow(false); sessionStorage.setItem('hh-eng-x', '1'); };
  if (!open) return <div className="en-pop" role="button" tabIndex={0} onClick={() => setOpen(true)} onKeyDown={e => e.key === 'Enter' && setOpen(true)}>
    <Avatars/><span><b>Talk to an App Engineer</b><small><i className="en-dot"/>Online · free call</small></span>
    <button aria-label="Close" onClick={close}><Icon name="x" size={11}/></button>
  </div>;
  return <div className="en-pop open">
    <div className="en-pop-top"><Avatars/><button aria-label="Close" onClick={close}><Icon name="x" size={12}/></button></div>
    <b>Want {appName} built for real?</b>
    <p>An engineer can walk you through backend, payments and the App Store launch.</p>
    <a className="en-call" href={brand.phoneHref}><Icon name="phoneCall" size={12}/> Call now</a>
    {form ? <CallbackForm appName={appName}/> : <button className="en-ghost" onClick={() => setForm(true)}>Request a call back</button>}
  </div>;
}

export default function Shell({ cfg: initial, code: initialCode }) {
  const [cfg, setCfg] = useState(initial);
  const [code, setCode] = useState(initialCode);
  const [url, setUrl] = useState('');
  const [qr, setQr] = useState('');
  const [copied, setCopied] = useState(false);
  const [prompt, setPrompt] = useState(null);
  const [banner, setBanner] = useState(false);
  const [ios, setIos] = useState(false);
  const [tab, setTab] = useState('install');
  const [device, setDevice] = useState('iphone');
  const [goto, setGoto] = useState(null);
  const [rev, setRev] = useState(0);
  useEffect(() => {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent));
    if (!standalone && !sessionStorage.getItem('hh-banner')) setBanner(true);
    if (location.hash === '#customize') setTab('customize');
    const onPrompt = e => { e.preventDefault(); setPrompt(e); };
    addEventListener('beforeinstallprompt', onPrompt);
    return () => removeEventListener('beforeinstallprompt', onPrompt);
  }, []);
  useEffect(() => {
    const link = location.origin + '/app/' + code;
    setUrl(link);
    QRCode.toDataURL(link, { margin: 1, width: 360, color: { dark: '#0f172a', light: '#ffffff' } }).then(setQr);
  }, [code]);
  const update = patch => {
    const next = normalizeApp({ ...cfg, ...patch });
    const c = encodeApp(next);
    setCfg(next); setCode(c);
    history.replaceState(null, '', '/app/' + c + location.hash);
  };
  const copy = async () => { try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch {} };
  const install = async () => { if (prompt) { prompt.prompt(); await prompt.userChoice; setPrompt(null); } };
  const share = () => navigator.share ? navigator.share({ title: cfg.n, url }).catch(() => {}) : copy();
  const t = INDUSTRIES[cfg.i];
  const screens = ['home', ...cfg.f, ...(cfg.f.some(k => k === 'menu' || k === 'shop') ? ['cart'] : []), 'profile'];
  const screenName = k => k === 'home' ? 'Home' : k === 'cart' ? 'Basket' : k === 'profile' ? 'Account' : featureLabel(cfg.i, k);
  return <div className="sh">
    <div className="sh-mobile">
      <GeneratedApp cfg={cfg}/>
      <EngineerPop appName={cfg.n}/>
      {banner && <div className="sh-banner">
        <span className="sh-ico" style={{ background: cfg.c }}>{cfg.n[0]?.toUpperCase()}</span>
        <div><b>Install {cfg.n}</b><small>{prompt ? 'Add it to your home screen in one tap' : ios ? <>Tap <Icon name="download" size={11}/> Share, then “Add to Home Screen”</> : 'Open your browser menu, then “Install app”'}</small></div>
        {prompt && <button style={{ background: cfg.c }} onClick={install}>Install</button>}
        <button className="x" aria-label="Dismiss" onClick={() => { setBanner(false); sessionStorage.setItem('hh-banner', '1'); }}><Icon name="x" size={14}/></button>
      </div>}
    </div>
    <div className="sh-desk">
      <header className="sh-top"><a href="/"><img src="/brand/logo-dark.png" alt="Hawk Horizon Apps"/></a><div><a className="sh-ghost" href="/#contact">Talk to an expert</a><a className="sh-new" href="/chat">Build another app</a></div></header>
      <main className="sh-main">
        <section className="sh-info">
          <p className="sh-kicker"><Icon name="sparkles" size={14}/> YOUR APP IS READY</p>
          <h1>{cfg.n}</h1>
          <p className="sh-lead">A {t.noun} app with {screens.length} connected screens. Click around the phone. Everything works: tap any button, form or tab.</p>
          <div className="sh-tabs" role="tablist">{[['install', 'Install & share'], ['customize', 'Customize'], ['screens', 'Screens']].map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>
          {tab === 'install' && <div className="sh-panel">
            <div className="sh-qr">{qr ? <img src={qr} alt="QR code to open this app on your phone"/> : <span/>}
              <div><b>Install it on your phone</b><ol><li>Scan this code with your phone camera</li><li>iPhone: tap <b>Share</b> → <b>Add to Home Screen</b></li><li>Android: tap <b>⋮</b> → <b>Install app</b></li></ol></div></div>
            <div className="sh-link"><input readOnly value={url} onFocus={e => e.target.select()} aria-label="App link"/><button onClick={copy}>{copied ? 'Copied!' : 'Copy link'}</button><button className="ghost" onClick={share} aria-label="Share"><Icon name="arrowRight" size={16}/></button></div>
          </div>}
          {tab === 'customize' && <div className="sh-panel sh-custom">
            <label>App name<input value={cfg.n} maxLength={60} onChange={e => update({ n: e.target.value })}/></label>
            <p>Brand colour</p><div className="sh-colors">{COLORS.map(([c, n]) => <button key={c} aria-label={n} title={n} style={{ background: c }} className={cfg.c === c ? 'on' : ''} onClick={() => update({ c })}/>)}</div>
            <p>Style</p><div className="sh-chips">{STYLES.map(([k, n]) => <button key={k} className={cfg.s === k ? 'on' : ''} onClick={() => update({ s: k })}>{n}</button>)}</div>
            <p>Features <small>(up to 6, picked for a {t.noun})</small></p><div className="sh-chips">{t.f.map(k => { const on = cfg.f.includes(k); return <button key={k} className={on ? 'on' : ''} onClick={() => { const f = on ? cfg.f.filter(x => x !== k) : cfg.f.length < 6 ? [...cfg.f, k] : cfg.f; if (f.length) { update({ f }); setRev(r => r + 1); } }}>{on ? '✓ ' : '+ '}{featureLabel(cfg.i, k)}</button>; })}</div>
            <small className="sh-note">Changes apply instantly. Your link and QR code update too.</small>
          </div>}
          {tab === 'screens' && <div className="sh-panel"><p className="sh-p">Jump straight to any screen in the phone:</p><div className="sh-chips">{screens.map(k => <button key={k} onClick={() => setGoto({ view: k, at: Date.now() })}>{screenName(k)}</button>)}</div></div>}
          <EngineerPanel appName={cfg.n}/>
        </section>
        <section className="sh-phone-wrap">
          <div className="sh-device">{[['iphone', 'iPhone'], ['android', 'Android']].map(([k, l]) => <button key={k} className={device === k ? 'on' : ''} onClick={() => setDevice(k)}>{l}</button>)}</div>
          <div className={'sh-phone ' + device}><span className="sh-b1"/><span className="sh-b2"/><span className="sh-b3"/><div className="sh-screen"><div className="sh-notch"/><GeneratedApp key={rev + device} cfg={cfg} goto={goto} splash={rev === 0 && device === 'iphone'}/><EngineerPop appName={cfg.n}/></div></div>
          <small className="sh-hint">↑ This is your real app. Click anything.</small>
        </section>
      </main>
    </div>
  </div>;
}
