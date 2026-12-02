'use client';
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import GeneratedApp from './generated';
import Icon from '../home/icons';
import { INDUSTRIES } from '../../lib/templates';

export default function Shell({ cfg, code }) {
  const [url, setUrl] = useState('');
  const [qr, setQr] = useState('');
  const [copied, setCopied] = useState(false);
  const [prompt, setPrompt] = useState(null);
  const [banner, setBanner] = useState(false);
  const [ios, setIos] = useState(false);
  useEffect(() => {
    const link = location.origin + '/app/' + code;
    setUrl(link);
    QRCode.toDataURL(link, { margin: 1, width: 360, color: { dark: '#0f172a', light: '#ffffff' } }).then(setQr);
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent));
    if (!standalone && !sessionStorage.getItem('hh-banner-' + code)) setBanner(true);
    const onPrompt = e => { e.preventDefault(); setPrompt(e); };
    addEventListener('beforeinstallprompt', onPrompt);
    return () => removeEventListener('beforeinstallprompt', onPrompt);
  }, [code]);
  const copy = async () => { try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch {} };
  const install = async () => { if (prompt) { prompt.prompt(); await prompt.userChoice; setPrompt(null); } };
  const share = () => navigator.share ? navigator.share({ title: cfg.n, url }).catch(() => {}) : copy();
  const t = INDUSTRIES[cfg.i];
  return <div className="sh">
    <div className="sh-mobile">
      <GeneratedApp cfg={cfg}/>
      {banner && <div className="sh-banner">
        <span className="sh-ico" style={{ background: cfg.c }}>{cfg.n[0]?.toUpperCase()}</span>
        <div><b>Install {cfg.n}</b><small>{prompt ? 'Add it to your home screen in one tap' : ios ? <>Tap <Icon name="download" size={11}/> Share, then “Add to Home Screen”</> : 'Open your browser menu, then “Install app”'}</small></div>
        {prompt && <button style={{ background: cfg.c }} onClick={install}>Install</button>}
        <button className="x" aria-label="Dismiss" onClick={() => { setBanner(false); sessionStorage.setItem('hh-banner-' + code, '1'); }}><Icon name="x" size={14}/></button>
      </div>}
    </div>
    <div className="sh-desk">
      <header className="sh-top"><a href="/"><img src="/brand/logo-dark.png" alt="Hawk Horizon Digital"/></a><a className="sh-new" href="/chat">Build another app</a></header>
      <main className="sh-main">
        <section className="sh-info">
          <p className="sh-kicker"><Icon name="sparkles" size={14}/> YOUR APP IS READY</p>
          <h1>{cfg.n}</h1>
          <p className="sh-lead">A {t.noun} app with {cfg.f.length} connected features. Tap around the phone. Everything works.</p>
          <div className="sh-qr">
            {qr ? <img src={qr} alt="QR code to open this app on your phone"/> : <span/>}
            <div><b>Install it on your phone</b><ol><li>Scan this code with your phone camera</li><li>iPhone: tap <b>Share</b> → <b>Add to Home Screen</b></li><li>Android: tap <b>⋮</b> → <b>Install app</b></li></ol></div>
          </div>
          <div className="sh-link"><input readOnly value={url} onFocus={e => e.target.select()} aria-label="App link"/><button onClick={copy}>{copied ? 'Copied!' : 'Copy link'}</button><button className="ghost" onClick={share} aria-label="Share"><Icon name="arrowRight" size={16}/></button></div>
          <div className="sh-cta"><div><b>Love it? Take it live.</b><p>Our team can turn this into the full production app: backend, payments and App Store launch.</p></div><a href="/#contact">Speak to an App Engineer</a></div>
        </section>
        <section className="sh-phone-wrap">
          <div className="sh-phone"><span className="sh-b1"/><span className="sh-b2"/><span className="sh-b3"/><div className="sh-screen"><div className="sh-notch"/><GeneratedApp cfg={cfg}/></div></div>
        </section>
      </main>
    </div>
  </div>;
}
