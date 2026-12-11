'use client';
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import GeneratedApp from './generated';
import EmailLink from '../email-link';
import MeetingDialog from './meeting';
import Icon from '../home/icons';
import { brand } from '../home/content';
import { COLORS, FEATURES, INDUSTRIES, STYLES, encodeApp, featureLabel, normalizeApp } from '../../lib/templates';

const AVATARS = ['av1', 'av3', 'av2'];
const Avatars = () => <span className="en-avs">{AVATARS.map(x => <img key={x} src={'/media/' + x + '.jpg'} alt=""/>)}</span>;

function EngineerPanel({ onSchedule }) {
  return <section className="en-card" aria-label="App engineer consultation">
    <div className="en-head"><Avatars/><p>Talk to an App Engineer</p></div>
    <b>Love it? Take it live.</b>
    <p>Discuss the full production app, including backend, payments and App Store launch.</p>
    <div className="en-btns">
      <a className="en-call" href={brand.phoneHref}><Icon name="phoneCall" size={13}/> Call an App Engineer</a>
      <button type="button" className="en-schedule" onClick={onSchedule}><Icon name="calendar" size={13}/>Schedule a Meeting</button>
    </div>
  </section>;
}

export function EngineerPop() {
  return <a className="en-trigger" href={brand.phoneHref}><Avatars/><b>Call an App Engineer</b></a>;
}

export default function Shell({ cfg: initial, code: initialCode, meetingContact }) {
  const [meeting, setMeeting] = useState(false);
  const [cfg, setCfg] = useState(initial);
  const [code, setCode] = useState(initialCode);
  const [url, setUrl] = useState('');
  const [qr, setQr] = useState('');
  const [copied, setCopied] = useState(false);
  const [prompt, setPrompt] = useState(null);
  const [banner, setBanner] = useState(false);
  const [ios, setIos] = useState(false);
  const [showIosHelp, setShowIosHelp] = useState(false);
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
    {meeting && <MeetingDialog appCode={code} appName={cfg.n} contact={meetingContact} onClose={() => setMeeting(false)}/>}
    <div className="sh-mobile">
      <GeneratedApp cfg={cfg} splash={false} engineer={<div className="en-mobile-actions">
        <EngineerPop/>
        <button type="button" className="en-schedule" onClick={() => setMeeting(true)}><Icon name="calendar" size={13}/>Schedule a Meeting</button>
      </div>}/>
      {banner && <div className="sh-banner" style={showIosHelp ? { flexWrap: 'wrap' } : undefined}>
        <span className="sh-ico" style={{ background: cfg.c }}>{cfg.n[0]?.toUpperCase()}</span>
        <div><b>Install {cfg.n}</b><small>{prompt ? 'Add it to your home screen in one tap' : ios ? <>Tap <Icon name="download" size={11}/> Share, then “Add to Home Screen”</> : 'Open your browser menu, then “Install app”'}</small></div>
        {ios ? <button type="button" style={{ background: cfg.c }} aria-expanded={showIosHelp} aria-controls="ios-install-help" onClick={() => setShowIosHelp(open => !open)}>Install</button> : prompt && <button style={{ background: cfg.c }} onClick={install}>Install</button>}
        {ios && <div id="ios-install-help" hidden={!showIosHelp} style={{ flexBasis: '100%' }}><small>Open this link in Safari, tap Share, then Add to Home Screen. If you see Open as Web App, turn it off to open the link in Safari from the icon. Tap Add.</small></div>}
        <button className="x" aria-label="Dismiss" onClick={() => { setBanner(false); sessionStorage.setItem('hh-banner', '1'); }}><Icon name="x" size={14}/></button>
      </div>}
    </div>
    <div className="sh-desk">
      <header className="sh-top"><a href="/"><img src="/brand/logo-dark.png" alt="Hawk Horizon Apps"/></a><div><EmailLink className="sh-new" email={brand.email} subject={cfg.n + ' support'}><Icon name="headset" size={15}/>Support</EmailLink></div></header>
      <main className="sh-main">
        <section className="sh-info">
          <p className="sh-kicker"><Icon name="sparkles" size={14}/> YOUR APP IS READY</p>
          <h1>{cfg.n}</h1>
          <p className="sh-lead">A {t.noun} app with {screens.length} connected screens. Explore the screens in the phone preview.</p>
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
          <EngineerPanel onSchedule={() => setMeeting(true)}/>
        </section>
        <section className="sh-phone-wrap">
          <div className="sh-device">{[['iphone', 'iPhone'], ['android', 'Android']].map(([k, l]) => <button key={k} className={device === k ? 'on' : ''} onClick={() => setDevice(k)}>{l}</button>)}</div>
          <div className={'sh-phone ' + device}><span className="sh-b1"/><span className="sh-b2"/><span className="sh-b3"/><div className="sh-screen"><div className="sh-notch"/><GeneratedApp key={rev + device} cfg={cfg} goto={goto} splash={false} engineer={<EngineerPop/>}/></div></div>
          <small className="sh-hint">↑ This is your real app. Click anything.</small>
        </section>
      </main>
    </div>
  </div>;
}
