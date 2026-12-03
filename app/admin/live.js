'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Icon from '../home/icons';

// Tawk.to-style live alerts: polls the live feed, rings a chime and pops a toast when
// someone opens /build, enters an email, leaves a phone number or sends the contact form.
const POLL = 5000;
const TYPES = {
  visit: { icon: 'user', title: 'New visitor on Build page', tone: [660, 880] },
  email: { icon: 'chat', title: 'Email captured', tone: [784, 988, 1175] },
  phone: { icon: 'phone', title: 'Phone number captured · app built', tone: [784, 988, 1319, 1568] },
  enquiry: { icon: 'bell', title: 'New website enquiry', tone: [880, 1175, 880] },
};

function chime(ctx, notes) {
  const t0 = ctx.currentTime;
  notes.forEach((f, i) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = f;
    const t = t0 + i * 0.14;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.35, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    o.connect(g).connect(ctx.destination);
    o.start(t); o.stop(t + 0.55);
  });
}

export default function AdminLive() {
  const [toasts, setToasts] = useState([]);
  const [sound, setSound] = useState(true);
  const [perm, setPerm] = useState('default');
  const [online, setOnline] = useState([]);
  const [error, setError] = useState(false);
  const seen = useRef({ leads: {}, enquiries: new Set(), since: null, primed: false, loadedAt: Date.now() });
  const ctx = useRef(null);
  const unread = useRef(0);
  const baseTitle = useRef('');

  useEffect(() => {
    baseTitle.current = document.title;
    setSound(localStorage.getItem('hh-sound') !== 'off');
    if ('Notification' in window) setPerm(Notification.permission);
    const unlock = () => {
      if (!ctx.current) { try { ctx.current = new (window.AudioContext || window.webkitAudioContext)(); } catch {} }
      ctx.current?.resume?.();
    };
    addEventListener('pointerdown', unlock);
    addEventListener('keydown', unlock);
    const onFocus = () => { unread.current = 0; document.title = baseTitle.current; };
    addEventListener('focus', onFocus);
    return () => { removeEventListener('pointerdown', unlock); removeEventListener('keydown', unlock); removeEventListener('focus', onFocus); };
  }, []);

  useEffect(() => {
    let stop = false, timer;
    const alert = (type, text, href) => {
      const id = Math.random().toString(36).slice(2);
      setToasts(t => [{ id, type, text, href }, ...t].slice(0, 5));
      setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 12000);
      if (localStorage.getItem('hh-sound') !== 'off' && ctx.current) chime(ctx.current, TYPES[type].tone);
      if (!document.hasFocus()) { unread.current += 1; document.title = '(' + unread.current + ') 🔔 ' + TYPES[type].title; }
      if ('Notification' in window && Notification.permission === 'granted' && document.visibilityState !== 'visible') {
        try { new Notification(TYPES[type].title, { body: text, icon: '/icon.png', tag: id }); } catch {}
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
      if (!stop) timer = setTimeout(tick, document.visibilityState === 'visible' ? POLL : POLL * 2);
    };
    tick();
    return () => { stop = true; clearTimeout(timer); };
  }, []);

  const toggleSound = () => {
    const next = !sound;
    setSound(next);
    localStorage.setItem('hh-sound', next ? 'on' : 'off');
    if (next) {
      if (!ctx.current) { try { ctx.current = new (window.AudioContext || window.webkitAudioContext)(); } catch {} }
      ctx.current?.resume?.(); if (ctx.current) chime(ctx.current, TYPES.visit.tone);
    }
  };
  const askPermission = async () => { if ('Notification' in window) setPerm(await Notification.requestPermission()); };

  return <>
    <div className="ad-live">
      <div className="ad-live-row"><span className={'ad-live-dot' + (error ? ' off' : '')}/><b>{error ? 'Live feed paused' : 'Live'}</b><small>{online.length} on the builder now</small></div>
      <button onClick={toggleSound} className={sound ? 'on' : ''}><Icon name="bell" size={14}/>{sound ? 'Sound alerts on' : 'Sound alerts off'}</button>
      {perm === 'default' && <button onClick={askPermission}><Icon name="sparkles" size={14}/>Enable desktop alerts</button>}
    </div>
    <div className="ad-toasts" aria-live="polite">{toasts.map(t => <Link key={t.id} href={t.href} className={'ad-toast ' + t.type} onClick={() => setToasts(x => x.filter(y => y.id !== t.id))}>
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
  const label = { visit: 'Just arrived', industry: 'Choosing industry', confirm: 'Choosing industry', intent: 'Setting goals', first: 'Giving name', business: 'Naming business', email: 'At email step', features: 'Picking features', style: 'Picking style' };
  return <div className="ad-card"><div className="ad-row"><div><h2><span className="ad-live-dot"/> On the builder right now</h2><p className="ad-sub">Updates every 5 seconds</p></div></div>
    <div className="ad-online">{online === null ? <p className="ad-empty">Connecting…</p> : online.length ? online.map(o => <Link key={o.id} href={'/admin/leads/' + o.id} className="ad-online-item"><span>{(o.first_name || o.business_name || '?')[0].toUpperCase()}</span><div><b>{o.first_name || o.business_name || 'New visitor'}</b><small>{[o.industry, label[o.step] || o.step].filter(Boolean).join(' · ')}</small></div><em>live</em></Link>) : <p className="ad-empty">Nobody on the builder right now.</p>}</div></div>;
}
