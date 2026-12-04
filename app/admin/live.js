'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Icon from '../home/icons';

// Tawk.to-style live alerts. Polls the live feed; on a new visitor, email, phone number or
// enquiry it starts a siren that keeps repeating until the admin comes back to this tab
// (switches to it, clicks, presses a key, or presses "Stop alarm").
const POLL = 5000;
const PERIOD = 2.4;           // seconds between siren wails
const TYPES = {
  visit: { icon: 'user', title: 'New visitor on Build page' },
  email: { icon: 'chat', title: 'Email captured' },
  phone: { icon: 'phone', title: 'Phone number captured · app built' },
  enquiry: { icon: 'bell', title: 'New website enquiry' },
};

// One rising-and-falling siren wail starting at time t.
function wail(ctx, out, t) {
  const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
  o.type = 'sawtooth'; o2.type = 'square';
  f.type = 'lowpass'; f.frequency.value = 2600;
  [o, o2].forEach((osc, k) => {
    const d = k ? 0.5 : 1;
    osc.frequency.setValueAtTime(620 * d, t);
    osc.frequency.linearRampToValueAtTime(1250 * d, t + 0.75);
    osc.frequency.linearRampToValueAtTime(620 * d, t + 1.5);
    osc.connect(f); osc.start(t); osc.stop(t + 1.6);
  });
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.22, t + 0.06);
  g.gain.setValueAtTime(0.22, t + 1.35);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
  f.connect(g).connect(out);
}

export default function AdminLive() {
  const [toasts, setToasts] = useState([]);
  const [sound, setSound] = useState(true);
  const [armed, setArmed] = useState(false);
  const [perm, setPerm] = useState('default');
  const [online, setOnline] = useState([]);
  const [error, setError] = useState(false);
  const [ringing, setRinging] = useState(false);
  const seen = useRef({ leads: {}, enquiries: new Set(), since: null, primed: false, loadedAt: Date.now() });
  const ctx = useRef(null);
  const alarm = useRef({ active: false, out: null, until: 0, timer: null, flash: null, startedAt: 0, count: 0, title: '' });
  const baseTitle = useRef('');

  const audio = () => {
    if (!ctx.current) { try { ctx.current = new (window.AudioContext || window.webkitAudioContext)(); } catch {} }
    const c = ctx.current;
    if (c && c.state !== 'running') c.resume?.().then(() => setArmed(c.state === 'running')).catch(() => {});
    setArmed(c?.state === 'running');
    return c;
  };

  // Keep the siren scheduled ~30s ahead on the audio clock, so it keeps going even when
  // the browser slows down timers in a background tab.
  const schedule = () => {
    const a = alarm.current, c = ctx.current;
    if (!a.active || !c || !a.out) return;
    if (!a.until || a.until < c.currentTime) a.until = c.currentTime + 0.05;
    while (a.until < c.currentTime + 30) { wail(c, a.out, a.until); a.until += PERIOD; }
  };

  const stopAlarm = () => {
    const a = alarm.current;
    if (!a.active) return;
    a.active = false;
    clearInterval(a.timer); clearInterval(a.flash);
    if (a.out) { try { a.out.gain.cancelScheduledValues(0); a.out.gain.value = 0; a.out.disconnect(); } catch {} a.out = null; }
    a.until = 0; a.count = 0;
    document.title = baseTitle.current;
    setRinging(false);
    setToasts(t => t.map(x => ({ ...x, ack: true })));
    setTimeout(() => setToasts(t => t.filter(x => !x.ack)), 10000);
  };

  const startAlarm = title => {
    const a = alarm.current;
    a.count += 1; a.title = title;
    if (a.active) return;
    a.active = true; a.startedAt = Date.now();
    a.hadFocus = document.hasFocus() && document.visibilityState === 'visible';
    setRinging(true);
    const c = localStorage.getItem('hh-sound') !== 'off' ? audio() : null;
    if (c) { a.out = c.createGain(); a.out.gain.value = 1; a.out.connect(c.destination); schedule(); a.timer = setInterval(schedule, 10000); }
    let on = false;
    a.flash = setInterval(() => { on = !on; document.title = on ? '🚨 (' + a.count + ') ' + a.title : baseTitle.current; }, 1000);
  };

  useEffect(() => {
    baseTitle.current = document.title;
    setSound(localStorage.getItem('hh-sound') !== 'off');
    if ('Notification' in window) setPerm(Notification.permission);
    // Coming back to the tab stops the alarm. If the tab was already in front when it
    // started, a click or key press is needed (so it can't stop by itself).
    const interact = () => { audio(); if (alarm.current.active && Date.now() - alarm.current.startedAt > 400) stopAlarm(); };
    const back = () => { if (alarm.current.active && !alarm.current.hadFocus && document.visibilityState === 'visible') stopAlarm(); };
    addEventListener('pointerdown', interact);
    addEventListener('keydown', interact);
    addEventListener('focus', back);
    document.addEventListener('visibilitychange', back);
    return () => { removeEventListener('pointerdown', interact); removeEventListener('keydown', interact); removeEventListener('focus', back); document.removeEventListener('visibilitychange', back); stopAlarm(); };
  }, []);

  useEffect(() => {
    let stop = false, timer;
    const alert = (type, text, href) => {
      const id = Math.random().toString(36).slice(2);
      setToasts(t => [{ id, type, text, href }, ...t].slice(0, 6));
      startAlarm(TYPES[type].title);
      if ('Notification' in window && Notification.permission === 'granted' && !document.hasFocus()) {
        try { const n = new Notification(TYPES[type].title, { body: text, icon: '/icon.png', tag: id, requireInteraction: true }); n.onclick = () => { window.focus(); stopAlarm(); n.close(); }; } catch {}
      }
    };
    const tick = async () => {
      try {
        const st = seen.current;
        const res = await fetch('/api/admin/live' + (st.since ? '?since=' + encodeURIComponent(st.since) : ''), { cache: 'no-store' });
        if (!res.ok) throw new Error();
        const data = await res.json();
        setError(false);
        for (const l of data.leads) {
          const prev = st.leads[l.id];
          const who = l.first_name || l.business_name || 'Someone';
          const where = [l.business_name, l.industry].filter(Boolean).join(' · ');
          if (st.primed) {
            if (!prev && Date.parse(l.created_at) > st.loadedAt - 5000) alert('visit', (l.industry ? 'Building a ' + l.industry + ' app' : 'Just opened the app builder'), '/admin/leads/' + l.id);
            if (l.email && !prev?.email) alert('email', who + ' · ' + l.email + (where ? ' · ' + where : ''), '/admin/leads/' + l.id);
            if (l.phone && !prev?.phone) alert('phone', who + ' · ' + l.phone + (where ? ' · ' + where : ''), '/admin/leads/' + l.id);
          }
          st.leads[l.id] = { email: l.email, phone: l.phone };
        }
        for (const e of data.enquiries) {
          if (st.primed && !st.enquiries.has(e.id)) alert('enquiry', e.name + ' · ' + e.email + (e.phone ? ' · ' + e.phone : ''), '/admin/enquiries');
          st.enquiries.add(e.id);
        }
        setOnline(data.online);
        window.dispatchEvent(new CustomEvent('hh-online', { detail: data.online }));
        st.since = new Date(Date.parse(data.now) - 3000).toISOString();
        st.primed = true;
      } catch { setError(true); }
    };
    // A tiny worker keeps a steady 5-second beat even when the tab is in the background
    // (browsers slow down normal timers in hidden tabs, workers are not slowed the same way).
    let busy = false, worker = null, url = null;
    const beat = async () => { if (busy || stop) return; busy = true; try { await tick(); } finally { busy = false; } };
    try {
      url = URL.createObjectURL(new Blob(['setInterval(function(){postMessage(1)},' + POLL + ')'], { type: 'text/javascript' }));
      worker = new Worker(url);
      worker.onmessage = beat;
    } catch { timer = setInterval(beat, POLL); }
    beat();
    return () => { stop = true; clearInterval(timer); worker?.terminate(); if (url) URL.revokeObjectURL(url); };
  }, []);

  const toggleSound = () => {
    const next = !sound;
    setSound(next);
    localStorage.setItem('hh-sound', next ? 'on' : 'off');
    if (next) { const c = audio(); if (c) { const g = c.createGain(); g.connect(c.destination); wail(c, g, c.currentTime + 0.05); } }
    else stopAlarm();
  };
  const askPermission = async () => { if ('Notification' in window) setPerm(await Notification.requestPermission()); };

  return <>
    <div className="ad-live">
      <div className="ad-live-row"><span className={'ad-live-dot' + (error ? ' off' : '')}/><b>{error ? 'Live feed paused' : 'Live'}</b><small>{online.length} on the builder now</small></div>
      <button onClick={toggleSound} className={sound ? 'on' : ''}><Icon name="bell" size={14}/>{sound ? 'Siren alerts on (test)' : 'Siren alerts off'}</button>
      {sound && !armed && <button className="arm" onClick={audio}><Icon name="bell" size={14}/>Click to arm the siren</button>}
      {perm === 'default' && <button onClick={askPermission}><Icon name="sparkles" size={14}/>Enable desktop alerts</button>}
    </div>
    {ringing && <button className="ad-stop" onClick={stopAlarm}><span/>Stop alarm</button>}
    {sound && !armed && !ringing && <div className="ad-arm" role="dialog" aria-label="Turn on live alerts"><div>
      <span><Icon name="bell" size={22}/></span><b>Turn on live siren alerts</b>
      <p>Your browser needs one click before it can play sound. Then a siren rings for every new visitor, email, phone number and enquiry until you come back to this tab.</p>
      <button onClick={() => { const c = audio(); if (c) { const g = c.createGain(); g.connect(c.destination); wail(c, g, c.currentTime + 0.05); } }}>Turn on alerts</button>
      <small onClick={() => { setSound(false); localStorage.setItem('hh-sound', 'off'); }}>Not now</small></div></div>}
    <div className="ad-toasts" aria-live="polite">{toasts.map(t => <Link key={t.id} href={t.href} className={'ad-toast ' + t.type + (t.ack ? '' : ' live')} onClick={() => { stopAlarm(); setToasts(x => x.filter(y => y.id !== t.id)); }}>
      <span><Icon name={TYPES[t.type].icon} size={16}/></span><div><b>{TYPES[t.type].title}</b><small>{t.text}</small></div>
    </Link>)}</div>
  </>;
}

// Dashboard panel showing who is on the builder right now (fed by AdminLive's events).
export function LiveNow() {
  const [online, setOnline] = useState(null);
  useEffect(() => {
    const on = e => setOnline(e.detail);
    addEventListener('hh-online', on);
    return () => removeEventListener('hh-online', on);
  }, []);
  const label = { visit: 'Just arrived', industry: 'Choosing industry', confirm: 'Choosing industry', intent: 'Setting goals', first: 'Giving name', business: 'Naming business', email: 'At email step', detail: 'Business details', features: 'Picking features', style: 'Picking style', discover: 'Discovery question', logo: 'Final questions' };
  return <div className="ad-card"><div className="ad-row"><div><h2><span className="ad-live-dot"/> On the builder right now</h2><p className="ad-sub">Updates every 5 seconds</p></div></div>
    <div className="ad-online">{online === null ? <p className="ad-empty">Connecting…</p> : online.length ? online.map(o => <Link key={o.id} href={'/admin/leads/' + o.id} className="ad-online-item"><span>{(o.first_name || o.business_name || '?')[0].toUpperCase()}</span><div><b>{o.first_name || o.business_name || 'New visitor'}</b><small>{[o.industry, label[o.step] || o.step].filter(Boolean).join(' · ')}</small></div><em>live</em></Link>) : <p className="ad-empty">Nobody on the builder right now.</p>}</div></div>;
}
