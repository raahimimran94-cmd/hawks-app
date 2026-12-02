'use client';
import { useEffect, useMemo, useState } from 'react';
import Icon from '../home/icons';
import { FEATURES, INDUSTRIES } from '../../lib/templates';

const money = (n, listing) => n === 0 ? 'Free' : '$' + (listing ? n.toLocaleString('en-US') : n % 1 ? n.toFixed(2) : n);
const priceLabel = item => item.duration === 'Quote' ? 'Quote' : money(item.price, item.price > 10000);
const listingImgs = ['house1', 'house2', 'house3'];
const galleryImgs = ['i-wedding', 'villa2', 'sea', 'concert', 'i-salon', 'villa1'];
const days = () => Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i + 1); return d; });
const times = ['9:00', '10:30', '11:15', '13:00', '14:30', '16:00', '17:15'];
const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };
const REVIEWS = [['av5', 'Emily R.', 'So easy to use. Booked in under a minute and got a reminder the day before.'], ['av2', 'Marcus T.', 'Love having everything in one place. The rewards are a nice touch.'], ['av1', 'Sofia L.', 'Friendly team and the app makes it effortless. Highly recommend!']];
const itemImage = (t, i) => t.image === 'house1' ? listingImgs[i % 3] : t.image;

export default function GeneratedApp({ cfg, compact = false, goto, splash = !compact }) {
  const t = INDUSTRIES[cfg.i];
  const accent = cfg.c;
  const soft = p => `color-mix(in srgb, ${accent} ${p}%, white)`;
  const [view, setView] = useState('home');
  const [booting, setBooting] = useState(splash);
  const [cart, setCart] = useState({});
  const [toast, setToast] = useState('');
  const [book, setBook] = useState({ step: 0, item: null, day: null, time: null, name: '', phone: '' });
  const [done, setDone] = useState(null);
  const [quote, setQuote] = useState({ service: t.items[0].name, details: '', where: '', name: '', phone: '', photo: '' });
  const [saved, setSaved] = useState([]);
  const [sheet, setSheet] = useState(null);
  const [query, setQuery] = useState('');
  const [chip, setChip] = useState('All');
  const [slide, setSlide] = useState(0);
  const [bookings, setBookings] = useState([]);
  const [orders, setOrders] = useState([]);
  const [stamps, setStamps] = useState(3);
  const [dark, setDark] = useState(false);
  const [notify, setNotify] = useState(true);
  const [reserved, setReserved] = useState([]);

  const tabs = useMemo(() => ['home', ...cfg.f.filter(k => k !== 'contact').slice(0, 3), ...(cfg.f.includes('contact') ? ['contact'] : [])].slice(0, 5), [cfg.f]);
  const listFeature = ['menu', 'shop', 'services', 'listings', 'classes'].find(k => cfg.f.includes(k));
  const sells = cfg.f.includes('menu') || cfg.f.includes('shop');
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  const total = Object.entries(cart).reduce((sum, [name, q]) => sum + (t.items.find(i => i.name === name)?.price || 0) * q, 0);
  const initial = cfg.n.trim()[0]?.toUpperCase() || 'A';
  const slides = [[t.image, t.label.toUpperCase(), cfg.d || t.tagline, t.cta], [t.image === 'i-office' ? 'sea' : 'villa2', 'NEW HERE?', 'Get 15% off your first ' + (sells ? 'order' : 'visit'), 'Claim offer'], ['shop', 'REWARDS', 'Earn a free treat every 10 visits', 'See rewards']];

  useEffect(() => { if (!booting) return; const id = setTimeout(() => setBooting(false), 1400); return () => clearTimeout(id); }, [booting]);
  useEffect(() => { if (view !== 'home') return; const id = setInterval(() => setSlide(s => (s + 1) % 3), 4000); return () => clearInterval(id); }, [view]);
  useEffect(() => { if (goto?.view) go(goto.view); }, [goto]);

  const flash = msg => { setToast(msg); setTimeout(() => setToast(''), 2200); };
  function go(v) { setView(v); setDone(null); setSheet(null); setQuery(''); setChip('All'); if (v === 'booking') setBook(b => ({ ...b, step: b.item ? 1 : 0 })); }
  const add = (item, q = 1) => { setCart(c => ({ ...c, [item.name]: (c[item.name] || 0) + q })); flash(item.name + ' added to basket'); };
  const startBooking = item => { setBook({ step: 1, item, day: null, time: null, name: '', phone: '' }); setView('booking'); setDone(null); setSheet(null); };
  const toggleSave = name => setSaved(s => s.includes(name) ? s.filter(x => x !== name) : [...s, name]);
  const primary = () => cfg.f.includes('booking') ? go('booking') : cfg.f.includes('quote') ? go('quote') : go(cfg.f[0]);
  const slideAction = i => i === 0 ? primary() : i === 2 && cfg.f.includes('loyalty') ? go('loyalty') : (flash('Offer saved to your account'));

  const actionFor = item => {
    if (sells) return ['Add', () => add(item)];
    if (cfg.f.includes('classes') && item.price === 0) return [reserved.includes(item.name) ? 'Booked' : 'Reserve', () => { if (!reserved.includes(item.name)) { setReserved(r => [...r, item.name]); flash('Spot reserved: ' + item.name); } }];
    if (cfg.f.includes('booking')) return ['Book', () => startBooking(item)];
    if (cfg.f.includes('quote')) return ['Quote', () => { setQuote(q => ({ ...q, service: item.name })); go('quote'); }];
    return ['View', () => setSheet({ type: 'item', item })];
  };

  const Item = ({ item, i }) => {
    const [label, act] = actionFor(item);
    return <div className="ga-item" onClick={() => setSheet({ type: 'item', item, i })} role="button" tabIndex={0}>
      <span className="ga-thumb img"><img src={'/media/' + itemImage(t, i) + '.jpg'} alt=""/><em>{t.emoji}</em></span>
      <div><b>{item.name}</b><small>{item.desc}</small><small className="ga-meta">{item.duration}</small></div>
      <div className="ga-right"><b>{priceLabel(item)}</b><button style={{ background: label === 'Booked' ? '#10b981' : accent }} onClick={e => { e.stopPropagation(); act(); }}>{label}</button></div>
    </div>;
  };

  const filtered = t.items.filter(i => (chip === 'All' || i.duration === chip) && (i.name + i.desc).toLowerCase().includes(query.toLowerCase()));

  let body;
  if (done) {
    body = <div className="ga-done"><div className="ga-confetti">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ background: i % 3 ? accent : '#facc15', left: (i * 7) + '%', animationDelay: (i % 5) * .08 + 's' }}/>)}</div>
      <span style={{ background: soft(15), color: accent }}><Icon name="check" size={30}/></span><h3>{done.title}</h3><p>{done.text}</p>
      {done.rows && <div className="ga-summary">{done.rows.map(([k, v]) => <div key={k}><small>{k}</small><b>{v}</b></div>)}</div>}
      <button className="ga-cta" style={{ background: accent }} onClick={() => go('home')}>Back to home</button>
      <button className="ga-link" onClick={() => go('profile')} style={{ color: accent }}>View in my account</button></div>;
  } else if (view === 'home') {
    body = <>
      <div className="ga-greet"><small>{greet()} 👋</small><h3>Welcome to {cfg.n}</h3></div>
      <button className="ga-search" onClick={() => listFeature && go(listFeature)}><Icon name="search" size={14}/> Search {listFeature ? FEATURES[listFeature].tab.toLowerCase() : cfg.n}</button>
      <div className="ga-slider">
        <div className="ga-track" style={{ transform: `translateX(-${slide * 100}%)` }}>{slides.map(([img, k, title, cta], i) => <div className="ga-hero" key={i}><img src={'/media/' + img + '.jpg'} alt=""/><div><small>{k}</small><b>{title}</b><button style={{ background: accent }} onClick={() => slideAction(i)}>{cta} <Icon name="arrowRight" size={13}/></button></div></div>)}</div>
        <div className="ga-dots-nav">{slides.map((_, i) => <button key={i} aria-label={'Slide ' + (i + 1)} onClick={() => setSlide(i)} style={i === slide ? { background: '#fff', width: 16 } : undefined}/>)}</div>
      </div>
      {bookings[0] && <button className="ga-upcoming" onClick={() => go('profile')}><span style={{ background: soft(15), color: accent }}><Icon name="calendar" size={18}/></span><div><small>UPCOMING</small><b>{bookings[0].item}</b><small>{bookings[0].when}</small></div><Icon name="chevronRight" size={16}/></button>}
      <div className="ga-quick">{cfg.f.map(k => <button key={k} onClick={() => go(k)}><span style={{ color: accent, background: soft(12) }}><Icon name={FEATURES[k].icon} size={18}/></span>{FEATURES[k].tab}</button>)}</div>
      {cfg.f.includes('loyalty') && <button className="ga-loyal" style={{ background: accent }} onClick={() => go('loyalty')}><div><small>REWARDS</small><b>{stamps} of 10 stamps collected</b><i><em style={{ width: stamps * 10 + '%' }}/></i></div><Icon name="star" size={26}/></button>}
      {cfg.f.includes('listings') ? <><div className="ga-sec"><b>Featured homes</b><button style={{ color: accent }} onClick={() => go('listings')}>See all</button></div>
        <div className="ga-hscroll">{t.items.map((h, i) => <button key={h.name} className="ga-home" onClick={() => setSheet({ type: 'item', item: h, i })}><img src={'/media/' + listingImgs[i % 3] + '.jpg'} alt=""/><b>{h.name}</b><small>{h.duration}</small><b style={{ color: accent }}>{money(h.price, true)}</b></button>)}</div></>
        : <><div className="ga-sec"><b>{cfg.f.includes('menu') ? 'Popular right now' : cfg.f.includes('classes') ? 'This week' : 'Most popular'}</b>{listFeature && <button style={{ color: accent }} onClick={() => go(listFeature)}>See all</button>}</div>
          <div className="ga-list">{t.items.slice(0, 3).map((item, i) => <Item key={item.name} item={item} i={i}/>)}</div></>}
      <div className="ga-sec"><b>What customers say</b><span className="ga-stars">★ 4.9</span></div>
      <div className="ga-hscroll">{REVIEWS.map(([av, n, txt]) => <div key={n} className="ga-review"><div><img src={'/media/' + av + '.jpg'} alt=""/><b>{n}</b><span className="ga-stars">★★★★★</span></div><p>{txt}</p></div>)}</div>
    </>;
  } else if (['services', 'menu', 'shop', 'classes'].includes(view)) {
    const cats = ['All', ...new Set(t.items.map(i => i.duration))].slice(0, 5);
    body = <><h3 className="ga-title">{FEATURES[view].tab}</h3>
      <div className="ga-search input"><Icon name="search" size={14}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder={'Search ' + FEATURES[view].tab.toLowerCase()}/>{query && <button onClick={() => setQuery('')} aria-label="Clear"><Icon name="x" size={12}/></button>}</div>
      {view !== 'services' && <div className="ga-chips">{cats.map(c => <button key={c} onClick={() => setChip(c)} style={chip === c ? { background: accent, color: '#fff' } : undefined}>{c}</button>)}</div>}
      <div className="ga-list">{filtered.map(item => <Item key={item.name} item={item} i={t.items.indexOf(item)}/>)}{!filtered.length && <p className="ga-none">No results for “{query}”</p>}</div>
      {sells && count > 0 && <button className="ga-cta sticky" style={{ background: accent }} onClick={() => go('cart')}>View basket · {count} item{count > 1 ? 's' : ''} · {money(total)}</button>}</>;
  } else if (view === 'listings') {
    body = <><h3 className="ga-title">Homes for sale</h3>
      <div className="ga-search input"><Icon name="search" size={14}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search area or street"/></div>
      {filtered.map(h => { const i = t.items.indexOf(h); return <div key={h.name} className="ga-listing" onClick={() => setSheet({ type: 'item', item: h, i })}><img src={'/media/' + listingImgs[i % 3] + '.jpg'} alt=""/>
        <button className="ga-heart" onClick={e => { e.stopPropagation(); toggleSave(h.name); }} style={{ color: saved.includes(h.name) ? '#ef4444' : '#64748b' }} aria-label="Save"><Icon name="heart" size={14}/></button>
        <div><div className="ga-row"><b>{h.name}</b><b style={{ color: accent }}>{money(h.price, true)}</b></div><small>{h.desc}</small><small className="ga-meta">{h.duration}</small></div></div>; })}</>;
  } else if (view === 'booking') {
    const bookable = t.items.filter(i => i.duration !== 'Quote');
    body = <><h3 className="ga-title">{t.cta}</h3>
      <div className="ga-steps">{['Service', 'Date & time', 'Details'].map((s, i) => <span key={s}><i style={book.step >= i ? { background: accent } : undefined}/><small style={book.step === i ? { color: accent } : undefined}>{s}</small></span>)}</div>
      {book.step === 0 && <div className="ga-list">{bookable.map(item => <button key={item.name} className="ga-pick" onClick={() => setBook(b => ({ ...b, item, step: 1 }))}><span className="ga-thumb img"><img src={'/media/' + itemImage(t, t.items.indexOf(item)) + '.jpg'} alt=""/></span><div><b>{item.name}</b><small>{item.duration} · {priceLabel(item)}</small></div><Icon name="chevronRight" size={16}/></button>)}</div>}
      {book.step === 1 && <><button className="ga-chosen" onClick={() => setBook(b => ({ ...b, step: 0 }))}><b>{book.item?.name}</b><span style={{ color: accent }}>Change</span></button><p className="ga-label">Choose a day</p>
        <div className="ga-days">{days().map(d => { const key = d.toDateString(); const on = book.day === key; return <button key={key} onClick={() => setBook(b => ({ ...b, day: key }))} style={on ? { background: accent, color: '#fff', borderColor: accent } : undefined}><small>{d.toLocaleDateString('en-US', { weekday: 'short' })}</small><b>{d.getDate()}</b></button>; })}</div>
        <p className="ga-label">Available times</p>
        <div className="ga-times">{times.map((tm, i) => <button key={tm} disabled={i === 2} onClick={() => setBook(b => ({ ...b, time: tm }))} style={book.time === tm ? { background: accent, color: '#fff', borderColor: accent } : undefined}>{tm}</button>)}</div>
        <button className="ga-cta" disabled={!book.day || !book.time} style={{ background: accent }} onClick={() => setBook(b => ({ ...b, step: 2 }))}>Continue</button></>}
      {book.step === 2 && <form className="ga-form" onSubmit={e => { e.preventDefault(); const when = new Date(book.day).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' }) + ' · ' + book.time; setBookings(b => [{ item: book.item.name, when }, ...b]); if (cfg.f.includes('loyalty')) setStamps(s => Math.min(10, s + 1)); setDone({ title: 'You’re booked in!', text: 'A confirmation is on its way to your phone.', rows: [['Service', book.item.name], ['When', when], ['Name', book.name]] }); }}>
        <label>Your name<input required value={book.name} onChange={e => setBook(b => ({ ...b, name: e.target.value }))} placeholder="Jane Smith"/></label>
        <label>Phone<input required type="tel" value={book.phone} onChange={e => setBook(b => ({ ...b, phone: e.target.value }))} placeholder="(555) 123 4567"/></label>
        <div className="ga-summary"><div><small>Service</small><b>{book.item.name}</b></div><div><small>When</small><b>{new Date(book.day).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })} · {book.time}</b></div><div><small>Price</small><b>{priceLabel(book.item)}</b></div></div>
        <button className="ga-cta" style={{ background: accent }}>Confirm booking</button></form>}</>;
  } else if (view === 'cart') {
    const lines = Object.entries(cart).filter(([, q]) => q > 0);
    body = <><h3 className="ga-title">Your basket</h3>{lines.length ? <>
      <div className="ga-list">{lines.map(([name, q]) => { const item = t.items.find(i => i.name === name); return <div className="ga-item" key={name}><span className="ga-thumb img"><img src={'/media/' + itemImage(t, t.items.indexOf(item)) + '.jpg'} alt=""/></span><div><b>{name}</b><small>{money(item.price)}</small></div>
        <div className="ga-qty"><button onClick={() => setCart(c => ({ ...c, [name]: c[name] - 1 }))}>−</button><b>{q}</b><button onClick={() => setCart(c => ({ ...c, [name]: c[name] + 1 }))}>+</button></div></div>; })}</div>
      <div className="ga-summary"><div><small>Subtotal</small><b>{money(total)}</b></div><div><small>{cfg.f.includes('menu') ? 'Pickup' : 'Delivery'}</small><b>{cfg.f.includes('menu') ? 'Ready in ~15 min' : 'Free'}</b></div><div><small>Total</small><b>{money(total)}</b></div></div>
      <button className="ga-cta" style={{ background: accent }} onClick={() => { const no = '#' + (1000 + Math.floor(Math.random() * 9000)); setOrders(o => [{ no, total: money(total), items: count }, ...o]); setCart({}); if (cfg.f.includes('loyalty')) setStamps(s => Math.min(10, s + 1)); setDone({ title: 'Order placed!', text: cfg.f.includes('menu') ? 'Ready for collection in about 15 minutes.' : 'We’ll email your receipt and tracking.', rows: [['Order', no], ['Total', money(total)]] }); }}>{cfg.f.includes('menu') ? 'Order for pickup · ' : 'Checkout · '}{money(total)}</button></>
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
    const imgs = [t.image, ...galleryImgs.filter(g => g !== t.image)].slice(0, 6);
    body = <><h3 className="ga-title">Our work</h3><div className="ga-gallery">{imgs.map((g, i) => <button key={g} className={i === 0 ? 'big' : ''} onClick={() => setSheet({ type: 'photo', img: g })}><img src={'/media/' + g + '.jpg'} alt=""/></button>)}</div></>;
  } else if (view === 'loyalty') {
    body = <><h3 className="ga-title">Rewards</h3><div className="ga-card" style={{ background: accent }}><small>{cfg.n.toUpperCase()}</small><b>Collect 10, get 1 free</b>
      <div className="ga-stamps">{Array.from({ length: 10 }, (_, i) => <span key={i} className={i < stamps ? 'on' : ''}>{i < stamps ? <Icon name="check" size={14}/> : i + 1}</span>)}</div></div>
      <button className="ga-cta" style={{ background: accent }} onClick={() => setSheet({ type: 'code' })}>Show my code</button>
      {stamps >= 10 && <p className="ga-sub" style={{ color: accent }}>🎉 You’ve earned a free reward!</p>}
      <div className="ga-list">{['Free birthday treat', '10% off your 5th visit', 'Refer a friend, both get $10'].map(r => <div key={r} className="ga-item"><span className="ga-thumb" style={{ background: soft(15), color: accent }}><Icon name="star" size={16}/></span><div><b>{r}</b><small>Members only</small></div></div>)}</div></>;
  } else if (view === 'contact') {
    body = <><h3 className="ga-title">Find us</h3><div className="ga-map"><i/><i/><i/><span style={{ background: accent }}><Icon name="pin" size={16}/></span></div>
      <div className="ga-actions">{[['phone', 'Call', 'Calling ' + cfg.n + '…'], ['chat', 'Message', 'Opening chat…'], ['pin', 'Directions', 'Opening maps…']].map(([ic, l, m]) => <button key={l} onClick={() => l === 'Message' ? setSheet({ type: 'chat' }) : flash(m)}><span style={{ color: accent, background: soft(12) }}><Icon name={ic} size={18}/></span>{l}</button>)}</div>
      <div className="ga-hours"><b>Opening hours</b>{[['Mon – Fri', '8:00 – 18:00'], ['Saturday', '9:00 – 16:00'], ['Sunday', 'Closed']].map(([d, h]) => <div key={d}><span>{d}</span><span>{h}</span></div>)}<em className="ga-open">● Open now</em></div></>;
  } else if (view === 'profile') {
    body = <><div className="ga-me"><span style={{ background: accent }}>J</span><div><b>Jane Smith</b><small>Member since today</small></div></div>
      {cfg.f.includes('loyalty') && <div className="ga-summary"><div><small>Reward stamps</small><b>{stamps} / 10</b></div></div>}
      <div className="ga-sec"><b>Upcoming</b></div>
      {bookings.length || reserved.length ? <div className="ga-list">{[...bookings.map(b => [b.item, b.when]), ...reserved.map(r => [r, 'Class reserved'])].map(([a, b], i) => <div key={i} className="ga-item"><span className="ga-thumb" style={{ background: soft(15), color: accent }}><Icon name="calendar" size={16}/></span><div><b>{a}</b><small>{b}</small></div><button className="ga-link" style={{ color: '#ef4444' }} onClick={() => { setBookings(x => x.filter(y => y.item !== a)); setReserved(x => x.filter(y => y !== a)); flash('Cancelled'); }}>Cancel</button></div>)}</div> : <p className="ga-none">Nothing booked yet.</p>}
      {orders.length > 0 && <><div className="ga-sec"><b>Orders</b></div><div className="ga-list">{orders.map(o => <div key={o.no} className="ga-item"><span className="ga-thumb" style={{ background: soft(15), color: accent }}><Icon name="bag" size={16}/></span><div><b>Order {o.no}</b><small>{o.items} items · {o.total}</small></div><em className="ga-open">Preparing</em></div>)}</div></>}
      {saved.length > 0 && <><div className="ga-sec"><b>Saved</b></div><div className="ga-chips">{saved.map(s => <span key={s}>♥ {s}</span>)}</div></>}
      <div className="ga-settings">
        <label><span>Notifications</span><input type="checkbox" checked={notify} onChange={e => setNotify(e.target.checked)}/><i style={notify ? { background: accent } : undefined}/></label>
        <label><span>Dark mode</span><input type="checkbox" checked={dark} onChange={e => setDark(e.target.checked)}/><i style={dark ? { background: accent } : undefined}/></label>
      </div></>;
  }

  let overlay = null;
  if (sheet?.type === 'item') {
    const { item } = sheet, i = sheet.i ?? t.items.indexOf(item), [label, act] = actionFor(item);
    const listing = cfg.f.includes('listings') && item.price > 10000;
    overlay = <div className="ga-sheet"><div className="ga-sheet-img"><img src={'/media/' + (listing ? listingImgs[i % 3] : itemImage(t, i)) + '.jpg'} alt=""/>
      <button className="ga-iconbtn" onClick={() => setSheet(null)} aria-label="Close"><Icon name="x" size={14}/></button>
      <button className="ga-iconbtn fav" onClick={() => toggleSave(item.name)} style={{ color: saved.includes(item.name) ? '#ef4444' : undefined }} aria-label="Save"><Icon name="heart" size={14}/></button></div>
      <div className="ga-sheet-body"><div className="ga-row"><h3>{item.name}</h3><b style={{ color: accent }}>{listing ? money(item.price, true) : priceLabel(item)}</b></div>
        <small className="ga-meta">{item.duration} · <span className="ga-stars">★ 4.{8 + (i % 2)}</span> ({40 + i * 17} reviews)</small><p>{item.desc}. {listing ? 'Bright, spacious and move-in ready, close to schools, parks and transport.' : 'One of our most-loved options, prepared by our experienced team with care.'}</p>
        {listing ? <button className="ga-cta" style={{ background: accent }} onClick={() => cfg.f.includes('booking') ? startBooking({ ...item, name: 'Viewing: ' + item.name }) : setSheet({ type: 'chat' })}>{cfg.f.includes('booking') ? 'Book a viewing' : 'Ask about this home'}</button>
          : <button className="ga-cta" style={{ background: accent }} onClick={() => { act(); if (sells) setSheet(null); }}>{sells ? 'Add to basket · ' + priceLabel(item) : label === 'Book' ? 'Book this' : label}</button>}</div></div>;
  } else if (sheet?.type === 'photo') {
    overlay = <div className="ga-lightbox" onClick={() => setSheet(null)}><img src={'/media/' + sheet.img + '.jpg'} alt=""/><small>Tap to close</small></div>;
  } else if (sheet?.type === 'notes') {
    overlay = <div className="ga-sheet small"><div className="ga-sheet-body"><div className="ga-row"><h3>Notifications</h3><button className="ga-iconbtn" onClick={() => setSheet(null)} aria-label="Close"><Icon name="x" size={14}/></button></div>
      {[['sparkles', 'Welcome to ' + cfg.n + '!', 'Thanks for downloading our app.'], ['star', 'New: 15% off', 'Your first ' + (sells ? 'order' : 'visit') + ' is on us (partly).'], ['bell', 'Reminders are on', 'We’ll nudge you before appointments.']].map(([ic, a, b]) => <div key={a} className="ga-note"><span style={{ background: soft(15), color: accent }}><Icon name={ic} size={15}/></span><div><b>{a}</b><small>{b}</small></div></div>)}</div></div>;
  } else if (sheet?.type === 'code') {
    overlay = <div className="ga-sheet small"><div className="ga-sheet-body center"><h3>Scan at the counter</h3><div className="ga-fakeqr">{Array.from({ length: 49 }, (_, i) => <i key={i} style={{ background: (i * 7 + i % 5) % 3 ? '#0f172a' : 'transparent' }}/>)}</div><b>{initial}-4821</b>
      <button className="ga-cta" style={{ background: accent }} onClick={() => { setStamps(s => Math.min(10, s + 1)); setSheet(null); flash('Stamp added!'); }}>Simulate a scan (+1 stamp)</button></div></div>;
  } else if (sheet?.type === 'chat') {
    overlay = <ChatSheet accent={accent} name={cfg.n} onClose={() => setSheet(null)}/>;
  }

  return <div className={'ga ga-' + cfg.s + (compact ? ' compact' : '') + (dark ? ' ga-dark' : '')} style={{ '--ac': accent }}>
    {booting && <div className="ga-splash" style={{ background: accent }}><span>{initial}</span><b>{cfg.n}</b><i/></div>}
    <div className="ga-status"><span>9:41</span><span className="ga-dots"><i/><i/><i/><b/></span></div>
    <div className="ga-head">
      {view !== 'home' || done ? <button className="ga-iconbtn" onClick={() => go('home')} aria-label="Back"><Icon name="chevronRight" size={16} style={{ transform: 'rotate(180deg)' }}/></button> : <span className="ga-logo" style={{ background: accent }}>{initial}</span>}
      <b>{view === 'home' || done ? cfg.n : view === 'cart' ? 'Basket' : view === 'profile' ? 'My account' : FEATURES[view]?.tab || cfg.n}</b>
      {sells && <button className="ga-iconbtn" onClick={() => go('cart')} aria-label="Basket"><Icon name="bag" size={16}/>{count > 0 && <em style={{ background: accent }}>{count}</em>}</button>}
      <button className="ga-iconbtn" aria-label="Notifications" onClick={() => setSheet({ type: 'notes' })}><Icon name="bell" size={16}/>{notify && <em className="dot" style={{ background: '#ef4444' }}/>}</button>
      <button className="ga-iconbtn" aria-label="My account" onClick={() => go('profile')}><Icon name="user" size={16}/></button>
    </div>
    <div className="ga-body" key={view + (done ? 'd' : '')}>{body}</div>
    <nav className="ga-tabs">{tabs.map(k => { const on = view === k; return <button key={k} onClick={() => go(k)} style={on ? { color: accent } : undefined}><Icon name={k === 'home' ? 'home' : FEATURES[k].icon} size={18}/><small>{k === 'home' ? 'Home' : FEATURES[k].tab}</small>{on && <i style={{ background: accent }}/>}</button>; })}</nav>
    {overlay && <div className="ga-scrim" onClick={() => setSheet(null)}/>}
    {overlay}
    {toast && <div className="ga-toast">{toast}</div>}
  </div>;
}

function ChatSheet({ accent, name, onClose }) {
  const [msgs, setMsgs] = useState([['them', 'Hi! 👋 Thanks for getting in touch with ' + name + '. How can we help?']]);
  const [text, setText] = useState('');
  const send = e => { e.preventDefault(); if (!text.trim()) return; setMsgs(m => [...m, ['me', text.trim()]]); setText(''); setTimeout(() => setMsgs(m => [...m, ['them', 'Thanks! A member of our team will reply shortly. 😊']]), 900); };
  return <div className="ga-sheet chat"><div className="ga-sheet-body"><div className="ga-row"><h3>Message us</h3><button className="ga-iconbtn" onClick={onClose} aria-label="Close"><Icon name="x" size={14}/></button></div>
    <div className="ga-msgs">{msgs.map(([who, t], i) => <p key={i} className={who} style={who === 'me' ? { background: accent } : undefined}>{t}</p>)}</div>
    <form onSubmit={send} className="ga-send"><input value={text} onChange={e => setText(e.target.value)} placeholder="Type a message"/><button style={{ background: accent }} aria-label="Send"><Icon name="arrowRight" size={14}/></button></form></div></div>;
}
