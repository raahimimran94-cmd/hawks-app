'use client';
import { useMemo, useState } from 'react';
import Icon from '../home/icons';
import { FEATURES, INDUSTRIES } from '../../lib/templates';

const money = (n, listing) => n === 0 ? 'Free' : '$' + (listing ? n.toLocaleString('en-US') : n % 1 ? n.toFixed(2) : n);
const priceLabel = item => item.duration === 'Quote' ? 'Quote' : money(item.price);
const listingImgs = ['house1', 'house2', 'house3'];
const galleryImgs = ['i-wedding', 'villa2', 'sea', 'concert', 'i-salon', 'villa1'];
const days = () => Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i + 1); return d; });
const times = ['9:00', '10:30', '11:15', '13:00', '14:30', '16:00', '17:15'];
const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };

export default function GeneratedApp({ cfg, compact = false }) {
  const t = INDUSTRIES[cfg.i];
  const accent = cfg.c;
  const [view, setView] = useState('home');
  const [cart, setCart] = useState({});
  const [toast, setToast] = useState('');
  const [book, setBook] = useState({ step: 0, item: null, day: null, time: null, name: '', phone: '' });
  const [done, setDone] = useState(null);
  const [quote, setQuote] = useState({ service: t.items[0].name, details: '', where: '', name: '', phone: '', photo: '' });
  const [saved, setSaved] = useState([]);
  const tabs = useMemo(() => ['home', ...cfg.f.filter(k => k !== 'contact').slice(0, 3), ...(cfg.f.includes('contact') ? ['contact'] : [])].slice(0, 5), [cfg.f]);
  const listFeature = ['menu', 'shop', 'services', 'listings', 'classes'].find(k => cfg.f.includes(k));
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  const total = Object.entries(cart).reduce((sum, [name, q]) => sum + (t.items.find(i => i.name === name)?.price || 0) * q, 0);
  const initial = cfg.n.trim()[0]?.toUpperCase() || 'A';
  const flash = msg => { setToast(msg); setTimeout(() => setToast(''), 2200); };
  const go = v => { setView(v); setDone(null); if (v === 'booking') setBook(b => ({ ...b, step: b.item ? 1 : 0 })); };
  const add = item => { setCart(c => ({ ...c, [item.name]: (c[item.name] || 0) + 1 })); flash(item.name + ' added'); };
  const startBooking = item => { setBook({ step: 1, item, day: null, time: null, name: '', phone: '' }); setView('booking'); setDone(null); };
  const primary = () => {
    if (cfg.f.includes('booking')) return go('booking');
    if (cfg.f.includes('quote')) return go('quote');
    go(cfg.f[0]);
  };

  const Header = ({ title, back }) => <div className="ga-head">
    {back ? <button className="ga-iconbtn" onClick={() => go('home')} aria-label="Back"><Icon name="chevronRight" size={16} style={{ transform: 'rotate(180deg)' }}/></button> : <span className="ga-logo" style={{ background: accent }}>{initial}</span>}
    <b>{title}</b>
    {(cfg.f.includes('menu') || cfg.f.includes('shop')) ? <button className="ga-iconbtn" onClick={() => go('cart')} aria-label="Basket"><Icon name="bag" size={16}/>{count > 0 && <em style={{ background: accent }}>{count}</em>}</button> : <button className="ga-iconbtn" aria-label="Notifications" onClick={() => flash('No new notifications')}><Icon name="bell" size={16}/></button>}
  </div>;

  const Item = ({ item, i }) => {
    const action = cfg.f.includes('menu') || cfg.f.includes('shop') ? ['Add', () => add(item)] : cfg.f.includes('classes') && item.price === 0 ? ['Reserve', () => flash('Spot reserved for ' + item.name)] : cfg.f.includes('booking') ? ['Book', () => startBooking(item)] : cfg.f.includes('quote') ? ['Quote', () => { setQuote(q => ({ ...q, service: item.name })); go('quote'); }] : ['View', () => flash(item.name)];
    return <div className="ga-item">
      <span className="ga-thumb" style={{ background: `color-mix(in srgb, ${accent} ${14 + (i % 3) * 8}%, white)`, color: accent }}>{t.emoji}</span>
      <div><b>{item.name}</b><small>{item.desc}</small><small className="ga-meta">{item.duration}</small></div>
      <div className="ga-right"><b>{priceLabel(item)}</b><button style={{ background: accent }} onClick={action[1]}>{action[0]}</button></div>
    </div>;
  };

  let body;
  if (done) {
    body = <div className="ga-done"><span style={{ background: `color-mix(in srgb, ${accent} 15%, white)`, color: accent }}><Icon name="check" size={30}/></span><h3>{done.title}</h3><p>{done.text}</p>
      {done.rows && <div className="ga-summary">{done.rows.map(([k, v]) => <div key={k}><small>{k}</small><b>{v}</b></div>)}</div>}
      <button className="ga-cta" style={{ background: accent }} onClick={() => go('home')}>Back to home</button></div>;
  } else if (view === 'home') {
    body = <>
      <div className="ga-greet"><small>{greet()} 👋</small><h3>Welcome to {cfg.n}</h3></div>
      <div className="ga-hero"><img src={'/media/' + t.image + '.jpg'} alt=""/><div><small>{t.label.toUpperCase()}</small><b>{cfg.d || t.tagline}</b><button style={{ background: accent }} onClick={primary}>{t.cta} <Icon name="arrowRight" size={13}/></button></div></div>
      <div className="ga-quick">{cfg.f.map(k => <button key={k} onClick={() => go(k)}><span style={{ color: accent, background: `color-mix(in srgb, ${accent} 12%, white)` }}><Icon name={FEATURES[k].icon} size={18}/></span>{FEATURES[k].tab}</button>)}</div>
      {cfg.f.includes('loyalty') && <button className="ga-loyal" style={{ background: accent }} onClick={() => go('loyalty')}><div><small>REWARDS</small><b>3 of 10 stamps collected</b><i><em style={{ width: '30%' }}/></i></div><Icon name="star" size={26}/></button>}
      {cfg.f.includes('listings') ? <><div className="ga-sec"><b>Featured homes</b><button style={{ color: accent }} onClick={() => go('listings')}>See all</button></div>
        <div className="ga-hscroll">{t.items.map((h, i) => <button key={h.name} className="ga-home" onClick={() => go('listings')}><img src={'/media/' + listingImgs[i % 3] + '.jpg'} alt=""/><b>{h.name}</b><small>{h.duration}</small><b style={{ color: accent }}>{money(h.price, true)}</b></button>)}</div></>
        : <><div className="ga-sec"><b>{cfg.f.includes('menu') ? 'Popular right now' : cfg.f.includes('classes') ? 'This week' : 'Most popular'}</b>{listFeature && <button style={{ color: accent }} onClick={() => go(listFeature)}>See all</button>}</div>
          <div className="ga-list">{t.items.slice(0, 3).map((item, i) => <Item key={item.name} item={item} i={i}/>)}</div></>}
      <div className="ga-reviews"><b>★ 4.9</b><span>Loved by 200+ local customers</span></div>
    </>;
  } else if (['services', 'menu', 'shop', 'classes'].includes(view)) {
    body = <><h3 className="ga-title">{FEATURES[view].tab}</h3>
      {view !== 'services' && <div className="ga-chips">{['All', ...new Set(t.items.map(i => i.duration))].slice(0, 4).map((c, i) => <span key={c} style={i === 0 ? { background: accent, color: '#fff' } : undefined}>{c}</span>)}</div>}
      <div className="ga-list">{t.items.map((item, i) => <Item key={item.name} item={item} i={i}/>)}</div>
      {(view === 'menu' || view === 'shop') && count > 0 && <button className="ga-cta sticky" style={{ background: accent }} onClick={() => go('cart')}>View basket · {count} item{count > 1 ? 's' : ''} · {money(total)}</button>}</>;
  } else if (view === 'listings') {
    body = <><h3 className="ga-title">Homes for sale</h3><div className="ga-search"><Icon name="search" size={14}/> Search area or postcode</div>
      {t.items.map((h, i) => <div key={h.name} className="ga-listing"><img src={'/media/' + listingImgs[i % 3] + '.jpg'} alt=""/>
        <button className="ga-heart" onClick={() => setSaved(s => s.includes(h.name) ? s.filter(x => x !== h.name) : [...s, h.name])} style={{ color: saved.includes(h.name) ? '#ef4444' : '#64748b' }} aria-label="Save"><Icon name="heart" size={14}/></button>
        <div><div className="ga-row"><b>{h.name}</b><b style={{ color: accent }}>{money(h.price, true)}</b></div><small>{h.desc}</small><small className="ga-meta">{h.duration}</small>
          {cfg.f.includes('booking') && <button className="ga-cta small" style={{ background: accent }} onClick={() => startBooking({ ...h, name: 'Viewing: ' + h.name })}>Book a viewing</button>}</div></div>)}</>;
  } else if (view === 'booking') {
    const bookable = t.items.filter(i => i.duration !== 'Quote');
    body = <><h3 className="ga-title">{t.cta}</h3>
      <div className="ga-steps">{['Service', 'Date & time', 'Details'].map((s, i) => <span key={s} style={book.step >= i ? { background: accent } : undefined}/>)}</div>
      {book.step === 0 && <div className="ga-list">{bookable.map((item, i) => <button key={item.name} className="ga-pick" onClick={() => setBook(b => ({ ...b, item, step: 1 }))}><span className="ga-thumb" style={{ background: `color-mix(in srgb, ${accent} 15%, white)`, color: accent }}>{t.emoji}</span><div><b>{item.name}</b><small>{item.duration} · {priceLabel(item)}</small></div><Icon name="chevronRight" size={16}/></button>)}</div>}
      {book.step === 1 && <><p className="ga-label">{book.item?.name}</p><p className="ga-label">Choose a day</p>
        <div className="ga-days">{days().map(d => { const key = d.toDateString(); const on = book.day === key; return <button key={key} onClick={() => setBook(b => ({ ...b, day: key }))} style={on ? { background: accent, color: '#fff', borderColor: accent } : undefined}><small>{d.toLocaleDateString('en-US', { weekday: 'short' })}</small><b>{d.getDate()}</b></button>; })}</div>
        <p className="ga-label">Available times</p>
        <div className="ga-times">{times.map((tm, i) => <button key={tm} disabled={i === 2} onClick={() => setBook(b => ({ ...b, time: tm }))} style={book.time === tm ? { background: accent, color: '#fff', borderColor: accent } : undefined}>{tm}</button>)}</div>
        <button className="ga-cta" disabled={!book.day || !book.time} style={{ background: accent }} onClick={() => setBook(b => ({ ...b, step: 2 }))}>Continue</button></>}
      {book.step === 2 && <form className="ga-form" onSubmit={e => { e.preventDefault(); setDone({ title: 'You’re booked in!', text: 'We’ve sent a confirmation to your phone.', rows: [['Service', book.item.name], ['When', new Date(book.day).toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'short' }) + ' · ' + book.time], ['Name', book.name]] }); }}>
        <label>Your name<input required value={book.name} onChange={e => setBook(b => ({ ...b, name: e.target.value }))} placeholder="Jane Smith"/></label>
        <label>Phone<input required type="tel" value={book.phone} onChange={e => setBook(b => ({ ...b, phone: e.target.value }))} placeholder="(555) 123 4567"/></label>
        <div className="ga-summary"><div><small>Service</small><b>{book.item.name}</b></div><div><small>When</small><b>{new Date(book.day).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })} · {book.time}</b></div></div>
        <button className="ga-cta" style={{ background: accent }}>Confirm booking</button></form>}</>;
  } else if (view === 'cart') {
    const lines = Object.entries(cart).filter(([, q]) => q > 0);
    body = <><h3 className="ga-title">Your basket</h3>{lines.length ? <>
      <div className="ga-list">{lines.map(([name, q]) => { const item = t.items.find(i => i.name === name); return <div className="ga-item" key={name}><span className="ga-thumb" style={{ background: `color-mix(in srgb, ${accent} 15%, white)` }}>{t.emoji}</span><div><b>{name}</b><small>{money(item.price)}</small></div>
        <div className="ga-qty"><button onClick={() => setCart(c => ({ ...c, [name]: c[name] - 1 }))}>−</button><b>{q}</b><button onClick={() => setCart(c => ({ ...c, [name]: c[name] + 1 }))}>+</button></div></div>; })}</div>
      <div className="ga-total"><span>Total</span><b>{money(total)}</b></div>
      <button className="ga-cta" style={{ background: accent }} onClick={() => { setCart({}); setDone({ title: 'Order placed!', text: cfg.f.includes('menu') ? 'Ready for collection in about 15 minutes.' : 'We’ll email your receipt and tracking.', rows: [['Order', '#' + (1000 + Math.floor(Math.random() * 9000))], ['Total', money(total)]] }); }}>{cfg.f.includes('menu') ? 'Order for pickup' : 'Checkout'}</button></>
      : <div className="ga-empty"><Icon name="bag" size={32}/><p>Your basket is empty</p><button className="ga-cta small" style={{ background: accent }} onClick={() => go(cfg.f.includes('menu') ? 'menu' : 'shop')}>Start browsing</button></div>}</>;
  } else if (view === 'quote') {
    body = <><h3 className="ga-title">Request a quote</h3><p className="ga-sub">Tell us about the job. We usually reply within 2 hours.</p>
      <form className="ga-form" onSubmit={e => { e.preventDefault(); setDone({ title: 'Quote request sent', text: 'We’ll be in touch shortly with a fixed price.', rows: [['Job', quote.service], ['Name', quote.name]] }); }}>
        <label>What do you need?<select value={quote.service} onChange={e => setQuote(q => ({ ...q, service: e.target.value }))}>{t.items.map(i => <option key={i.name}>{i.name}</option>)}</select></label>
        <label>Describe the job<textarea rows={3} required value={quote.details} onChange={e => setQuote(q => ({ ...q, details: e.target.value }))} placeholder="A few details help us price it accurately"/></label>
        <label className="ga-upload">{quote.photo ? <img src={quote.photo} alt="Uploaded"/> : <><Icon name="plus" size={18}/> Add a photo</>}<input type="file" accept="image/*" onChange={e => { const f = e.target.files?.[0]; if (f) setQuote(q => ({ ...q, photo: URL.createObjectURL(f) })); }}/></label>
        <label>Postcode / address<input required value={quote.where} onChange={e => setQuote(q => ({ ...q, where: e.target.value }))}/></label>
        <label>Your name<input required value={quote.name} onChange={e => setQuote(q => ({ ...q, name: e.target.value }))}/></label>
        <label>Phone<input required type="tel" value={quote.phone} onChange={e => setQuote(q => ({ ...q, phone: e.target.value }))}/></label>
        <button className="ga-cta" style={{ background: accent }}>Send request</button></form></>;
  } else if (view === 'gallery') {
    body = <><h3 className="ga-title">Our work</h3><div className="ga-gallery">{[t.image, ...galleryImgs.filter(g => g !== t.image)].slice(0, 6).map((g, i) => <button key={g} className={i === 0 ? 'big' : ''} onClick={() => flash('Opening photo')}><img src={'/media/' + g + '.jpg'} alt=""/></button>)}</div></>;
  } else if (view === 'loyalty') {
    body = <><h3 className="ga-title">Rewards</h3><div className="ga-card" style={{ background: accent }}><small>{cfg.n.toUpperCase()}</small><b>Collect 10, get 1 free</b>
      <div className="ga-stamps">{Array.from({ length: 10 }, (_, i) => <span key={i} className={i < 3 ? 'on' : ''}>{i < 3 ? <Icon name="check" size={14}/> : i + 1}</span>)}</div></div>
      <button className="ga-cta" style={{ background: accent }} onClick={() => flash('Show this code at the counter: ' + initial + '-4821')}>Show my code</button>
      <div className="ga-list">{['Free birthday treat', '10% off your 5th visit', 'Refer a friend, both get $10'].map(r => <div key={r} className="ga-item"><span className="ga-thumb" style={{ background: `color-mix(in srgb, ${accent} 15%, white)`, color: accent }}><Icon name="star" size={16}/></span><div><b>{r}</b><small>Members only</small></div></div>)}</div></>;
  } else if (view === 'contact') {
    body = <><h3 className="ga-title">Find us</h3><div className="ga-map"><i/><i/><i/><span style={{ background: accent }}><Icon name="pin" size={16}/></span></div>
      <div className="ga-actions">{[['phone', 'Call', 'Calling…'], ['chat', 'Message', 'Opening chat…'], ['pin', 'Directions', 'Opening maps…']].map(([ic, l, m]) => <button key={l} onClick={() => flash(m)}><span style={{ color: accent, background: `color-mix(in srgb, ${accent} 12%, white)` }}><Icon name={ic} size={18}/></span>{l}</button>)}</div>
      <div className="ga-hours"><b>Opening hours</b>{[['Mon – Fri', '8:00 – 18:00'], ['Saturday', '9:00 – 16:00'], ['Sunday', 'Closed']].map(([d, h]) => <div key={d}><span>{d}</span><span>{h}</span></div>)}</div></>;
  }

  return <div className={'ga ga-' + cfg.s + (compact ? ' compact' : '')} style={{ '--ac': accent }}>
    <div className="ga-status"><span>9:41</span><span className="ga-dots"><i/><i/><i/><b/></span></div>
    <Header title={view === 'home' || done ? cfg.n : view === 'cart' ? 'Basket' : FEATURES[view]?.tab || cfg.n} back={view !== 'home' && !done}/>
    <div className="ga-body" key={view + (done ? 'd' : '')}>{body}</div>
    <nav className="ga-tabs">{tabs.map(k => { const on = view === k || (k === 'home' && view === 'home'); return <button key={k} onClick={() => go(k)} style={on ? { color: accent } : undefined}><Icon name={k === 'home' ? 'home' : FEATURES[k].icon} size={18}/><small>{k === 'home' ? 'Home' : FEATURES[k].tab}</small></button>; })}</nav>
    {toast && <div className="ga-toast">{toast}</div>}
  </div>;
}
