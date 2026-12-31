'use client';
// One interactive screen per feature "kind" (see FEATURES in lib/templates.js).
import { useEffect, useState } from 'react';
import { FEATURES } from '../../lib/templates';
import { ARTICLES, Bars, Donut, Empty, Icon, Img, Line, Qr, REVIEWS, Ring, Stars, TIMES, dayName, heroImg, isService, itemPic, money, nextDays, priceLabel, shortDate, teamFor } from './kit';

const Title = ({ children, sub }) => <div className="g-title"><h3>{children}</h3>{sub && <p>{sub}</p>}</div>;
const Chips = ({ list, value, onChange }) => <div className="g-chips">{list.map(c => <button key={c} className={value === c ? 'on' : ''} onClick={() => onChange(c)}>{c}</button>)}</div>;
const Cta = ({ children, onClick, disabled, ghost, type = 'button' }) => <button type={type} className={'g-cta' + (ghost ? ' ghost' : '')} onClick={onClick} disabled={disabled}>{children}</button>;
export { Title, Chips, Cta };

function Search({ value, onChange, placeholder }) {
  return <label className="g-search"><Icon name="search" size={15}/><input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}/>{value && <button onClick={() => onChange('')} aria-label="Clear"><Icon name="x" size={12}/></button>}</label>;
}

// ---------- ORDER (menu / shop) ----------
function Order({ ctx, fk }) {
  const { cfg, t, cart } = ctx;
  const [q, setQ] = useState('');
  const cats = ['All', ...new Set(t.items.map(i => i.m))];
  const [cat, setCat] = useState(() => cats.includes(ctx.params?.category) ? ctx.params.category : 'All');
  const list = t.items.map((x, i) => [x, i]).filter(([x]) => (cat === 'All' || x.m === cat) && (x.n + x.d).toLowerCase().includes(q.toLowerCase()));
  return <>
    <Title sub={t.tagline}>{ctx.L(fk)}</Title>
    <Search value={q} onChange={setQ} placeholder={'Search ' + ctx.L(fk).toLowerCase()}/>
    <Chips list={cats} value={cat} onChange={setCat}/>
    <div className={'g-grid2 ' + (ctx.arch === 'food' ? 'food' : '')}>{list.map(([x, i]) => <button key={x.n} className="g-prod" onClick={() => ctx.openSheet({ type: 'item', item: x, i })}>
      <span className="g-prod-img"><Img src={itemPic(cfg, i)}/><i className="g-heart" onClick={e => { e.stopPropagation(); ctx.store.toggleSave(x.n); }} style={ctx.store.saved.includes(x.n) ? { color: '#ef4444' } : undefined}><Icon name="heart" size={13}/></i></span>
      <b>{x.n}</b><small>{x.d}</small>
      <span className="g-prod-row"><b>{priceLabel(x)}</b><i className="g-add" onClick={e => { e.stopPropagation(); cart.add(x); }}><Icon name="plus" size={14}/></i></span>
    </button>)}</div>
    {!list.length && <Empty icon="search" text={`No results for “${q}”`}/>}
  </>;
}

// ---------- CART ----------
export function Cart({ ctx }) {
  const { cart, t, cfg } = ctx;
  const lines = Object.entries(cart.lines).filter(([, q]) => q > 0);
  const food = ctx.arch === 'food';
  const [mode, setMode] = useState(food ? 'Delivery' : 'Standard');
  if (!lines.length) return <Empty icon="bag" text="Your basket is empty"><Cta onClick={() => ctx.go(cfg.f.find(k => FEATURES[k].kind === 'order') || 'home')}>Start browsing</Cta></Empty>;
  const fee = mode === 'Pickup' ? 0 : food ? 2.49 : mode === 'Express' ? 6.99 : 0;
  return <>
    <Title>Your basket</Title>
    <div className="g-list">{lines.map(([name, q]) => { const i = t.items.findIndex(x => x.n === name); const x = t.items[i]; return <div className="g-row" key={name}><span className="g-thumb"><Img src={itemPic(cfg, i)}/></span><div><b>{name}</b><small>{priceLabel(x)}</small></div>
      <div className="g-qty"><button onClick={() => cart.set(name, q - 1)}>−</button><b>{q}</b><button onClick={() => cart.set(name, q + 1)}>+</button></div></div>; })}</div>
    <Chips list={food ? ['Delivery', 'Pickup'] : ['Standard', 'Express']} value={mode} onChange={setMode}/>
    <div className="g-summary"><div><span>Subtotal</span><b>{money(cart.total)}</b></div><div><span>{food ? 'Delivery fee' : 'Shipping'}</span><b>{fee ? money(fee) : 'Free'}</b></div><div className="tot"><span>Total</span><b>{money(cart.total + fee)}</b></div></div>
    <Cta onClick={() => { const no = '#' + (1000 + Math.floor(Math.random() * 9000)); ctx.store.addOrder({ no, total: money(cart.total + fee), items: cart.count }); cart.clear(); ctx.done({ title: 'Order placed!', text: food ? (mode === 'Pickup' ? 'Ready for collection in about 15 minutes.' : 'Your food is being prepared.') : 'We’ll send tracking as soon as it ships.', rows: [['Order', no], ['Total', money(cart.total + fee)]], next: cfg.f.find(k => FEATURES[k].kind === 'tracking') }); }}>{food && mode === 'Pickup' ? 'Order for pickup' : 'Checkout'} · {money(cart.total + fee)}</Cta>
  </>;
}

// ---------- TRACKING ----------
const TRACK = {
  food: ['Order confirmed', 'Preparing your food', 'Rider on the way', 'Delivered'],
  retail: ['Order placed', 'Packed', 'Shipped', 'Out for delivery'],
  services: ['Job booked', 'Technician assigned', 'On the way', 'Job complete'],
  travel: ['Collected', 'In transit', 'Out for delivery', 'Delivered'],
  health: ['Request received', 'Being prepared', 'Out for delivery', 'Delivered'],
  pets: ['Order placed', 'Packed', 'On the way', 'Delivered'],
};
function Tracking({ ctx, fk }) {
  const steps = TRACK[ctx.arch] || TRACK.retail;
  const [step, setStep] = useState(1);
  const [id, setId] = useState(ctx.store.orders[0]?.no || (ctx.arch === 'travel' ? 'SW-48213' : '#4821'));
  useEffect(() => { const t = setInterval(() => setStep(s => s < steps.length - 1 ? s + 1 : s), 3500); return () => clearInterval(t); }, [steps.length]);
  const who = ctx.arch === 'services' ? ['Mike R.', 'Your technician'] : ctx.arch === 'food' ? ['Ahmed K.', 'Your rider'] : ['Lisa M.', 'Your courier'];
  return <>
    <Title sub={'Tracking ' + id}>{ctx.L(fk)}</Title>
    {ctx.arch === 'travel' && <label className="g-search"><Icon name="package" size={15}/><input value={id} onChange={e => setId(e.target.value)} placeholder="Tracking number"/></label>}
    <div className="g-map tall"><i/><i/><i/><svg viewBox="0 0 300 160" className="g-route"><path d="M30 130 C 90 120, 110 40, 180 60 S 260 30, 270 30" fill="none" stroke="var(--ac)" strokeWidth="4" strokeDasharray="8 8"/></svg><span className="g-pin a"><Icon name="home" size={14}/></span><span className="g-pin b" style={{ left: 30 + step * 75 + 'px' }}><Icon name={ctx.arch === 'services' ? 'wrench' : ctx.arch === 'food' ? 'bag' : 'truck'} size={14}/></span></div>
    <div className="g-card g-eta"><div><small>Estimated arrival</small><b>{step >= steps.length - 1 ? 'Arrived' : (steps.length - 1 - step) * 7 + ' min'}</b></div><Ring value={(step + 1) / steps.length * 100} size={56} stroke={6} color="var(--ac)"><b style={{ fontSize: 12 }}>{Math.round((step + 1) / steps.length * 100)}%</b></Ring></div>
    <ol className="g-timeline">{steps.map((s, i) => <li key={s} className={i < step ? 'done' : i === step ? 'now' : ''}><i>{i < step ? <Icon name="check" size={11} stroke={3}/> : null}</i><div><b>{s}</b><small>{i <= step ? ['09:41', '09:48', '10:02', '10:15'][i] : 'Pending'}</small></div></li>)}</ol>
    <div className="g-row g-card"><span className="g-av"><Img src="/media/av2.jpg"/></span><div><b>{who[0]}</b><small>{who[1]} · ★ 4.9</small></div><button className="g-round" onClick={() => ctx.flash('Calling ' + who[0] + '…')}><Icon name="phone" size={15}/></button><button className="g-round" onClick={() => ctx.openSheet({ type: 'chat' })}><Icon name="chat" size={15}/></button></div>
  </>;
}

// ---------- RESERVE (table) ----------
function Reserve({ ctx, fk }) {
  const [day, setDay] = useState(null), [time, setTime] = useState(null), [size, setSize] = useState(2), [occ, setOcc] = useState('None');
  return <>
    <Title sub="Instant confirmation, free cancellation">{ctx.L(fk)}</Title>
    <div className="g-hero-sm"><Img src={heroImg(ctx.cfg)}/><div><b>{ctx.cfg.n}</b><small>★ 4.8 · 1.2 km away</small></div></div>
    <p className="g-label">Party size</p>
    <div className="g-stepper"><button onClick={() => setSize(Math.max(1, size - 1))}>−</button><b>{size} {size === 1 ? 'guest' : 'guests'}</b><button onClick={() => setSize(Math.min(12, size + 1))}>+</button></div>
    <p className="g-label">Date</p><Days value={day} onChange={setDay}/>
    <p className="g-label">Time</p><Times value={time} onChange={setTime} list={['12:00', '12:30', '13:00', '18:00', '18:30', '19:00', '19:30', '20:30']}/>
    <p className="g-label">Occasion</p><Chips list={['None', 'Birthday', 'Date night', 'Business']} value={occ} onChange={setOcc}/>
    <Cta disabled={!day || !time} onClick={() => { const when = shortDate(new Date(day)) + ' · ' + time; ctx.store.addBooking({ item: 'Table for ' + size, when }); ctx.done({ title: 'Table reserved!', text: 'See you soon. We’ll text a reminder on the day.', rows: [['Guests', String(size)], ['When', when], ['Occasion', occ]] }); }}>Reserve table</Cta>
  </>;
}
function Days({ value, onChange, n = 7 }) {
  return <div className="g-days">{nextDays(n, 1).map(d => { const k = d.toDateString(); return <button key={k} className={value === k ? 'on' : ''} onClick={() => onChange(k)}><small>{dayName(d)}</small><b>{d.getDate()}</b></button>; })}</div>;
}
function Times({ value, onChange, list = TIMES }) {
  return <div className="g-times">{list.map((tm, i) => <button key={tm} disabled={i === 2} className={value === tm ? 'on' : ''} onClick={() => onChange(tm)}>{tm}</button>)}</div>;
}

// ---------- OFFERS ----------
function Offers({ ctx, fk }) {
  const { cfg, t } = ctx;
  const offers = [['15% OFF', 'your first ' + (ctx.arch === 'food' ? 'order' : 'booking'), 'WELCOME15'], ['2 FOR 1', 'every Tuesday on ' + t.items[0].n, 'TWOSDAY'], ['FREE', ctx.arch === 'food' ? 'delivery over $25' : 'gift with orders over $50', 'FREEBIE']];
  return <>
    <Title sub="Fresh deals every week">{ctx.L(fk)}</Title>
    {offers.map(([big, small, code], i) => <div key={code} className={'g-offer o' + i}><div><b>{big}</b><span>{small}</span><button onClick={() => { navigator.clipboard?.writeText(code).catch(() => {}); ctx.flash('Code ' + code + ' copied'); }}><Icon name="tag" size={13}/> {code}</button></div><Img src={itemPic(cfg, i)}/></div>)}
  </>;
}

// ---------- LOYALTY ----------
function Loyalty({ ctx, fk }) {
  const { stamps } = ctx.store;
  return <>
    <Title>{ctx.L(fk)}</Title>
    <div className="g-loycard"><div className="g-row-sb"><small>{ctx.cfg.n.toUpperCase()}</small><Icon name="star" size={18}/></div><b>{stamps * 120} points</b><span>Collect 10 stamps, get 1 free</span>
      <div className="g-stamps">{Array.from({ length: 10 }, (_, i) => <span key={i} className={i < stamps ? 'on' : ''}>{i < stamps ? <Icon name="check" size={13} stroke={3}/> : i + 1}</span>)}</div></div>
    <Cta onClick={() => ctx.openSheet({ type: 'scan' })}>Show my card</Cta>
    {stamps >= 10 && <p className="g-note">🎉 You’ve earned a free reward!</p>}
    <p className="g-label">Rewards</p>
    <div className="g-list">{[['gift', 'Free birthday treat', 'Unlocked'], ['tag', '10% off your next visit', '500 pts'], ['users', 'Refer a friend, both get $10', 'Share']].map(([ic, a, b]) => <div key={a} className="g-row g-card"><span className="g-ic"><Icon name={ic} size={16}/></span><div><b>{a}</b><small>Members only</small></div><em className="g-pill">{b}</em></div>)}</div>
  </>;
}

// ---------- REVIEWS ----------
function Reviews({ ctx, fk }) {
  const [list, setList] = useState(REVIEWS);
  const [stars, setStars] = useState(5), [text, setText] = useState('');
  return <>
    <Title>{ctx.L(fk)}</Title>
    <div className="g-card g-rating"><div><b>4.9</b><Stars n={5}/><small>{list.length + 212} reviews</small></div><div className="g-rbars">{[5, 4, 3, 2, 1].map((n, i) => <div key={n}><small>{n}</small><i><em style={{ width: [86, 10, 3, 1, 0][i] + '%' }}/></i></div>)}</div></div>
    <form className="g-card g-form" onSubmit={e => { e.preventDefault(); if (!text.trim()) return; setList([['av3', 'You', stars, text.trim()], ...list]); setText(''); ctx.flash('Thanks for your review!'); }}>
      <div className="g-starpick">{[1, 2, 3, 4, 5].map(n => <button type="button" key={n} onClick={() => setStars(n)} style={{ color: n <= stars ? '#f59e0b' : '#cbd5e1' }}>★</button>)}</div>
      <textarea rows={2} value={text} onChange={e => setText(e.target.value)} placeholder="Share your experience"/><Cta type="submit">Post review</Cta></form>
    <div className="g-list">{list.map(([av, n, s, txt], i) => <div key={i} className="g-card g-review"><div className="g-row"><span className="g-av sm"><Img src={'/media/' + av + '.jpg'}/></span><div><b>{n}</b><Stars n={s}/></div></div><p>{txt}</p></div>)}</div>
  </>;
}

// ---------- QUOTE / FORMS ----------
const FORM = {
  catering: { title: 'Plan your order', fields: [['Event date', 'date'], ['Number of guests', 'number'], ['What would you like?', 'area']], send: 'Request quote', ok: ['Request sent!', 'Our team will reply with a menu and price within 24 hours.'] },
  admissions: { title: 'Apply now', fields: [['Student name', 'text'], ['Program', 'select'], ['Preferred start', 'date'], ['Anything we should know?', 'area']], send: 'Submit application', ok: ['Application received', 'Our admissions team will contact you within 2 working days.'] },
  volunteer: { title: 'Join us', fields: [['Your name', 'text'], ['Role', 'select:Events,Fundraising,Mentoring,Admin'], ['Availability', 'select:Weekdays,Weekends,Evenings'], ['Why do you want to help?', 'area']], send: 'Sign me up', ok: ['Welcome aboard!', 'Our volunteer coordinator will be in touch soon.'] },
  quote: { title: 'Tell us about the job', fields: [['What do you need?', 'select'], ['Describe the job', 'area'], ['Add a photo', 'photo'], ['Address or postcode', 'text']], send: 'Get my quote', ok: ['Quote request sent', 'We usually reply within 2 hours with a fixed price.'] },
};
function Quote({ ctx, fk }) {
  const spec = FORM[fk] || FORM.quote;
  const [photo, setPhoto] = useState('');
  const opts = s => s.includes(':') ? s.split(':')[1].split(',') : ctx.t.items.map(i => i.n);
  return <>
    <Title sub="Takes less than a minute">{ctx.L(fk)}</Title>
    <form className="g-form" onSubmit={e => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.currentTarget)); ctx.done({ title: spec.ok[0], text: spec.ok[1], rows: Object.entries(d).filter(([, v]) => typeof v === 'string' && v).slice(0, 3).map(([k, v]) => [k, v.length > 28 ? v.slice(0, 28) + '…' : v]) }); }}>
      <p className="g-label">{spec.title}</p>
      {spec.fields.map(([label, type]) => type.startsWith('select') ? <label key={label}>{label}<select name={label}>{opts(type).map(o => <option key={o}>{o}</option>)}</select></label>
        : type === 'area' ? <label key={label}>{label}<textarea name={label} rows={3} required/></label>
        : type === 'photo' ? <label key={label} className="g-upload">{photo ? <img src={photo} alt="Upload"/> : <><Icon name="camera" size={18}/> {label}</>}<input type="file" accept="image/*" onChange={e => { const f = e.target.files?.[0]; if (f) setPhoto(URL.createObjectURL(f)); }}/></label>
        : <label key={label}>{label}<input name={label} type={type} required min={type === 'number' ? 1 : undefined}/></label>)}
      <label>Your name<input name="Name" required/></label>
      <label>Phone<input name="Phone" type="tel" required/></label>
      <Cta type="submit">{spec.send}</Cta>
    </form>
  </>;
}

// ---------- BOOKING ----------
function Booking({ ctx, fk }) {
  const { cfg, t } = ctx;
  const viewing = fk === 'viewings';
  const facilityBooking = Boolean(t.facilityBooking);
  const facilityType = t.bookingMode === 'tee time' ? 'Tee time' : 'Court';
  const svc = t.items.filter(i => i.m !== 'Quote' && (viewing || isService(i)));
  const list = svc.length ? svc : t.items.filter(i => i.m !== 'Quote');
  const team = teamFor(cfg);
  const [st, setSt] = useState({ step: ctx.params?.item ? 1 : 0, item: ctx.params?.item || null, who: null, day: null, time: null });
  const set = p => setSt(s => ({ ...s, ...p }));
  const completeBooking = () => {
    const when = new Date(st.day).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' }) + ' · ' + st.time;
    ctx.store.addBooking({ item: st.item.n, when });
    if (cfg.f.includes('loyalty')) ctx.store.setStamps(s => Math.min(10, s + 1));
    ctx.done({
      title: viewing ? 'Viewing booked!' : facilityBooking ? `${facilityType} booking confirmed!` : 'You’re booked in!',
      text: facilityBooking ? 'Demo payment complete. No real money was charged.' : 'A confirmation is on its way to your phone.',
      rows: [
        [viewing ? 'Property' : facilityBooking ? facilityType : 'Service', st.item.n],
        ['When', when],
        ...(facilityBooking ? [['Demo payment', priceLabel(st.item)]] : []),
        ...(st.who ? [['With', st.who]] : []),
      ],
    });
  };
  const bookingSteps = facilityBooking ? ['Choose', 'Date & time', 'Details', 'Payment'] : ['Choose', 'Date & time', 'Details'];
  return <>
    <Title>{ctx.L(fk)}</Title>
    <div className="g-steps">{bookingSteps.map((s, i) => <span key={s} className={st.step >= i ? 'on' : ''}><i/><small>{s}</small></span>)}</div>
    {st.step === 0 && <div className="g-list">{list.map(x => { const i = t.items.indexOf(x); return <button key={x.n} className="g-row g-card" onClick={() => set({ item: x, step: 1 })}><span className="g-thumb"><Img src={itemPic(cfg, i)}/></span><div><b>{viewing ? x.n : x.n}</b><small>{viewing ? x.m : x.m + ' · ' + priceLabel(x)}</small></div><Icon name="chevronRight" size={16}/></button>; })}</div>}
    {st.step === 1 && <>
      <button className="g-chosen" onClick={() => set({ step: 0 })}><b>{st.item.n}</b><span>Change</span></button>
      {!viewing && !facilityBooking && ['health', 'beauty', 'pets', 'fitness'].includes(ctx.arch) && <><p className="g-label">With</p><div className="g-hscroll">{team.map(p => <button key={p.name} className={'g-who' + (st.who === p.name ? ' on' : '')} onClick={() => set({ who: p.name })}><span className="g-av"><Img src={p.img}/></span><small>{p.name.split(' ').slice(-1)}</small></button>)}</div></>}
      <p className="g-label">Day</p><Days value={st.day} onChange={day => set({ day })}/>
      <p className="g-label">Available times</p><Times value={st.time} onChange={time => set({ time })}/>
      <Cta disabled={!st.day || !st.time} onClick={() => set({ step: 2 })}>Continue</Cta>
    </>}
    {st.step === 2 && <form className="g-form" onSubmit={e => { e.preventDefault(); if (facilityBooking) set({ step: 3 }); else completeBooking(); }}>
      <label>Your name<input required placeholder="Jane Smith"/></label>
      <label>Phone<input required type="tel" placeholder="(555) 123 4567"/></label>
      <div className="g-summary"><div><span>{viewing ? 'Property' : facilityBooking ? facilityType : 'Service'}</span><b>{st.item.n}</b></div><div><span>When</span><b>{shortDate(new Date(st.day))} · {st.time}</b></div>{!viewing && <div><span>Price</span><b>{priceLabel(st.item)}</b></div>}</div>
      <Cta type="submit">{facilityBooking ? 'Continue to payment' : 'Confirm booking'}</Cta>
    </form>}
    {st.step === 3 && facilityBooking && <div className="g-form">
      <div className="g-card"><b>Demo checkout</b><p className="g-muted">This simulates payment only. No card details are needed and no money will be charged.</p></div>
      <div className="g-summary">
        <div><span>{facilityType}</span><b>{st.item.n}</b></div>
        <div><span>When</span><b>{shortDate(new Date(st.day))} · {st.time}</b></div>
        <div className="tot"><span>Total</span><b>{priceLabel(st.item)}</b></div>
      </div>
      <Cta onClick={completeBooking}>Pay {priceLabel(st.item)} · Demo</Cta>
    </div>}
  </>;
}

// ---------- SERVICES ----------
function Services({ ctx, fk }) {
  const { cfg, t } = ctx;
  const sell = cfg.f.find(k => FEATURES[k].kind === 'order');
  const action = x => sell && !isService(x) ? ['Add', () => ctx.cart.add(x)] : cfg.f.includes('booking') && x.m !== 'Quote' && isService(x) ? ['Book', () => ctx.go('booking', { item: x })] : cfg.f.includes('quote') ? ['Quote', () => ctx.go('quote')] : ['Enquire', () => ctx.openSheet({ type: 'chat' })];
  return <>
    <Title sub={t.tagline}>{ctx.L(fk)}</Title>
    <div className="g-list">{t.items.map((x, i) => { const [l, a] = action(x); return <div key={x.n} className="g-svc" onClick={() => ctx.openSheet({ type: 'item', item: x, i })}>
      <span className="g-svc-img"><Img src={itemPic(cfg, i)}/></span><div><b>{x.n}</b><small>{x.d}</small><span className="g-meta"><Icon name="clock" size={12}/> {x.m}</span></div>
      <div className="g-svc-r"><b>{priceLabel(x)}</b><button onClick={e => { e.stopPropagation(); a(); }}>{l}</button></div></div>; })}</div>
  </>;
}

// ---------- TEAM ----------
function Team({ ctx, fk }) {
  const people = teamFor(ctx.cfg, fk);
  return <>
    <Title sub={people[0].vendor ? 'Vetted and insured' : 'Experienced, friendly and highly rated'}>{ctx.L(fk)}</Title>
    <div className="g-list">{people.map((p, i) => <div key={p.name} className="g-person" onClick={() => ctx.openSheet({ type: 'person', p })}>
      {p.vendor ? <span className="g-ic lg"><Icon name="wrench" size={20}/></span> : <span className="g-person-img"><Img src={p.img}/></span>}
      <div><small className="g-tagline">{p.role}</small><b>{p.name}</b><span className="g-meta">★ {p.rating} · {p.years} yrs exp.</span>{p.vendor && <em className="g-pill green">● Available</em>}</div>
      <button className="g-round ac" onClick={e => { e.stopPropagation(); ctx.cfg.f.includes('booking') ? ctx.go('booking') : ctx.flash(p.vendor ? 'Job assigned to ' + p.name : 'Request sent to ' + p.name); }}><Icon name="arrowRight" size={15}/></button>
    </div>)}</div>
  </>;
}

// ---------- CONSULT ----------
function Consult({ ctx, fk }) {
  const doc = teamFor(ctx.cfg, 'doctors')[0];
  const [call, setCall] = useState(false), [secs, setSecs] = useState(0), [mute, setMute] = useState(false);
  useEffect(() => { if (!call) return; const t = setInterval(() => setSecs(s => s + 1), 1000); return () => clearInterval(t); }, [call]);
  if (call) return <div className="g-call"><Img src={doc.img} className="g-call-bg"/><div className="g-call-top"><em>● {String(Math.floor(secs / 60)).padStart(2, '0')}:{String(secs % 60).padStart(2, '0')}</em><b>{doc.name}</b></div><span className="g-call-self"><Img src="/media/av3.jpg"/></span>
    <div className="g-call-bar"><button onClick={() => setMute(!mute)} className={mute ? 'off' : ''}><Icon name="mic" size={18}/></button><button onClick={() => ctx.flash('Camera switched')}><Icon name="video" size={18}/></button><button className="end" onClick={() => { setCall(false); ctx.done({ title: 'Consultation complete', text: 'Your notes and any prescription will appear in your records.', rows: [['With', doc.name], ['Duration', Math.max(1, Math.round(secs / 60)) + ' min']] }); }}><Icon name="phone" size={18}/></button></div></div>;
  return <>
    <Title sub="Secure video, no waiting room">{ctx.L(fk)}</Title>
    <div className="g-consult"><Img src={doc.img}/><div><small>{doc.role}</small><b>{doc.name}</b><span>★ {doc.rating} · Available now</span></div></div>
    <div className="g-row-2"><div className="g-card"><small>Wait time</small><b>~2 min</b></div><div className="g-card"><small>Fee</small><b>$35</b></div></div>
    <Cta onClick={() => { setSecs(0); setCall(true); }}><Icon name="video" size={16}/> Join video call</Cta>
    <Cta ghost onClick={() => ctx.go('booking')}>Schedule for later</Cta>
  </>;
}

// ---------- RECORDS ----------
function Records({ ctx, fk }) {
  const pet = ctx.cfg.i === 'vet';
  const rows = pet ? [['Annual check-up', 'Healthy', 'ok'], ['Vaccination booster', 'Due in 3 weeks', 'warn'], ['Weight check', '12.4 kg', 'ok'], ['Dental assessment', 'Review', 'warn']]
    : [['Blood test panel', 'Normal', 'ok'], ['Cholesterol', 'Review', 'warn'], ['Hand X-ray', 'Normal', 'ok'], ['Blood pressure', '120/80', 'ok']];
  return <>
    <Title sub={pet ? 'Bailey · Golden retriever' : 'Results and history'}>{ctx.L(fk)}</Title>
    <div className="g-card g-vitals"><div><small>{pet ? 'Weight trend' : 'Blood pressure'}</small><b>{pet ? '12.4 kg' : '120/80'}</b></div><Bars values={[60, 72, 55, 80, 68, 75, 70]} labels={['M', 'T', 'W', 'T', 'F', 'S', 'S']} color="var(--ac)" height={70}/></div>
    <div className="g-list">{rows.map(([a, b, s], i) => <button key={a} className="g-row g-card" onClick={() => ctx.openSheet({ type: 'text', title: a, text: `${b}. Reviewed by your clinician on ${shortDate(nextDays(1, -3 - i)[0])}. Tap “Message” if you have any questions.` })}><span className="g-ic"><Icon name="file" size={16}/></span><div><b>{a}</b><small>{shortDate(nextDays(1, -3 - i * 5)[0])}</small></div><em className={'g-pill ' + (s === 'ok' ? 'green' : 'amber')}>{b}</em></button>)}</div>
  </>;
}

// ---------- REFILL ----------
function Refill({ ctx, fk }) {
  const meds = [['Omega-3 Fish Oil', '1 capsule, with meal'], ['Magnesium Citrate 200mg', '1 tablet, with water'], ['Amoxicillin 500mg', '3x daily, 7 days'], ['Vitamin D3 1000IU', '1 tablet daily']];
  const [sel, setSel] = useState([meds[0][0]]), [how, setHow] = useState('Collect in store');
  return <>
    <Title sub="Ready in as little as 2 hours">{ctx.L(fk)}</Title>
    <div className="g-list">{meds.map(([n, d]) => { const on = sel.includes(n); return <button key={n} className={'g-row g-card g-check' + (on ? ' on' : '')} onClick={() => setSel(on ? sel.filter(x => x !== n) : [...sel, n])}><i>{on && <Icon name="check" size={12} stroke={3}/>}</i><div><b>{n}</b><small>{d}</small></div><span className="g-pillpic"/></button>; })}</div>
    <Chips list={['Collect in store', 'Home delivery']} value={how} onChange={setHow}/>
    <Cta disabled={!sel.length} onClick={() => ctx.done({ title: 'Refill requested', text: how === 'Home delivery' ? 'We’ll deliver tomorrow morning.' : 'We’ll text you when it’s ready to collect.', rows: [['Items', String(sel.length)], ['Method', how]] })}>Request {sel.length} refill{sel.length === 1 ? '' : 's'}</Cta>
  </>;
}

// ---------- EMERGENCY ----------
function Emergency({ ctx, fk }) {
  const [calling, setCalling] = useState(false);
  return <>
    <Title sub="Help is one tap away, 24/7">{ctx.L(fk)}</Title>
    <button className={'g-sos' + (calling ? ' on' : '')} onClick={() => { setCalling(true); ctx.flash('Connecting you now…'); setTimeout(() => setCalling(false), 4000); }}><span><Icon name="phone" size={34}/><b>{calling ? 'Calling…' : 'Tap to call'}</b></span></button>
    <div className="g-card g-row"><span className="g-ic"><Icon name="pin" size={16}/></span><div><b>Nearest location</b><small>{ctx.cfg.n} · 1.2 km · Open now</small></div><button className="g-round" onClick={() => ctx.flash('Opening maps…')}><Icon name="arrowRight" size={14}/></button></div>
    <div className="g-card g-row"><span className="g-ic"><Icon name="clock" size={16}/></span><div><b>Average response</b><small>Under 60 minutes</small></div></div>
  </>;
}

// ---------- GALLERY ----------
function Gallery({ ctx, fk }) {
  const pics = [1, 2, 3, 4].map(n => itemPic(ctx.cfg, n - 1)).concat(['/media/villa2.jpg', '/media/sea.jpg']);
  return <>
    <Title sub={ctx.t.tagline}>{ctx.L(fk)}</Title>
    <div className="g-gallery">{pics.map((p, i) => <button key={i} className={i === 0 ? 'big' : ''} onClick={() => ctx.openSheet({ type: 'photo', src: p })}><Img src={p}/></button>)}</div>
  </>;
}

// ---------- SCHEDULE (classes / timetable) ----------
function Schedule({ ctx, fk }) {
  const { t } = ctx;
  const [day, setDay] = useState(nextDays(1, 0)[0].toDateString());
  const school = ctx.arch === 'education';
  const facilityBooking = Boolean(t.facilityBooking);
  const sessions = (school ? t.items.slice(0, 3).concat([{ n: 'Lunch & clubs', m: '', d: 'Canteen · Sports hall' }]) : t.items.filter(isService)).map((x, i) => ({ ...x, time: ['08:30', '10:00', '12:30', '15:00'][i % 4], spots: [6, 2, 0, 9][i % 4] }));
  return <>
    <Title sub={school ? 'Today’s lessons' : facilityBooking ? `Choose a ${t.bookingMode} and open time` : 'Reserve your spot'}>{ctx.L(fk)}</Title>
    <div className="g-days">{nextDays(7, 0).map(d => { const k = d.toDateString(); return <button key={k} className={day === k ? 'on' : ''} onClick={() => setDay(k)}><small>{dayName(d)}</small><b>{d.getDate()}</b></button>; })}</div>
    <div className="g-sched">{sessions.map((s, i) => { const booked = ctx.store.reserved.includes(s.n); return <div key={s.n} className={'g-sess c' + (i % 3)}><span className="g-sess-t">{s.time}</span><div><b>{s.n}</b><small>{school ? s.d : facilityBooking ? `${s.m} · ${s.d}` : s.m + ' · ' + (s.spots ? s.spots + ' spots left' : 'Waitlist')}</small></div>
      {!school && <button className={booked ? 'done' : ''} onClick={() => { if (facilityBooking) { ctx.go('booking', { item: s }); } else if (!booked) { ctx.store.addReserved(s.n); ctx.flash(s.spots ? 'Spot reserved: ' + s.n : 'Added to waitlist'); } }}>{booked ? '✓' : facilityBooking ? 'Book' : s.spots ? 'Reserve' : 'Waitlist'}</button>}</div>; })}</div>
  </>;
}

// ---------- PLANS ----------
function Plans({ ctx, fk }) {
  const base = ctx.t.items.find(x => /month|term/.test(x.m))?.p || 29;
  const tiers = [['Basic', Math.round(base * 0.6), ['Core access', 'Mobile app', 'Email support']], ['Pro', base, ['Everything in Basic', 'Priority booking', '10% member discount']], ['Premium', Math.round(base * 1.8), ['Everything in Pro', 'Guest passes', 'Dedicated support']]];
  const [pick, setPick] = useState('Pro');
  return <>
    <Title sub="Cancel anytime">{ctx.L(fk)}</Title>
    {tiers.map(([n, p, perks]) => <button key={n} className={'g-plan' + (pick === n ? ' on' : '')} onClick={() => setPick(n)}>{n === 'Pro' && <em>Most popular</em>}<div className="g-row-sb"><b>{n}</b><span><b>${p}</b>/mo</span></div><ul>{perks.map(x => <li key={x}><Icon name="check" size={13}/>{x}</li>)}</ul></button>)}
    <Cta onClick={() => ctx.done({ title: 'Welcome to ' + pick + '!', text: 'Your membership is active. Enjoy!', rows: [['Plan', pick], ['Price', '$' + tiers.find(t => t[0] === pick)[1] + '/month']] })}>Choose {pick}</Cta>
  </>;
}

// ---------- WORKOUTS ----------
function Workouts({ ctx, fk }) {
  const sports = ctx.cfg.i === 'sports';
  const list = ctx.t.workouts || (sports
    ? [['Match Readiness', '5 drills · 60 min', 'Warm-up,Passing,Movement,Finishing,Team shape'], ['Speed & Agility', '6 drills · 45 min', 'Cone run,Ladder work,Sprints,Reaction,Jump,Recovery'], ['Skills Training', '4 drills · 50 min', 'Ball control,Passing,Turning,Shooting']]
    : [['Upper Body', '6 exercises · 45 min', 'Bench press,Rows,Shoulder press,Pull-ups,Curls,Dips'], ['Leg Day', '5 exercises · 50 min', 'Squats,Deadlifts,Lunges,Leg press,Calf raises'], ['Core Burn', '4 exercises · 20 min', 'Plank,Crunches,Leg raises,Russian twists']]);
  const [active, setActive] = useState(null), [done, setDone] = useState([]), [secs, setSecs] = useState(0);
  useEffect(() => { if (!active) return; const t = setInterval(() => setSecs(s => s + 1), 1000); return () => clearInterval(t); }, [active]);
  if (active) { const ex = active[2].split(','); return <>
    <Title sub={active[1]}>{active[0]}</Title>
    <div className="g-card g-timer"><Ring value={done.length / ex.length * 100} size={130} stroke={12} color="var(--ac)"><b>{String(Math.floor(secs / 60)).padStart(2, '0')}:{String(secs % 60).padStart(2, '0')}</b><small>{done.length}/{ex.length} done</small></Ring></div>
    <div className="g-list">{ex.map((e, i) => { const on = done.includes(e); return <button key={e} className={'g-row g-card g-check' + (on ? ' on' : '')} onClick={() => setDone(on ? done.filter(x => x !== e) : [...done, e])}><i>{on && <Icon name="check" size={12} stroke={3}/>}</i><div><b>{e}</b><small>{ctx.cfg.i === 'sports' || (ctx.t.practiceMode && ctx.t.practiceMode !== 'strength') ? 'Follow the guided step at your own pace' : <>{3 + (i % 2)} sets × {[12, 10, 8][i % 3]} reps</>}</small></div></button>; })}</div>
    <Cta onClick={() => { setActive(null); ctx.done({ title: sessionLabel[0].toUpperCase() + sessionLabel.slice(1) + ' complete!', text: 'Great session. Your streak keeps growing.', rows: [['Session', active[0]], ['Time', Math.max(1, Math.round(secs / 60)) + ' min'], ['Steps', done.length + '/' + ex.length]] }); }}>Finish {sessionLabel}</Cta>
  </>; }
  return <>
    <Title sub="Pick up where you left off">{ctx.L(fk)}</Title>
    {list.map((w, i) => <div key={w[0]} className="g-workout"><Img src={itemPic(ctx.cfg, i)}/><div><small>{i === 0 ? 'TODAY’S FOCUS' : 'PLAN'}</small><b>{w[0]}</b><span><Icon name="zap" size={12}/> {w[1]}</span><button onClick={() => { setDone([]); setSecs(0); setActive(w); }}>Start <Icon name="arrowRight" size={13}/></button></div></div>)}
  </>;
}

// ---------- PROGRESS ----------
function Progress({ ctx, fk }) {
  if (ctx.arch === 'education') {
    const grades = [['Mathematics', 'A', 92], ['Science', 'A-', 88], ['English', 'B+', 81], ['History', 'A', 90]];
    return <>
      <Title sub="Spring term">{ctx.L(fk)}</Title>
      <div className="g-row-2"><div className="g-card g-stat p"><small>Attendance</small><b>97%</b></div><div className="g-card g-stat y"><small>Average</small><b>A-</b></div></div>
      <div className="g-card"><p className="g-label">Score trend</p><Line points={[62, 70, 68, 78, 84, 88]} color="var(--ac)"/></div>
      <div className="g-list">{grades.map(([s, g, v]) => <div key={s} className="g-row g-card"><div><b>{s}</b><i className="g-prog"><em style={{ width: v + '%' }}/></i></div><b className="g-grade">{g}</b></div>)}</div>
    </>;
  }
  if (ctx.cfg.i === 'sports') return <>
    <Title sub="This season">{ctx.L(fk)}</Title>
    <div className="g-card g-gauge"><Ring value={94} size={170} stroke={16} color="var(--ac)"><b className="g-big">94%</b><small>Attendance</small></Ring></div>
    <div className="g-card"><div className="g-row-sb"><p className="g-label">{ctx.t.sportLabel ? `${ctx.t.sportLabel} training` : 'Training performance'}</p><small>Last 6 sessions</small></div><Line points={[48, 58, 55, 72, 78, 88]} color="var(--ac)"/></div>
    <div className="g-row-2"><div className="g-card g-stat"><small>Training streak</small><b>12 weeks</b></div><div className="g-card g-stat"><small>Sessions</small><b>28</b></div></div>
    <div className="g-card"><div className="g-row-sb"><p className="g-label">{ctx.t.sportLabel ? 'Training readiness' : 'Match readiness'}</p><b>8.6</b></div><Bars values={[62, 74, 68, 82, 91, 86]} labels={['P', 'S', 'A', 'T', 'F', 'R']} color="var(--ac)" height={84}/></div>
  </>;
  return <>
    <Title sub="This month">{ctx.L(fk)}</Title>
    <div className="g-card g-gauge"><Ring value={75} size={170} stroke={16} color="var(--ac)"><b className="g-big">75%</b><small>{ctx.t.practiceMode === 'nutrition' ? 'Habit consistency' : ctx.t.practiceMode === 'mindbody' ? 'Practice consistency' : 'Session consistency'}</small></Ring></div>
    <div className="g-card"><div className="g-row-sb"><p className="g-label">{ctx.t.practiceMode === 'mindbody' ? 'Practice consistency' : ctx.t.practiceMode === 'nutrition' ? 'Habit consistency' : 'Training consistency'}</p><small>Recent sessions</small></div><Line points={[30, 30, 45, 45, 60, 90, 90, 100]} color="var(--ac)"/></div>
    <div className="g-row-2"><div className="g-card g-stat"><small>Workout streak</small><b>24 days 🔥</b></div><div className="g-card g-stat"><small>Sessions</small><b>18</b></div></div>
  </>;
}

// ---------- COURSES ----------
function Courses({ ctx, fk }) {
  const { cfg, t } = ctx;
  const [open, setOpen] = useState(null), [doneL, setDoneL] = useState([0, 1]);
  const courses = t.items.filter(x => !/month|year|term/.test(x.m) || ctx.cfg.i === 'college').slice(0, 3);
  if (open) { const lessons = ['Introduction', 'Core concepts', 'Hands-on project', 'Going further', 'Final assessment']; return <>
    <div className="g-cover"><Img src={itemPic(cfg, open.i)}/></div>
    <Title sub={open.x.m + ' · ' + open.x.d}>{open.x.n}</Title>
    <i className="g-prog big"><em style={{ width: doneL.length / lessons.length * 100 + '%' }}/></i>
    <div className="g-list">{lessons.map((l, i) => { const on = doneL.includes(i); return <button key={l} className={'g-row g-card g-check' + (on ? ' on' : '')} onClick={() => setDoneL(on ? doneL.filter(x => x !== i) : [...doneL, i])}><i>{on && <Icon name="check" size={12} stroke={3}/>}</i><div><b>{i + 1}. {l}</b><small>{8 + i * 4} min</small></div><Icon name="play" size={14}/></button>; })}</div>
    <Cta onClick={() => setOpen(null)}>Back to courses</Cta>
  </>; }
  return <>
    <Title sub="Continue where you left off">{ctx.L(fk)}</Title>
    <div className="g-row-2"><div className="g-card g-stat p"><small>Lessons</small><b>78</b></div><div className="g-card g-stat y"><small>Hours</small><b>43</b></div></div>
    {courses.map((x, j) => { const i = t.items.indexOf(x); const pct = [56, 32, 12][j]; return <button key={x.n} className={'g-course c' + j} onClick={() => setOpen({ x, i })}><Img src={itemPic(cfg, i)}/><div><small>{x.m}</small><b>{x.n}</b><i className="g-prog"><em style={{ width: pct + '%' }}/></i><span>{pct}% complete</span></div></button>; })}
  </>;
}

// ---------- ARTICLES ----------
function Articles({ ctx, fk }) {
  const list = ARTICLES(ctx.cfg);
  return <>
    <Title sub={new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' })}>{ctx.L(fk)}</Title>
    <button className="g-story" onClick={() => ctx.openSheet({ type: 'article', a: list[0] })}><Img src={list[0].img}/><div><em>{list[0].tag}</em><b>{list[0].title}</b><small>{list[0].mins}</small></div></button>
    <div className="g-list">{list.slice(1).concat(list.slice(0, 1)).map((a, i) => <button key={i} className="g-row g-card g-art" onClick={() => ctx.openSheet({ type: 'article', a })}><div><em>{a.tag}</em><b>{a.title}</b><small>{a.mins}</small></div><span className="g-thumb lg"><Img src={a.img}/></span></button>)}</div>
  </>;
}

// ---------- PAYMENTS (fees, rent, premiums, send money) ----------
function Payments({ ctx, fk }) {
  const send = fk === 'payments' && ctx.arch === 'finance' && ctx.cfg.i === 'finance';
  const [amt, setAmt] = useState(send ? '50' : ''), [to, setTo] = useState('Adobe'), [method, setMethod] = useState('Card');
  if (send) return <>
    <Title sub="Instant and free between accounts">{ctx.L(fk)}</Title>
    <p className="g-label">Send to</p>
    <div className="g-hscroll">{[['Adobe', 'av1'], ['Sarah', 'av5'], ['Marcus', 'av2'], ['Mom', 'av3'], ['Leo', 'av4']].map(([n, av]) => <button key={n} className={'g-who' + (to === n ? ' on' : '')} onClick={() => setTo(n)}><span className="g-av"><Img src={'/media/' + av + '.jpg'}/></span><small>{n}</small></button>)}</div>
    <div className="g-amount"><span>$</span><input value={amt} onChange={e => setAmt(e.target.value.replace(/[^0-9.]/g, ''))} inputMode="decimal"/></div>
    <Chips list={['20', '50', '100', '250']} value={amt} onChange={setAmt}/>
    <Cta disabled={!Number(amt)} onClick={() => ctx.done({ title: 'Money sent', text: 'It’s already in their account.', rows: [['To', to], ['Amount', money(Number(amt))]] })}>Send {money(Number(amt) || 0)}</Cta>
  </>;
  const rows = fk === 'fees' ? [['Spring term tuition', 1450], ['School trip', 85], ['Lunch top-up', 40]]
    : fk === 'rent' ? [['Unit A-1 · Jane Doe', 1450, 'Paid'], ['Unit A-2 · Vacant', 0, '—'], ['Unit B-4 · Omar H.', 1380, 'Due'], ['Unit C-1 · Lucy P.', 1600, 'Overdue']]
    : [['Monthly premium', ctx.t.items[0].p], ['Policy fee', 0]];
  if (fk === 'rent') return <>
    <Title sub="This month">{ctx.L(fk)}</Title>
    <div className="g-row-2"><div className="g-card g-stat"><small>Collected</small><b>$1.1k</b></div><div className="g-card g-stat"><small>Due</small><b>$0.6k</b></div></div>
    <div className="g-list">{rows.map(([u, a, s]) => <div key={u} className="g-row g-card"><span className="g-ic"><Icon name="building" size={16}/></span><div><b>{u}</b><small>{a ? money(a) : 'No rent'}</small></div><em className={'g-pill ' + (s === 'Paid' ? 'green' : s === 'Overdue' ? 'red' : 'amber')}>{s}</em></div>)}</div>
    <Cta onClick={() => ctx.flash('Reminders sent to 2 tenants')}>Send rent reminders</Cta>
  </>;
  const total = rows.reduce((a, r) => a + r[1], 0);
  return <>
    <Title sub="Secure online payment">{ctx.L(fk)}</Title>
    <div className="g-card g-bill">{rows.map(([n, a]) => <div key={n} className="g-row-sb"><span>{n}</span><b>{money(a)}</b></div>)}<div className="g-row-sb tot"><span>Total due</span><b>{money(total)}</b></div></div>
    <p className="g-label">Pay with</p><Chips list={['Card', 'Apple Pay', 'Bank transfer']} value={method} onChange={setMethod}/>
    <Cta onClick={() => ctx.done({ title: 'Payment received', text: 'A receipt has been sent to your email.', rows: [['Amount', money(total)], ['Method', method]] })}>Pay {money(total)}</Cta>
  </>;
}

// ---------- LISTINGS (homes, rooms, cars, trips, units) ----------
function Listings({ ctx, fk }) {
  const { cfg, t } = ctx;
  const filters = { listings: ['All', 'Buy', 'Rent', 'New'], rooms: ['All', 'Suites', 'Villas', 'Family'], rentals: ['All', 'Compact', 'SUV', 'Electric'], trips: ['All', 'Beach', 'City', 'Mountains'] }[fk] || ['All'];
  const [f, setF] = useState('All'), [q, setQ] = useState('');
  const big = ctx.arch === 'property';
  const list = t.items.map((x, i) => [x, i]).filter(([x], j) => (f === 'All' || j % 2 === filters.indexOf(f) % 2) && (x.n + x.d).toLowerCase().includes(q.toLowerCase()));
  return <>
    <Title sub={t.tagline}>{ctx.L(fk)}</Title>
    <Search value={q} onChange={setQ} placeholder={big ? 'Search area or street' : 'Where to?'}/>
    <Chips list={filters} value={f} onChange={setF}/>
    {list.map(([x, i]) => <div key={x.n} className="g-listing" onClick={() => ctx.openSheet({ type: 'item', item: x, i })}><span className="g-listing-img"><Img src={itemPic(cfg, i)}/><button className="g-heart" onClick={e => { e.stopPropagation(); ctx.store.toggleSave(x.n); }} style={ctx.store.saved.includes(x.n) ? { color: '#ef4444' } : undefined}><Icon name="heart" size={14}/></button>{i === 0 && <em>Featured</em>}</span>
      <div><div className="g-row-sb"><b>{x.n}</b><b className="g-price">{money(x.p, big)}{!big && <small> {x.m.startsWith('per') ? '/' + x.m.replace('per ', '') : ''}</small>}</b></div><small><Icon name="pin" size={11}/> {x.d}</small><span className="g-meta">{x.m}</span></div></div>)}
    {!list.length && <Empty icon="search" text="Nothing matches yet"/>}
  </>;
}

// ---------- DASHBOARD ----------
function Dashboard({ ctx, fk }) {
  if (ctx.arch === 'property') {
    return <>
      <Title sub="Property summary">{ctx.L(fk)}</Title>
      <div className="g-statgrid">{[['building', 'Properties', '02'], ['home', 'Occupied', '140', '/150'], ['wallet', 'Rent collected', '120', '/140'], ['wrench', 'Maint. requests', '05']].map(([ic, l, v, s]) => <div key={l} className="g-card g-stat2"><span><Icon name={ic} size={15}/></span><small>{l}</small><b>{v}<em>{s}</em></b></div>)}</div>
      <div className="g-card"><div className="g-row-sb"><p className="g-label">Occupancy rates</p><small>Monthly ⌄</small></div><Bars values={[70, 85, 60, 92, 74, 88]} labels={['Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul']} color="var(--ac)"/></div>
      <p className="g-label">Recent activity</p>
      <div className="g-list">{[['Rent paid by Jane Doe for Unit 101', '2h ago'], ['New maintenance request: Unit B-4 leak', '5h ago'], ['Lease renewed: Unit C-1', 'Yesterday']].map(([a, b]) => <div key={a} className="g-row g-card"><span className="g-ic"><Icon name="bell" size={14}/></span><div><b>{a}</b><small>{b}</small></div><Icon name="chevronRight" size={14}/></div>)}</div>
    </>;
  }
  return <>
    <Title sub="All accounts">{ctx.L(fk)}</Title>
    <div className="g-balance"><small>Total balance</small><b>$12,680<span>.42</span></b><em>▲ 2.4% this month</em><div className="g-row-sb"><span>•••• 4821</span><span>VISA</span></div></div>
    <div className="g-quick4">{[['plus', 'Deposit'], ['send', 'Transfer'], ['download', 'Withdraw'], ['layers', 'More']].map(([ic, l]) => <button key={l} onClick={() => l === 'Transfer' && ctx.cfg.f.includes('payments') ? ctx.go('payments') : ctx.flash(l + ' coming right up')}><span><Icon name={ic} size={16}/></span>{l}</button>)}</div>
    <div className="g-row-2"><div className="g-card g-stat"><small>Income</small><b className="pos">$4,300</b></div><div className="g-card g-stat"><small>Expenses</small><b className="neg">$1,842</b></div></div>
    <Txns/>
  </>;
}
function Txns() {
  return <><p className="g-label">Recent transactions</p><div className="g-list">{[['Adobe Creative Cloud', 'Subscription', -59.99], ['Stripe payout', 'Income', 187.5], ['Office supplies', 'Shopping', -24], ['Figma', 'Subscription', -12]].map(([n, c, a]) => <div key={n} className="g-row g-card"><span className="g-ic">{n[0]}</span><div><b>{n}</b><small>{c}</small></div><b className={a < 0 ? 'neg' : 'pos'}>{a < 0 ? '-' : '+'}${Math.abs(a).toFixed(2)}</b></div>)}</div></>;
}

// ---------- TENANTS ----------
function Tenants({ ctx, fk }) {
  const list = [['John Abraham', 'Unit A-1', 'Paid', 'av4'], ['Lucy Park', 'Unit C-1', 'Overdue', 'av1'], ['Omar Haddad', 'Unit B-4', 'Due', 'av2'], ['Grace Kim', 'Unit D-2', 'Paid', 'av5']];
  return <>
    <Title sub="4 active leases">{ctx.L(fk)}</Title>
    <div className="g-list">{list.map(([n, u, s, av]) => <button key={n} className="g-row g-card" onClick={() => ctx.openSheet({ type: 'tenant', t: { n, u, s, av } })}><span className="g-av"><Img src={'/media/' + av + '.jpg'}/></span><div><b>{n}</b><small>{u} · Lease to Dec 2026</small></div><em className={'g-pill ' + (s === 'Paid' ? 'green' : s === 'Overdue' ? 'red' : 'amber')}>{s}</em></button>)}</div>
  </>;
}

// ---------- REQUEST (maintenance / claims) ----------
function Request({ ctx, fk }) {
  const claim = fk === 'claims';
  const [list, setList] = useState(claim ? [['Windscreen repair', 'In review', 'amber'], ['Water damage', 'Approved', 'green']] : [['Leaking tap · Unit B-4', 'In progress', 'amber'], ['Broken heater · Unit A-2', 'Assigned', 'amber'], ['Door lock · Unit C-1', 'Done', 'green']]);
  const [photo, setPhoto] = useState('');
  return <>
    <Title sub={claim ? 'Most claims settled in 5 days' : 'Report it, we’ll fix it'}>{ctx.L(fk)}</Title>
    <form className="g-form g-card" onSubmit={e => { e.preventDefault(); const d = new FormData(e.currentTarget); setList([[d.get('what') + (claim ? '' : ' · ' + d.get('where')), 'Submitted', 'blue'], ...list]); e.currentTarget.reset(); setPhoto(''); ctx.flash(claim ? 'Claim submitted' : 'Request submitted'); }}>
      <label>{claim ? 'Policy' : 'Category'}<select name="cat">{(claim ? ctx.t.items.map(i => i.n) : ['Plumbing', 'Electrical', 'Heating', 'Appliances', 'Other']).map(o => <option key={o}>{o}</option>)}</select></label>
      <label>{claim ? 'What happened?' : 'What’s the issue?'}<input name="what" required placeholder={claim ? 'e.g. Water damage' : 'e.g. Leaking tap'}/></label>
      {!claim && <label>Unit<input name="where" required placeholder="e.g. B-4"/></label>}
      <label className="g-upload">{photo ? <img src={photo} alt="Upload"/> : <><Icon name="camera" size={18}/> Add photos</>}<input type="file" accept="image/*" onChange={e => { const f = e.target.files?.[0]; if (f) setPhoto(URL.createObjectURL(f)); }}/></label>
      <Cta type="submit">{claim ? 'Submit claim' : 'Submit request'}</Cta>
    </form>
    <p className="g-label">{claim ? 'Your claims' : 'Open requests'}</p>
    <div className="g-list">{list.map(([a, s, c], i) => <div key={i} className="g-row g-card"><span className="g-ic"><Icon name={claim ? 'shield' : 'wrench'} size={15}/></span><div><b>{a}</b><small>{i === 0 ? 'Just now' : i + 1 + ' days ago'}</small></div><em className={'g-pill ' + c}>{s}</em></div>)}</div>
  </>;
}

// ---------- INSIGHTS ----------
function Insights({ ctx, fk }) {
  const parts = [['Shopping', 642, 'var(--ac)'], ['Food', 420, '#f59e0b'], ['Travel', 380, '#10b981'], ['Bills', 400, '#a855f7']];
  const [m, setM] = useState('Month');
  return <>
    <Title sub="Where your money went">{ctx.L(fk)}</Title>
    <Chips list={['Week', 'Month', 'Year']} value={m} onChange={setM}/>
    <div className="g-card g-donutwrap"><Donut parts={parts}/><div className="g-donut-c"><small>Total spent</small><b>$1,842</b></div></div>
    <div className="g-list">{parts.map(([n, v, c]) => <div key={n} className="g-row g-card"><span className="g-dot" style={{ background: c }}/><div><b>{n}</b><i className="g-prog"><em style={{ width: v / 642 * 100 + '%', background: c }}/></i></div><b>${v}</b></div>)}</div>
  </>;
}

// ---------- RIDES ----------
function Rides({ ctx, fk }) {
  const { t } = ctx;
  const [from, setFrom] = useState('Current location'), [to, setTo] = useState(''), [type, setType] = useState(t.items[0].n), [ride, setRide] = useState(null);
  useEffect(() => { if (!ride || ride.eta <= 0) return; const id = setTimeout(() => setRide(r => ({ ...r, eta: r.eta - 1 })), 2000); return () => clearTimeout(id); }, [ride]);
  return <>
    <div className="g-map ride"><i/><i/><i/><svg viewBox="0 0 300 200" className="g-route"><path d="M50 170 C 120 150, 140 70, 250 40" fill="none" stroke="var(--ac)" strokeWidth="5"/></svg><span className="g-pin a" style={{ left: 40, top: 160 }}><Icon name="user" size={13}/></span><span className="g-pin b" style={{ left: 240, top: 30 }}><Icon name="pin" size={13}/></span>{ride && <span className="g-car" style={{ left: 60 + (5 - ride.eta) * 30, top: 140 - (5 - ride.eta) * 14 }}><Icon name="car" size={14}/></span>}</div>
    {!ride ? <>
      <div className="g-card g-fromto"><label><i className="a"/><input value={from} onChange={e => setFrom(e.target.value)}/></label><label><i className="b"/><input value={to} onChange={e => setTo(e.target.value)} placeholder="Where to?"/></label></div>
      <div className="g-list">{t.items.map(x => <button key={x.n} className={'g-row g-card g-ride' + (type === x.n ? ' on' : '')} onClick={() => setType(x.n)}><span className="g-ic"><Icon name="car" size={16}/></span><div><b>{x.n}</b><small>{x.m} · {x.d}</small></div><b>{money(x.p)}</b></button>)}</div>
      <Cta disabled={!to.trim()} onClick={() => setRide({ eta: 5 })}>Confirm {type}</Cta>
    </> : <div className="g-card g-driver"><div className="g-row"><span className="g-av"><Img src="/media/av4.jpg"/></span><div><b>Daniel · ★ 4.9</b><small>Toyota Prius · AB12 CDE</small></div><b className="g-eta-b">{ride.eta ? ride.eta + ' min' : 'Here!'}</b></div><div className="g-row-2"><Cta ghost onClick={() => ctx.flash('Calling Daniel…')}>Call</Cta><Cta ghost onClick={() => { setRide(null); ctx.flash('Ride cancelled'); }}>Cancel</Cta></div></div>}
  </>;
}

// ---------- EVENTS ----------
function Events({ ctx, fk }) {
  const { cfg, t } = ctx;
  const evs = t.items.filter(x => x.p > 0 || /Sat|Fri|Sun|Thu|Wed|Mon|Tue/.test(x.m)).concat(t.items).slice(0, 3);
  return <>
    <Title sub="Book in seconds, tickets on your phone">{ctx.L(fk)}</Title>
    {evs.map((x, j) => { const i = t.items.indexOf(x); const d = nextDays(1, 3 + j * 4)[0]; return <div key={x.n + j} className="g-event" onClick={() => ctx.openSheet({ type: 'tickets', item: x, i, date: d })}><Img src={itemPic(cfg, i)}/><em className="g-date"><b>{d.getDate()}</b>{d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()}</em><div><b>{x.n}</b><small>{x.d}</small><span className="g-row-sb"><span className="g-going">+{(j + 2) * 640} going</span><em className="g-pill solid">{x.p ? 'From ' + money(x.p) : 'Free'}</em></span></div></div>; })}
  </>;
}

// ---------- DONATE ----------
function Donate({ ctx, fk }) {
  const [amt, setAmt] = useState('25'), [monthly, setMonthly] = useState(true);
  return <>
    <Title sub={ctx.t.tagline}>{ctx.L(fk)}</Title>
    <div className="g-card g-raise"><Img src={heroImg(ctx.cfg)}/><b>Clean water for 2,000 families</b><i className="g-prog big"><em style={{ width: '68%' }}/></i><div className="g-row-sb"><small><b>$34,120</b> raised</small><small>of $50,000</small></div></div>
    <p className="g-label">Choose an amount</p>
    <div className="g-amounts">{['10', '25', '50', '100'].map(a => <button key={a} className={amt === a ? 'on' : ''} onClick={() => setAmt(a)}>${a}</button>)}</div>
    <div className="g-amount sm"><span>$</span><input value={amt} onChange={e => setAmt(e.target.value.replace(/[^0-9]/g, ''))} inputMode="numeric"/></div>
    <label className="g-toggle"><span>Make it monthly 💛</span><input type="checkbox" checked={monthly} onChange={e => setMonthly(e.target.checked)}/><i/></label>
    <Cta disabled={!Number(amt)} onClick={() => ctx.done({ title: 'Thank you! 💛', text: `Your ${monthly ? 'monthly ' : ''}gift of $${amt} changes lives.`, rows: [['Amount', '$' + amt + (monthly ? '/month' : '')], ['Receipt', 'Sent by email']] })}>Donate ${amt}{monthly ? '/month' : ''}</Cta>
  </>;
}

// ---------- CONTACT ----------
function Contact({ ctx, fk }) {
  return <>
    <Title sub="We’d love to hear from you">{ctx.L(fk)}</Title>
    <div className="g-map"><i/><i/><i/><span className="g-pin mid"><Icon name="pin" size={16}/></span></div>
    <div className="g-actions">{[['phone', 'Call', () => ctx.flash('Calling ' + ctx.cfg.n + '…')], ['chat', 'Message', () => ctx.openSheet({ type: 'chat' })], ['pin', 'Directions', () => ctx.flash('Opening maps…')]].map(([ic, l, f]) => <button key={l} onClick={f}><span><Icon name={ic} size={18}/></span>{l}</button>)}</div>
    <div className="g-card g-hours"><div className="g-row-sb"><b>Opening hours</b><em className="g-pill green">● Open now</em></div>{[['Mon – Fri', '8:00 – 18:00'], ['Saturday', '9:00 – 16:00'], ['Sunday', 'Closed']].map(([d, h]) => <div key={d} className="g-row-sb"><span>{d}</span><span>{h}</span></div>)}</div>
  </>;
}

export const SCREENS = { order: Order, tracking: Tracking, reserve: Reserve, offers: Offers, loyalty: Loyalty, reviews: Reviews, quote: Quote, booking: Booking, services: Services, team: Team, consult: Consult, records: Records, refill: Refill, emergency: Emergency, gallery: Gallery, schedule: Schedule, plans: Plans, workouts: Workouts, progress: Progress, courses: Courses, articles: Articles, payments: Payments, listings: Listings, dashboard: Dashboard, tenants: Tenants, request: Request, insights: Insights, rides: Rides, events: Events, donate: Donate, contact: Contact };
export { Txns, Days };
