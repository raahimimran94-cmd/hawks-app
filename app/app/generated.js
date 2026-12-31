'use client';
// The generated app. One design family per business type (see lib/templates.js ARCHETYPES),
// one interactive screen per feature kind (screens.js), one home layout per family (homes.js).
import { useEffect, useMemo, useRef, useState } from 'react';
import { ARCHETYPES, FEATURES, INDUSTRIES, featureLabel, gymProfile, sportsProfile } from '../../lib/templates';
import { Icon, Img, Qr, Stars, heroImg, itemPic, money, onColor, priceLabel, shortDate } from './kit';
import { SCREENS, Cart, Cta } from './screens';
import { HOMES, Splash } from './homes';
import RoofingApp from '../roofing/roofing-app';
import { roofingProfile } from '../../lib/roofing';
import { restaurantMenu } from '../../lib/restaurant-menu';

function StandardGeneratedApp({ cfg, compact = false, goto, splash = !compact, engineer }) {
  const template = INDUSTRIES[cfg.i] || INDUSTRIES.other;
  const menu = useMemo(() => restaurantMenu(cfg), [cfg]);
  const sports = useMemo(() => sportsProfile(cfg), [cfg]);
  const gym = useMemo(() => gymProfile(cfg), [cfg]);
  const fitness = sports || gym;
  const t = menu
    ? { ...template, items: menu, tagline: cfg.detail.join(' · ') }
    : fitness
      ? { ...template, ...fitness, labels: { ...template.labels, ...fitness.labels } }
      : template;
  const arch = t.arch;
  const A = ARCHETYPES[arch];
  const [direction, setDirection] = useState('forward');
  const [view, setView] = useState('home');
  const [params, setParams] = useState(null);
  const [booting, setBooting] = useState(splash);
  const [lines, setLines] = useState({});
  const [toast, setToast] = useState('');
  const toastTimer = useRef(null);
  useEffect(() => () => clearTimeout(toastTimer.current), []);
  const [sheet, setSheet] = useState(null);
  const [done, setDone] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [orders, setOrders] = useState([]);
  const [stamps, setStamps] = useState(3);
  const [saved, setSaved] = useState([]);
  const [reserved, setReserved] = useState([]);
  const [dark, setDark] = useState(cfg.s === 'dark');
  const [notify, setNotify] = useState(true);
  useEffect(() => setDark(cfg.s === 'dark'), [cfg.s]);
  useEffect(() => { if (!booting) return; const id = setTimeout(() => setBooting(false), 1500); return () => clearTimeout(id); }, [booting]);
  useEffect(() => { if (goto?.view) go(goto.view); }, [goto]);
  useEffect(() => { if (view !== 'home' && !['cart', 'profile'].includes(view) && !cfg.f.includes(view)) go('home'); }, [cfg.f]);

  function flash(msg) { setToast(msg); clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setToast(''), 2200); }
  function go(v, p = null) { setDirection(v === 'home' ? 'back' : 'forward'); setView(v); setParams(p); setDone(null); setSheet(null); }
  const count = Object.values(lines).reduce((a, b) => a + b, 0);
  const total = Object.entries(lines).reduce((s, [n, q]) => s + (t.items.find(x => x.n === n)?.p || 0) * q, 0);
  const cart = {
    lines, count, total,
    add: (item, q = 1) => { setLines(c => ({ ...c, [item.n]: (c[item.n] || 0) + q })); flash(item.n + ' added'); },
    set: (n, q) => setLines(c => ({ ...c, [n]: Math.max(0, q) })),
    clear: () => setLines({}),
  };
  const store = {
    bookings, addBooking: b => setBookings(x => [b, ...x]), orders, addOrder: o => setOrders(x => [o, ...x]),
    stamps, setStamps, saved, toggleSave: n => setSaved(s => s.includes(n) ? s.filter(x => x !== n) : [...s, n]),
    reserved, addReserved: n => setReserved(r => [...r, n]),
  };
  const ac = cfg.c, on = onColor(ac);
  const ctx = { cfg, t, arch, ac, on, params, go, flash, cart, store, openSheet: setSheet, closeSheet: () => setSheet(null), done: d => { setDone(d); setSheet(null); }, L: k => t.labels?.[k] || featureLabel(cfg.i, k) };
  const tabs = useMemo(() => ['home', ...cfg.f.filter(k => k !== 'contact').slice(0, 3)], [cfg.f]);
  const sells = cfg.f.some(k => FEATURES[k].kind === 'order');
  const Home = HOMES[arch] || HOMES.professional;
  const Screen = view !== 'home' && FEATURES[view] ? SCREENS[FEATURES[view].kind] : null;
  const title = view === 'cart' ? 'Basket' : view === 'profile' ? 'My account' : FEATURES[view] ? ctx.L(view) : cfg.n;

  let body;
  if (done) body = <Done d={done} ctx={ctx}/>;
  else if (view === 'home') body = <Home ctx={ctx}/>;
  else if (view === 'cart') body = <Cart ctx={ctx}/>;
  else if (view === 'profile') body = <Profile ctx={ctx} extraScreens={cfg.f.filter(key => !tabs.includes(key))} dark={dark} setDark={setDark} notify={notify} setNotify={setNotify}/>;
  else if (Screen) body = <Screen ctx={ctx} fk={view}/>;

  const style = { '--ac': ac, '--on': on, '--r': A.radius + 'px' };
  return <div className={`g g-${arch} g-cat-${cfg.i} g-s-${cfg.s}${dark ? ' g-dark' : ''}${compact ? ' compact' : ''}`} style={style}>
    {booting && <div className="g-splash-wrap" style={{ background: arch === 'fitness' ? '#07070b' : undefined }}><Splash ctx={ctx}/></div>}
    <div className="g-status"><span>9:41</span><span className="g-dots"><i/><i/><i/><b/></span></div>
    {(view !== 'home' || done) && <div className="g-head">
      <button className="g-round" onClick={() => go('home')} aria-label="Back"><Icon name="arrowLeft" size={16}/></button>
      <b>{done ? cfg.n : title}</b>
      {sells ? <button className="g-round" onClick={() => go('cart')} aria-label="Basket"><Icon name="bag" size={15}/>{count > 0 && <em>{count}</em>}</button> : <button className="g-round" onClick={() => go('profile')} aria-label="Account"><Icon name="user" size={15}/></button>}
    </div>}
    {engineer && <div className="g-engineer-slot">{engineer}</div>}
    <div className={'g-body g-motion-' + direction} key={view + (done ? 'd' : '')}>{view === 'home' && !done && cfg.detail?.length > 0 && !menu && <div className="g-home-brand"><b>{cfg.n}</b><small>{cfg.detail.join(' · ')}</small></div>}{body}</div>
    {sells && count > 0 && view !== 'cart' && !done && <button className="g-cartbar" onClick={() => go('cart')}><span><Icon name="bag" size={15}/><b>{count}</b></span>View basket<b>{money(total)}</b></button>}
    <nav className="g-tabs" aria-label="App navigation">{tabs.map(k => { const onT = view === k; return <button key={k} className={onT ? 'on' : ''} aria-current={onT ? 'page' : undefined} onClick={() => go(k)}><Icon name={k === 'home' ? 'home' : FEATURES[k].icon} size={19}/><small>{k === 'home' ? 'Home' : (t.navLabels?.[k] || FEATURES[k].tab)}</small></button>; })}<button className={view === 'profile' ? 'on' : ''} aria-current={view === 'profile' ? 'page' : undefined} onClick={() => go('profile')}><Icon name="user" size={19}/><small>Me</small></button></nav>
    {sheet && <div className="g-scrim" onClick={() => setSheet(null)}/>}
    {sheet && <SheetView sheet={sheet} ctx={ctx} setSheet={setSheet}/>}
    {toast && <div className="g-toast" role="status" aria-live="polite">{toast}</div>}
  </div>;
}

function Done({ d, ctx }) {
  return <div className="g-done"><div className="g-confetti">{Array.from({ length: 16 }, (_, i) => <i key={i} style={{ background: i % 3 ? 'var(--ac)' : '#facc15', left: i * 6 + 2 + '%', animationDelay: (i % 5) * 0.08 + 's' }}/>)}</div>
    <span className="g-done-ic"><Icon name="check" size={30} stroke={3}/></span><h3>{d.title}</h3><p>{d.text}</p>
    {d.rows && <div className="g-summary">{d.rows.map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}</div>}
    {d.next ? <Cta onClick={() => ctx.go(d.next)}>Track it live</Cta> : <Cta onClick={() => ctx.go('home')}>Back to home</Cta>}
    <button className="g-link" onClick={() => ctx.go('profile')}>View in my account</button></div>;
}

function Profile({ ctx, extraScreens, dark, setDark, notify, setNotify }) {
  const { store } = ctx;
  const up = [...store.bookings.map(b => [b.item, b.when]), ...store.reserved.map(r => [r, 'Reserved'])];
  return <>
    <div className="g-me"><span className="g-av lg"><Img src="/media/av3.jpg"/></span><div><b>{ctx.cfg.first || 'Guest'}</b><small>Member since today · {ctx.cfg.n}</small></div></div>
    {ctx.cfg.f.includes('loyalty') && <div className="g-card g-row-sb"><span>Reward stamps</span><b>{store.stamps} / 10</b></div>}
    {extraScreens.length > 0 && <>
      <p className="g-label">More screens</p>
      <div className="g-list">{extraScreens.map(key => <button key={key} className="g-row g-card" onClick={() => ctx.go(key)}>
        <span className="g-ic"><Icon name={FEATURES[key].icon} size={15}/></span><b>{ctx.L(key)}</b><Icon name="chevronRight" size={15}/>
      </button>)}</div>
    </>}
    <p className="g-label">Upcoming</p>
    {up.length ? <div className="g-list">{up.map(([a, b], i) => <div key={i} className="g-row g-card"><span className="g-ic"><Icon name="calendar" size={15}/></span><div><b>{a}</b><small>{b}</small></div></div>)}</div> : <p className="g-muted">Nothing booked yet.</p>}
    {store.orders.length > 0 && <><p className="g-label">Orders</p><div className="g-list">{store.orders.map(o => <div key={o.no} className="g-row g-card"><span className="g-ic"><Icon name="bag" size={15}/></span><div><b>Order {o.no}</b><small>{o.items} items · {o.total}</small></div><em className="g-pill green">Preparing</em></div>)}</div></>}
    {store.saved.length > 0 && <><p className="g-label">Saved</p><div className="g-chips">{store.saved.map(s => <span key={s}>♥ {s}</span>)}</div></>}
    <div className="g-card g-settings">
      <label className="g-toggle"><span>Notifications</span><input type="checkbox" checked={notify} onChange={e => setNotify(e.target.checked)}/><i/></label>
      <label className="g-toggle"><span>Dark mode</span><input type="checkbox" checked={dark} onChange={e => setDark(e.target.checked)}/><i/></label>
    </div>
  </>;
}

function SheetView({ sheet, ctx, setSheet }) {
  const close = () => setSheet(null);
  const X = <button className="g-round g-x" onClick={close} aria-label="Close"><Icon name="x" size={14}/></button>;
  const { cfg, t } = ctx;
  if (sheet.type === 'item') return <ItemSheet sheet={sheet} ctx={ctx} close={close}/>;
  if (sheet.type === 'photo') return <div className="g-lightbox" onClick={close}><Img src={sheet.src}/><small>Tap to close</small></div>;
  if (sheet.type === 'chat') return <ChatSheet ctx={ctx} close={close} X={X}/>;
  if (sheet.type === 'tickets') return <TicketSheet sheet={sheet} ctx={ctx} X={X}/>;
  let inner = null;
  if (sheet.type === 'notes') inner = <><h3>Notifications</h3>{[['sparkles', 'Welcome to ' + cfg.n + '!', 'Thanks for downloading our app.'], ['tag', 'New: 15% off', 'Your first order or booking.'], ['bell', 'Reminders are on', 'We’ll nudge you before appointments.']].map(([ic, a, b]) => <div key={a} className="g-row g-note"><span className="g-ic"><Icon name={ic} size={15}/></span><div><b>{a}</b><small>{b}</small></div></div>)}</>;
  if (sheet.type === 'scan') inner = <div className="g-center"><h3>Scan at the counter</h3><Qr seed={5}/><b>{cfg.n.slice(0, 1).toUpperCase()}-4821</b><Cta onClick={() => { ctx.store.setStamps(s => Math.min(10, s + 1)); close(); ctx.flash('Stamp added!'); }}>Simulate a scan (+1 stamp)</Cta></div>;
  if (sheet.type === 'article') inner = <><div className="g-cover"><Img src={sheet.a.img}/></div><em className="g-pill">{sheet.a.tag}</em><h3>{sheet.a.title}</h3><small className="g-muted">{sheet.a.mins} · {cfg.n}</small><p>{sheet.a.body} Here is everything you need to know, explained simply by our team so you can make the right choice with confidence.</p><p>We’ll keep this page updated as things change. Save it to come back later.</p></>;
  if (sheet.type === 'text') inner = <><h3>{sheet.title}</h3><p>{sheet.text}</p><Cta onClick={() => { close(); ctx.openSheet({ type: 'chat' }); }}>Message us</Cta></>;
  if (sheet.type === 'person') { const p = sheet.p; inner = <div className="g-center"><span className="g-av xl">{p.vendor ? <Icon name="wrench" size={28}/> : <Img src={p.img}/>}</span><h3>{p.name}</h3><small className="g-muted">{p.role} · ★ {p.rating}</small><div className="g-row-2 wide"><div className="g-card g-stat"><small>Experience</small><b>{p.years} yrs</b></div><div className="g-card g-stat"><small>Reviews</small><b>{120 + p.years * 9}</b></div></div><p>{p.vendor ? 'Licensed, insured and rated by your tenants. Usually responds within the hour.' : `${p.name.split(' ')[0]} is known for a calm, friendly approach and brilliant results.`}</p><Cta onClick={() => { close(); ctx.cfg.f.includes('booking') ? ctx.go('booking') : ctx.flash('Request sent to ' + p.name); }}>{p.vendor ? 'Assign a job' : 'Book with ' + p.name.split(' ').slice(-1)}</Cta></div>; }
  if (sheet.type === 'tenant') { const x = sheet.t; inner = <div className="g-center"><span className="g-av xl"><Img src={'/media/' + x.av + '.jpg'}/></span><h3>{x.n}</h3><small className="g-muted">{x.u}</small><div className="g-row-2 wide"><button className="g-cta" onClick={() => ctx.flash('Calling ' + x.n + '…')}>Call now</button><button className="g-cta ghost" onClick={() => { close(); ctx.openSheet({ type: 'chat' }); }}>Chat</button></div><div className="g-summary"><div><span>Start date</span><b>1/2/2024</b></div><div><span>Monthly rent</span><b>$1,450</b></div><div><span>Deposit</span><b>$1,450</b></div><div><span>Status</span><b>{x.s}</b></div></div></div>; }
  return <div className="g-sheet">{X}<div className="g-sheet-body">{inner}</div></div>;
}

function ItemSheet({ sheet, ctx, close }) {
  const { item, i } = sheet;
  const { cfg } = ctx;
  const [q, setQ] = useState(1);
  const kinds = cfg.f.map(k => [k, FEATURES[k].kind]);
  const sell = kinds.find(([, k]) => k === 'order');
  const book = kinds.find(([k, kd]) => kd === 'booking');
  const quote = kinds.find(([k]) => k === 'quote');
  const big = item.p >= 10000;
  return <div className="g-sheet item"><div className="g-sheet-img"><Img src={itemPic(cfg, i ?? 0)}/><button className="g-round" onClick={close} aria-label="Close"><Icon name="x" size={14}/></button><button className="g-round fav" onClick={() => ctx.store.toggleSave(item.n)} style={ctx.store.saved.includes(item.n) ? { color: '#ef4444' } : undefined} aria-label="Save"><Icon name="heart" size={14}/></button></div>
    <div className="g-sheet-body"><div className="g-row-sb"><h3>{item.n}</h3><b className="g-price">{big ? money(item.p, true) : priceLabel(item)}</b></div>
      <small className="g-meta">{item.m} · <Stars n={5}/> 4.{8 + ((i || 0) % 2)} ({40 + (i || 0) * 17})</small>
      <p>{item.d}. {big ? 'Bright, spacious and ready to move in, close to schools, parks and transport.' : 'One of our most-loved choices, prepared with care by our team.'}</p>
      {sell && !big ? <><div className="g-stepper"><button onClick={() => setQ(Math.max(1, q - 1))}>−</button><b>{q}</b><button onClick={() => setQ(q + 1)}>+</button></div><Cta onClick={() => { ctx.cart.add(item, q); close(); }}>Add to basket · {money(item.p * q)}</Cta></>
        : book && item.m !== 'Quote' ? <Cta onClick={() => ctx.go(book[0], { item })}>{book[0] === 'viewings' ? 'Book a viewing' : 'Book this'}</Cta>
        : quote ? <Cta onClick={() => ctx.go(quote[0])}>Request a quote</Cta>
        : <Cta onClick={() => { close(); ctx.openSheet({ type: 'chat' }); }}>Enquire now</Cta>}
    </div></div>;
}

function ChatSheet({ ctx, close, X }) {
  const [msgs, setMsgs] = useState([['them', 'Hi! 👋 Thanks for getting in touch with ' + ctx.cfg.n + '. How can we help?']]);
  const [text, setText] = useState('');
  const send = e => { e.preventDefault(); if (!text.trim()) return; setMsgs(m => [...m, ['me', text.trim()]]); setText(''); setTimeout(() => setMsgs(m => [...m, ['them', 'Thanks! A member of our team will reply shortly. 😊']]), 900); };
  return <div className="g-sheet chat">{X}<div className="g-sheet-body"><h3>Message us</h3><div className="g-msgs">{msgs.map(([w, m], i) => <p key={i} className={w}>{m}</p>)}</div><form onSubmit={send} className="g-send"><input value={text} onChange={e => setText(e.target.value)} placeholder="Type a message"/><button aria-label="Send"><Icon name="send" size={15}/></button></form></div></div>;
}

function TicketSheet({ sheet, ctx, X }) {
  const [qty, setQty] = useState(2), [paid, setPaid] = useState(false);
  const { item, date } = sheet;
  if (paid) return <div className="g-sheet">{X}<div className="g-sheet-body g-center"><h3>Your e-ticket 🎉</h3><div className="g-ticket"><b>{item.n}</b><small>{shortDate(date)} · {qty} {qty === 1 ? 'ticket' : 'tickets'}</small><Qr seed={3}/><small>Show this at the door</small></div></div></div>;
  return <div className="g-sheet">{X}<div className="g-sheet-body"><h3>{item.n}</h3><small className="g-muted">{shortDate(date)} · {item.d}</small><div className="g-stepper"><button onClick={() => setQty(Math.max(1, qty - 1))}>−</button><b>{qty} tickets</b><button onClick={() => setQty(qty + 1)}>+</button></div><Cta onClick={() => setPaid(true)}>{item.p ? 'Pay ' + money(item.p * qty) : 'Get free tickets'}</Cta></div></div>;
}

export default function GeneratedApp(props) {
  const profile = roofingProfile(props.cfg);
  return profile ? <RoofingApp {...props} profile={profile}/> : <StandardGeneratedApp {...props}/>;
}
