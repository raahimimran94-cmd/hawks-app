'use client';
// One home screen per design family. Each reads the same ctx but has its own layout language.
import { useEffect, useState } from 'react';
import { FEATURES } from '../../lib/templates';
import { Bars, Icon, Img, Line, REVIEWS, Ring, Stars, dayName, greet, heroImg, itemPic, money, nextDays, priceLabel, teamFor } from './kit';
import { Txns } from './screens';

const has = (ctx, kind) => ctx.cfg.f.find(k => FEATURES[k].kind === kind);
const first = (ctx, ...kinds) => kinds.map(k => has(ctx, k)).find(Boolean);
const Sec = ({ title, onMore, more = 'See all' }) => <div className="g-sec"><b>{title}</b>{onMore && <button onClick={onMore}>{more}</button>}</div>;
const QuickRow = ({ ctx, cls = '' }) => <div className={'g-quick ' + cls}>{ctx.cfg.f.slice(0, 4).map(k => <button key={k} onClick={() => ctx.go(k)}><span><Icon name={FEATURES[k].icon} size={18}/></span>{ctx.t.navLabels?.[k] || FEATURES[k].tab}</button>)}</div>;
const primaryGo = ctx => ctx.go(ctx.cfg.f[0]);

// ---------- FOOD ----------
function FoodHome({ ctx }) {
  const { cfg, t, cart } = ctx;
  const cats = [...new Set(t.items.map(x => x.m))];
  const emoji = { Burgers: '🍔', Pizza: '🍕', Bowls: '🥗', Desserts: '🍰', Coffee: '☕', 'Cold drinks': '🧋', Bakery: '🥐', Beans: '🫘', Bread: '🍞', Sweet: '🧁', Cakes: '🎂', Pastry: '🥐', 'Fruit & veg': '🥑', Dairy: '🥛', Boxes: '📦' };
  const order = first(ctx, 'order');
  const offer = has(ctx, 'offers');
  const personalizedMenu = cfg.i === 'restaurant' && cfg.detail?.length;
  const cuisine = personalizedMenu ? cfg.detail[0] : '';
  const promo = { grocery: ['Fresh deals', 'every day'], coffee: ['Skip the', 'queue today'], bakery: ['Fresh bakes', 'every morning'] }[cfg.i] || ['Fast food', 'delivered fast'];
  const head = personalizedMenu ? [`${cuisine} favourites`, 'Freshly prepared, ready to order'] : { coffee: ['Good morning ☕', 'Your usual, ready when you arrive'], bakery: ['Fresh from the oven', 'Pre-order today’s bakes'], grocery: ['Fresh groceries', 'Delivered in under 60 minutes'] }[cfg.i] || ['Let’s find your', 'new favorite meal!'];
  return <>
    <div className="g-food-head"><span className="g-av"><Img src="/media/av5.jpg"/></span><div><small>{cfg.first ? 'Welcome, ' + cfg.first : t.label}</small><b>{cfg.n}</b></div><button className="g-round ac" onClick={() => ctx.go('cart')}><Icon name="bag" size={15}/>{cart.count > 0 && <em>{cart.count}</em>}</button></div>
    <h2 className="g-display">{head[0]}<br/><span>{head[1]}</span></h2>
    <div className="g-pills">{cats.map(c => <button key={c} onClick={() => order && ctx.go(order, { category: c })} disabled={!order}><i>{emoji[c] || '✨'}</i>{c}</button>)}</div>
    <button className="g-promo" onClick={() => offer || order ? ctx.go(offer || order) : ctx.openSheet({ type: 'item', item: t.items[0], i: 0 })}><div><b>{personalizedMenu ? `${cuisine} favourites` : promo[0]}</b>{!personalizedMenu && <b>{promo[1]}</b>}{offer && <em><b>15%</b>OFF on your first order</em>}</div><Img src={itemPic(cfg, 0)}/></button>
    <Sec title={cfg.i === 'grocery' ? 'Popular picks' : 'Popular near you'} onMore={order && (() => ctx.go(order))}/>
    <div className="g-hscroll">{t.items.map((x, i) => <button key={x.n} className="g-dish" onClick={() => ctx.openSheet({ type: 'item', item: x, i })}><Img src={itemPic(cfg, i)}/><em className="g-time"><Icon name="clock" size={11}/> 20–30 min</em><div><b>{x.n}</b><small>{x.d}</small><span className="g-row-sb"><b>{priceLabel(x)}</b><i className="g-add" onClick={e => { e.stopPropagation(); cart.add(x); }}><Icon name="plus" size={14}/></i></span></div></button>)}</div>
    {has(ctx, 'reserve') && <button className="g-band" onClick={() => ctx.go(has(ctx, 'reserve'))}><Icon name="calendar" size={18}/><div><b>Book a table tonight</b><small>Tables available from 18:30</small></div><Icon name="chevronRight" size={16}/></button>}
    {has(ctx, 'loyalty') && <LoyaltyStrip ctx={ctx}/>}
  </>;
}
const LoyaltyStrip = ({ ctx }) => <button className="g-loystrip" onClick={() => ctx.go(has(ctx, 'loyalty'))}><div><small>REWARDS</small><b>{ctx.store.stamps} of 10 stamps</b><i className="g-prog light"><em style={{ width: ctx.store.stamps * 10 + '%' }}/></i></div><Icon name="gift" size={24}/></button>;

// ---------- RETAIL ----------
function RetailHome({ ctx }) {
  const { cfg, t } = ctx;
  const [cat, setCat] = useState('All');
  const cats = ['All', ...new Set(t.items.map(x => x.m))];
  const head = { fashion: ['Discover', 'Your best clothes'], jewelry: ['Timeless', 'Fine jewellery'], furniture: ['Make it', 'feel like home'], electronics: ['The latest', 'tech, tomorrow'] }[cfg.i] || ['Discover', 'Everyday essentials'];
  const shop = first(ctx, 'order');
  return <>
    <div className="g-row-sb g-retail-top"><span className="g-av"><Img src="/media/av1.jpg"/></span><button className="g-round" onClick={() => ctx.openSheet({ type: 'notes' })}><Icon name="bell" size={15}/></button></div>
    <h2 className="g-display">{head[0]}<br/><span>{head[1]}</span></h2>
    <button className="g-search static" onClick={() => shop && ctx.go(shop)}><Icon name="search" size={15}/><span>Search {t.label.toLowerCase()}</span><i><Icon name="sliders" size={14}/></i></button>
    <div className="g-row-sb"><b className="g-h4">Category</b><button className="g-link" onClick={() => shop && ctx.go(shop)}>See all</button></div>
    <div className="g-pills dark">{cats.map(c => <button key={c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>{c}</button>)}</div>
    <div className="g-grid2 retail">{t.items.filter(x => cat === 'All' || x.m === cat).map(x => { const i = t.items.indexOf(x); return <button key={x.n} className="g-prod" onClick={() => ctx.openSheet({ type: 'item', item: x, i })}><span className="g-prod-img"><Img src={itemPic(cfg, i)}/><i className="g-heart" onClick={e => { e.stopPropagation(); ctx.store.toggleSave(x.n); }} style={ctx.store.saved.includes(x.n) ? { color: '#ef4444' } : undefined}><Icon name="heart" size={13}/></i></span><b>{x.n}</b><span className="g-prod-row"><b>{priceLabel(x)}</b><small>{x.m}</small></span></button>; })}</div>
    <button className="g-banner" onClick={() => ctx.go(has(ctx, 'offers') || shop)}><Img src={heroImg(cfg)}/><div><small>NEW SEASON</small><b>{t.tagline}</b><em>Shop now →</em></div></button>
  </>;
}

// ---------- HEALTH ----------
function HealthHome({ ctx }) {
  const { cfg, t } = ctx;
  const docs = teamFor(cfg, 'doctors');
  const doc = docs[0];
  const [day, setDay] = useState(nextDays(1, 2)[0].toDateString());
  const book = first(ctx, 'booking');
  const specs = cfg.i === 'pharmacy' ? [['plus', 'Refills'], ['droplet', 'Vitamins'], ['shield', 'First aid'], ['heart', 'Wellness']] : [['heart', 'Cardiology'], ['stethoscope', 'General'], ['activity', 'Therapy'], ['droplet', 'Labs']];
  return <>
    <div className="g-row g-health-top"><span className="g-av"><Img src="/media/av2.jpg"/></span><div><small>Welcome back 👋</small><b>{cfg.first || 'Guest'}</b></div><button className="g-round" onClick={() => ctx.openSheet({ type: 'notes' })}><Icon name="bell" size={15}/><em className="dot"/></button></div>
    <label className="g-search static"><Icon name="search" size={15}/><span>Search doctors, services…</span></label>
    <div className="g-specs">{specs.map(([ic, l]) => <button key={l} onClick={() => ctx.go(first(ctx, 'team', 'services', 'refill') || cfg.f[0])}><span><Icon name={ic} size={18}/></span><small>{l}</small></button>)}</div>
    {cfg.i === 'pharmacy' ? <button className="g-docard" onClick={() => ctx.go(has(ctx, 'refill'))}><div><em>⏱ Ready in 2 hours</em><small>Prescriptions</small><b>Request a refill in seconds</b><span>Collect in store or get it delivered</span></div><Img src={itemPic(cfg, 0)}/></button>
      : <button className="g-docard" onClick={() => book && ctx.go(book)}><div><em>★ {doc.rating}</em><small>{doc.role}</small><b>{doc.name}</b><span>${doc.rate}/hour</span></div><Img src={doc.img}/><div className="g-slots">{nextDays(7, 1).map(d => { const k = d.toDateString(); return <i key={k} className={day === k ? 'on' : ''} onClick={e => { e.stopPropagation(); setDay(k); }}><small>{dayName(d)}</small>{d.getDate()}</i>; })}</div></button>}
    <div className="g-bento">
      <div className="g-card g-bp"><span className="g-ic"><Icon name="heart" size={15}/></span><b>120/80</b><small>Blood pressure</small><Bars values={[50, 80, 40, 90, 60, 75, 55, 85]} color="var(--ac)" height={46} ghost={false}/></div>
      <button className="g-card g-sched" onClick={() => book && ctx.go(book)}><span className="g-ic light"><Icon name="calendar" size={15}/></span><b>Check-up schedule</b><small>Stay on top of your health with reminders</small><i className="g-round sm"><Icon name="arrowRight" size={13}/></i></button>
      <button className="g-card" onClick={() => ctx.go(first(ctx, 'records', 'services', 'consult') || cfg.f[0])}><span className="g-ic"><Icon name="file" size={15}/></span><b>{has(ctx, 'records') ? 'Lab results' : t.items[1].n}</b><small>{has(ctx, 'records') ? '2 new results' : t.items[1].m}</small></button>
    </div>
    {has(ctx, 'consult') && <button className="g-band" onClick={() => ctx.go(has(ctx, 'consult'))}><Icon name="video" size={18}/><div><b>Video consultation</b><small>A doctor is available now</small></div><Icon name="chevronRight" size={16}/></button>}
    {has(ctx, 'emergency') && <button className="g-band red" onClick={() => ctx.go(has(ctx, 'emergency'))}><Icon name="bell" size={18}/><div><b>{ctx.L(has(ctx, 'emergency'))}</b><small>24/7 · one tap to call</small></div><Icon name="chevronRight" size={16}/></button>}
  </>;
}

// ---------- PETS ----------
function PetsHome({ ctx }) {
  const { cfg, t } = ctx;
  const vet = cfg.i === 'vet';
  return <>
    <div className="g-row-sb"><span className="g-row"><span className="g-av"><Img src="/media/av3.jpg"/></span><span><small>{cfg.first ? 'Hi, ' + cfg.first : 'Welcome'}</small><b className="g-h4">Good morning</b></span></span><button className="g-round" onClick={() => ctx.openSheet({ type: 'notes' })}><Icon name="bell" size={15}/></button></div>
    <div className="g-pet-hero"><div><h2>{vet ? 'Gentle care for every pet' : 'Find your furry favorite'}</h2><button onClick={() => primaryGo(ctx)}>{t.cta} <Icon name="arrowRight" size={13}/></button></div><span className="g-blob"/><Img src={heroImg(cfg)}/></div>
    <div className="g-bubbles">{[['🐶', 'Dog'], ['🐱', 'Cat'], ['🐦', 'Birds'], ['🐠', 'Fish'], ['🐰', 'Small']].map(([e, l], i) => <button key={l} className={i === 1 ? 'on' : ''} onClick={() => primaryGo(ctx)}><span>{e}</span><small>{l}</small></button>)}</div>
    {vet && <div className="g-card g-row g-appt"><span className="g-av"><Img src="/media/dog.jpg"/></span><div><small>NEXT VISIT</small><b>Annual check-up · Bailey</b><span className="g-meta">Thu, 10:30 · Dr. Emma Hart</span></div><button className="g-round ac" onClick={() => ctx.go(cfg.f[0])}><Icon name="arrowRight" size={14}/></button></div>}
    <Sec title={vet ? 'Our services' : 'Best selling'} onMore={() => primaryGo(ctx)}/>
    <div className="g-grid2 pets">{t.items.map((x, i) => <button key={x.n} className={'g-pcard c' + (i % 4)} onClick={() => ctx.openSheet({ type: 'item', item: x, i })}><Img src={itemPic(cfg, i)}/><b>{x.n}</b><span className="g-row-sb"><b>{priceLabel(x)}</b>{!vet && <i className="g-add" onClick={e => { e.stopPropagation(); ctx.cart.add(x); }}><Icon name="plus" size={13}/></i>}</span></button>)}</div>
  </>;
}

// ---------- BEAUTY ----------
function BeautyHome({ ctx }) {
  const { cfg, t } = ctx;
  const team = teamFor(cfg);
  const book = first(ctx, 'booking');
  return <>
    <div className="g-beauty-hero"><Img src={heroImg(cfg)}/><div><small>{t.label.toUpperCase()}</small><h2>{t.tagline}</h2><button onClick={() => book && ctx.go(book)}>{t.cta}</button></div></div>
    <Sec title="Our team" onMore={has(ctx, 'team') && (() => ctx.go(has(ctx, 'team')))}/>
    <div className="g-hscroll">{team.map(p => <button key={p.name} className="g-stylist" onClick={() => ctx.openSheet({ type: 'person', p })}><span><Img src={p.img}/></span><b>{p.name.split(' ')[0]}</b><small>{p.role}</small></button>)}</div>
    <Sec title="Treatments" onMore={has(ctx, 'services') && (() => ctx.go(has(ctx, 'services')))}/>
    <div className="g-treat">{t.items.map((x, i) => <button key={x.n} onClick={() => book ? ctx.go(book, { item: x }) : ctx.openSheet({ type: 'item', item: x, i })}><span>{String(i + 1).padStart(2, '0')}</span><div><b>{x.n}</b><small>{x.m} · {x.d}</small></div><em>{priceLabel(x)}</em></button>)}</div>
    {has(ctx, 'gallery') && <><Sec title={ctx.L(has(ctx, 'gallery'))} onMore={() => ctx.go(has(ctx, 'gallery'))}/><div className="g-look">{[0, 1, 2].map(i => <Img key={i} src={itemPic(cfg, i)}/>)}</div></>}
  </>;
}

// ---------- FITNESS ----------
function FitnessHome({ ctx }) {
  const { cfg, t } = ctx;
  const [day, setDay] = useState(2);
  const gym = cfg.i === 'gym';
  const sport = cfg.i === 'sports' ? t.sportLabel : '';
  const facilityBooking = Boolean(t.facilityBooking);
  const facilityName = t.bookingMode === 'tee time' ? 'tee time' : 'court';
  const go = ((facilityBooking || gym) && first(ctx, 'booking')) || first(ctx, 'workouts', 'schedule') || cfg.f[0];
  const coach = teamFor(cfg, 'coaches')[0];
  return <>
    <div className="g-fit-top"><span className="g-row"><span className="g-av"><Img src="/media/coach.jpg"/></span><span><small>{gym ? t.gymLabel || 'Welcome back' : sport ? `${sport} training` : 'Training centre'}</small><b className="g-h4">{cfg.first || (gym ? t.practiceMode === 'mindbody' ? 'Welcome' : 'Member' : sport ? `${sport} athlete` : 'Player')}</b></span></span><button className="g-round" onClick={() => ctx.openSheet({ type: 'notes' })} aria-label="Notifications"><Icon name="bell" size={15}/><em className="dot"/></button></div>
    {gym && <div className="g-fit-status"><span><i/> <b>{t.practiceMode === 'mindbody' ? 'Studio sessions' : t.practiceMode === 'nutrition' ? 'Coaching sessions' : 'Training sessions'}</b></span><small>Explore your timetable</small></div>}
    <div className="g-dial">{nextDays(5, -2).map((d, i) => <button key={i} className={day === i ? 'on' : ''} onClick={() => setDay(i)}>{d.getDate()}{i === 2 && <small>TODAY</small>}</button>)}</div>
    <button className="g-focus" onClick={() => ctx.go(go)}><Img src={gym ? itemPic(cfg, 0) : heroImg(cfg)}/><div><small>{facilityBooking ? `Next ${facilityName} slot` : gym ? t.gymLabel ? 'Next class' : 'Today’s workout' : 'Next training session'}</small><b>{t.items[0].n}</b><em><Icon name={gym ? 'zap' : 'calendar'} size={12}/> {gym ? t.items[0].m : t.items[0].d}</em><span>{facilityBooking ? `Book a ${facilityName}` : gym ? 'Book a session' : 'View session'} <i><Icon name="arrowRight" size={13}/></i></span></div></button>
    {gym ? <div className="g-fitgrid"><div className="g-card tall"><div className="g-row-sb"><small>{t.practiceMode === 'mindbody' ? 'Practice minutes' : t.practiceMode === 'nutrition' ? 'Weekly check-ins' : 'Activity minutes'}</small><Icon name="flame" size={15}/></div><b className="g-big">{t.practiceMode === 'nutrition' ? '3' : '120'}<small>{t.practiceMode === 'nutrition' ? ' completed' : ' min'}</small></b><Bars values={[38, 52, 44, 76, 62, 88, 68]} height={42} color="var(--ac)" ghost={false}/></div><div className="g-card"><div className="g-row-sb"><small>Last session</small><Icon name="clock" size={14}/></div><b>48<small> min</small></b></div><div className="g-card"><div className="g-row-sb"><small>Sessions this week</small><Icon name="activity" size={14}/></div><b>3<small> sessions</small></b></div></div>
      : <div className="g-academy-grid"><div className="g-card"><small>{facilityBooking ? `${sport} availability` : 'Training streak'}</small><b>{facilityBooking ? '18 open slots' : '12 weeks'}</b></div><div className="g-card"><small>Attendance</small><b>94%</b></div><div className="g-card"><small>{facilityBooking ? 'Next opening' : sport ? 'Sessions this month' : 'Next match'}</small><b>{facilityBooking ? 'Today · 4 PM' : sport ? '8 booked' : 'Sat 3 PM'}</b></div></div>}
    {gym && <button className="g-coach-card" onClick={() => ctx.go(has(ctx, 'team') || cfg.f[0])}><span className="g-av"><Img src={coach.img}/></span><div><small>YOUR COACH</small><b>{coach.name}</b><em>{coach.role}</em></div><span className="g-round ac"><Icon name="chat" size={14}/></span></button>}
    <Sec title={facilityBooking ? t.labels.classes : gym ? 'Upcoming sessions' : 'Today’s programme'} onMore={() => ctx.go((facilityBooking && first(ctx, 'booking')) || first(ctx, 'schedule') || cfg.f[0])}/>
    <div className="g-list">{t.items.filter((x, i) => i < 3).map((x, i) => <button key={x.n + x.m} className="g-row g-card g-class" onClick={() => ctx.go((facilityBooking && first(ctx, 'booking')) || first(ctx, 'schedule') || cfg.f[0])}><span className="g-thumb"><Img src={itemPic(cfg, i)}/></span><div><b>{x.n}</b><small>{x.d}</small></div><em className="g-pill solid">{facilityBooking || gym ? x.m : 'Join'}</em></button>)}</div>
  </>;
}

// ---------- EDUCATION ----------
function EducationHome({ ctx }) {
  const { cfg, t } = ctx;
  const school = cfg.i === 'school';
  const go = first(ctx, 'courses', 'schedule') || cfg.f[0];
  return <>
    <div className="g-row-sb"><span className="g-row"><span className="g-av"><Img src="/media/av4.jpg"/></span><span><b className="g-h4">Hello, {cfg.first || 'Guest'}</b><small>⚡ {school ? 'Parent of Ben · Year 8' : 'Progress 76%'}</small></span></span><button className="g-round" onClick={() => ctx.openSheet({ type: 'notes' })}><Icon name="bell" size={15}/><em className="dot"/></button></div>
    <button className="g-edu-hero" onClick={() => ctx.go(go)}><div><b>{school ? 'Science fair this Friday' : 'A series of Olympiads'}</b><small>{school ? 'Projects due Thursday · Hall B' : 'Your chance to prove yourself'}</small><i className="g-round dark"><Icon name="arrowRight" size={14}/></i></div><span>{school ? '🧪' : '🏆'}</span></button>
    <div className="g-row-2"><div className="g-card g-stat p"><small>{school ? 'Attendance' : 'Lessons'}</small><b>{school ? '97%' : '78'}</b></div><div className="g-card g-stat y"><small>{school ? 'Average' : 'Hours'}</small><b>{school ? 'A-' : '43'}</b></div></div>
    {school ? <><Sec title="Today’s timetable" onMore={has(ctx, 'schedule') && (() => ctx.go(has(ctx, 'schedule')))}/>
      <div className="g-sched">{t.items.slice(0, 3).map((x, i) => <div key={x.n} className={'g-sess c' + i}><span className="g-sess-t">{['08:30', '10:00', '12:30'][i]}</span><div><b>{x.n}</b><small>{x.d}</small></div></div>)}</div>
      {has(ctx, 'articles') && <button className="g-band" onClick={() => ctx.go(has(ctx, 'articles'))}><Icon name="bell" size={18}/><div><b>2 new notices</b><small>Sports day kit list · Parents evening</small></div><Icon name="chevronRight" size={16}/></button>}</>
      : <><Sec title="My courses" onMore={() => ctx.go(go)}/>
      <div className="g-hscroll">{t.items.slice(0, 3).map((x, i) => <button key={x.n} className={'g-ccard c' + i} onClick={() => ctx.go(go)}><span className="g-ic"><Icon name={['book', 'grad', 'zap'][i]} size={16}/></span><small>{x.m}</small><b>{x.n}</b><i className="g-prog"><em style={{ width: [56, 32, 12][i] + '%' }}/></i></button>)}</div>
      <div className="g-card"><div className="g-row-sb"><p className="g-label">Your activity</p><small>21h 54m</small></div><Bars values={[40, 65, 50, 90, 70, 30, 55]} labels={['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']} color="var(--ac)" height={90}/></div></>}
  </>;
}

// ---------- PROPERTY ----------
function PropertyHome({ ctx }) {
  const { cfg, t } = ctx;
  if (cfg.i === 'propertymgmt') return <>
    <div className="g-row-sb"><span className="g-row"><span className="g-av"><Img src="/media/av4.jpg"/></span><span><b className="g-h4">{cfg.first || 'Guest'}</b><small>Property manager</small></span></span><span className="g-row"><button className="g-round" onClick={() => ctx.go(has(ctx, 'request') || cfg.f[0])}><Icon name="plus" size={15}/></button><button className="g-round" onClick={() => ctx.openSheet({ type: 'notes' })}><Icon name="bell" size={15}/></button></span></div>
    <b className="g-h3">Property summary</b>
    <div className="g-statgrid">{[['building', 'Properties', '02'], ['home', 'Occupied', '140', '/150'], ['wallet', 'Rent collected', '120', '/140'], ['wrench', 'Maint. request', '05']].map(([ic, l, v, s]) => <button key={l} className="g-card g-stat2" onClick={() => ctx.go(cfg.f[0])}><span><Icon name={ic} size={15}/></span><small>{l}</small><b>{v}<em>{s}</em></b></button>)}</div>
    <div className="g-card"><div className="g-row-sb"><b>Occupancy rates</b><small>Monthly ⌄</small></div><Bars values={[70, 85, 60, 92, 74, 88]} labels={['Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul']} color="var(--ac)"/></div>
    <Sec title="Recent activity" onMore={() => ctx.go(cfg.f[0])} more="View all"/>
    <div className="g-card g-row"><div><b>Rent paid by Jane Doe for Unit 101</b><small>Today, 10:02</small></div><Icon name="chevronRight" size={14}/></div>
  </>;
  const list = first(ctx, 'listings');
  return <>
    <div className="g-prop-top"><Img src={heroImg(cfg)}/><div><small><Icon name="pin" size={11}/> San Francisco, CA ⌄</small><h2>Your trusted guide <span>in real time</span></h2></div></div>
    <button className="g-search static raised" onClick={() => list && ctx.go(list)}><Icon name="search" size={15}/><span>Search homes, areas…</span><i><Icon name="sliders" size={14}/></i></button>
    <Sec title="Featured" onMore={list && (() => ctx.go(list))}/>
    <div className="g-hscroll">{t.items.map((x, i) => <button key={x.n} className="g-house" onClick={() => ctx.openSheet({ type: 'item', item: x, i })}><Img src={itemPic(cfg, i)}/><em>{money(x.p, true)}</em><div><b>{x.n}</b><small>{x.d}</small><span className="g-meta"><Icon name="bed" size={11}/> {x.m}</span></div></button>)}</div>
    <div className="g-card"><div className="g-row-sb"><b>Market overview</b><em className="g-pill green">▲ 3.2%</em></div><Line points={[48, 52, 50, 58, 61, 66, 72]} color="var(--ac)" height={80}/></div>
  </>;
}

// ---------- FINANCE ----------
function FinanceHome({ ctx }) {
  const { cfg, t } = ctx;
  if (cfg.i === 'insurance') return <>
    <div className="g-row-sb"><span className="g-row"><span className="g-av"><Img src="/media/av5.jpg"/></span><span><small>Good to see you</small><b className="g-h4">{cfg.first || 'Guest'}</b></span></span><button className="g-round" onClick={() => ctx.openSheet({ type: 'notes' })}><Icon name="bell" size={15}/></button></div>
    <div className="g-balance ins"><small>Your cover</small><b>3 active policies</b><em>✓ Everything is protected</em><div className="g-row-sb"><span>Next payment · $79</span><span>1 Aug</span></div></div>
    <QuickRow ctx={ctx} cls="fin"/>
    <Sec title="Policies" onMore={has(ctx, 'services') && (() => ctx.go(has(ctx, 'services')))}/>
    <div className="g-list">{t.items.map((x, i) => <button key={x.n} className="g-row g-card" onClick={() => ctx.openSheet({ type: 'item', item: x, i })}><span className="g-ic"><Icon name={['car', 'home', 'heart', 'plane'][i]} size={16}/></span><div><b>{x.n}</b><small>{x.d}</small></div><b>{money(x.p)}<small>/{x.m.replace('per ', '')}</small></b></button>)}</div>
  </>;
  return <>
    <div className="g-row-sb"><span className="g-row"><span className="g-av"><Img src="/media/av1.jpg"/></span><span><small>Balance</small><b className="g-h4">Hi, {cfg.first || 'Guest'}</b></span></span><button className="g-round" onClick={() => ctx.openSheet({ type: 'notes' })}><Icon name="bell" size={15}/></button></div>
    <div className="g-balance"><small>Total balance</small><b>$12,680<span>.42</span></b><em>▲ 2.4% this month</em><div className="g-row-sb"><span>•••• 4821</span><span>VISA</span></div></div>
    <QuickRow ctx={ctx} cls="fin"/>
    <div className="g-card"><div className="g-row-sb"><b>Expenses</b><small>This month</small></div><b className="g-h2">$1,842<small>.56</small></b><Bars values={[45, 70, 55, 85, 60, 92, 48]} labels={['M', 'T', 'W', 'T', 'F', 'S', 'S']} color="var(--ac)" height={80}/></div>
    <Txns/>
  </>;
}

// ---------- SERVICES (trades & home) ----------
function ServicesHome({ ctx }) {
  const { cfg, t } = ctx;
  const book = first(ctx, 'booking'), quote = first(ctx, 'quote'), track = first(ctx, 'tracking');
  const icons = { plumbing: 'droplet', electrical: 'zap', hvac: 'sun', landscaping: 'leaf', roofing: 'home', construction: 'building', automotive: 'car', carwash: 'droplet', cleaning: 'sparkles' };
  return <>
    <div className="g-svc-hero"><Img src={heroImg(cfg)}/><div><em>★ 4.9 · 1,200+ jobs done</em><h2>{t.tagline}</h2><div className="g-row-2">{book && <button onClick={() => ctx.go(book)}>Book a pro</button>}{quote && <button className="ghost" onClick={() => ctx.go(quote)}>Free quote</button>}</div></div></div>
    <div className="g-trust">{[['shield', 'Insured'], ['check', 'Vetted pros'], ['clock', 'On time']].map(([ic, l]) => <span key={l}><Icon name={ic} size={14}/>{l}</span>)}</div>
    <Sec title="What do you need?" onMore={has(ctx, 'services') && (() => ctx.go(has(ctx, 'services')))}/>
    <div className="g-tiles">{t.items.map((x, i) => <button key={x.n} onClick={() => ctx.openSheet({ type: 'item', item: x, i })}><span><Icon name={i === 0 ? icons[cfg.i] || 'wrench' : ['wrench', 'calendar', 'shield', 'star'][i]} size={18}/></span><b>{x.n}</b><small>{priceLabel(x) === 'Quote' ? 'Free quote' : 'From ' + priceLabel(x)}</small></button>)}</div>
    {track && <button className="g-card g-livejob" onClick={() => ctx.go(track)}><div className="g-row-sb"><em className="g-pill green">● Live</em><small>ETA 18 min</small></div><div className="g-row"><span className="g-av"><Img src="/media/av2.jpg"/></span><div><b>Mike is on the way</b><small>{t.items[0].n} · Today 14:30</small></div></div><i className="g-prog"><em style={{ width: '62%' }}/></i></button>}
    {has(ctx, 'emergency') && <button className="g-band red" onClick={() => ctx.go(has(ctx, 'emergency'))}><Icon name="bell" size={18}/><div><b>{ctx.L(has(ctx, 'emergency'))}</b><small>Answered in under 60 seconds</small></div><Icon name="chevronRight" size={16}/></button>}
    <Sec title="What customers say"/>
    <div className="g-hscroll">{REVIEWS.slice(0, 3).map(([av, n, s, txt]) => <div key={n} className="g-card g-rev"><div className="g-row"><span className="g-av sm"><Img src={'/media/' + av + '.jpg'}/></span><b>{n}</b></div><Stars n={s}/><p>{txt}</p></div>)}</div>
  </>;
}

// ---------- TRAVEL ----------
function TravelHome({ ctx }) {
  const { cfg, t } = ctx;
  const [guests, setGuests] = useState(2);
  if (cfg.i === 'taxi') return <>
    <div className="g-map ride big"><i/><i/><i/><span className="g-pin a" style={{ left: '46%', top: '48%' }}><Icon name="user" size={13}/></span>{[20, 60, 75].map((l, i) => <span key={i} className="g-car" style={{ left: l + '%', top: 20 + i * 22 + '%' }}><Icon name="car" size={13}/></span>)}</div>
    <div className="g-sheetcard"><b className="g-h3">Where to?</b><button className="g-search static" onClick={() => ctx.go(first(ctx, 'rides') || cfg.f[0])}><Icon name="search" size={15}/><span>Enter destination</span></button>
      <div className="g-list">{[['home', 'Home', '12 Harbour Rd'], ['building', 'Work', 'Tech Park, Building 4'], ['plane', 'Airport', 'Terminal 2']].map(([ic, a, b]) => <button key={a} className="g-row" onClick={() => ctx.go(first(ctx, 'rides') || cfg.f[0])}><span className="g-ic"><Icon name={ic} size={15}/></span><div><b>{a}</b><small>{b}</small></div></button>)}</div></div>
  </>;
  if (cfg.i === 'logistics') return <>
    <div className="g-log-hero"><small>Track your parcel</small><h2>Send it today,<br/>track it live</h2><button className="g-search static" onClick={() => ctx.go(first(ctx, 'tracking') || cfg.f[0])}><Icon name="package" size={15}/><span>Enter tracking number</span></button></div>
    <QuickRow ctx={ctx}/>
    <button className="g-card g-livejob" onClick={() => ctx.go(first(ctx, 'tracking') || cfg.f[0])}><div className="g-row-sb"><b>SW-48213</b><em className="g-pill amber">In transit</em></div><div className="g-route-line"><span>London</span><i><em/></i><span>Paris</span></div><small>Arriving tomorrow by 12:00</small></button>
    <Sec title="Services" onMore={has(ctx, 'services') && (() => ctx.go(has(ctx, 'services')))}/>
    <div className="g-list">{t.items.map((x, i) => <button key={x.n} className="g-row g-card" onClick={() => ctx.openSheet({ type: 'item', item: x, i })}><span className="g-ic"><Icon name={['zap', 'truck', 'plane', 'package'][i]} size={16}/></span><div><b>{x.n}</b><small>{x.d}</small></div><b>{money(x.p)}</b></button>)}</div>
  </>;
  const list = first(ctx, 'listings');
  return <>
    <div className="g-travel-hero"><Img src={heroImg(cfg)}/><div className="g-row-sb"><span className="g-round glass"><Icon name="menu" size={15}/></span><span className="g-round glass" onClick={() => ctx.openSheet({ type: 'notes' })}><Icon name="bell" size={15}/></span></div><div className="g-travel-copy"><small>{t.label.toUpperCase()}</small><h2>{t.tagline}</h2></div></div>
    <div className="g-bookcard"><div><span><small>{cfg.i === 'carrental' ? 'Pick-up' : 'Where'}</small><b>{cfg.i === 'hotel' ? cfg.n : cfg.i === 'carrental' ? 'Airport T2' : 'Anywhere'}</b></span><span><small>{cfg.i === 'carrental' ? 'Driver' : 'Guests'}</small><b onClick={() => setGuests(g => g % 6 + 1)}>{guests} {cfg.i === 'carrental' ? 'adult' : 'adults'} ⌄</b></span><span><small>{cfg.i === 'carrental' ? 'From' : 'Check in'}</small><b>{nextDays(1, 7)[0].toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' })}</b></span><span><small>{cfg.i === 'carrental' ? 'Until' : 'Check out'}</small><b>{nextDays(1, 10)[0].toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' })}</b></span></div><button onClick={() => list && ctx.go(list)}>{t.cta}</button></div>
    <Sec title={cfg.i === 'hotel' ? 'Rooms & suites' : cfg.i === 'carrental' ? 'Popular cars' : 'Trending trips'} onMore={list && (() => ctx.go(list))}/>
    <div className="g-hscroll">{t.items.map((x, i) => <button key={x.n} className="g-trip" onClick={() => ctx.openSheet({ type: 'item', item: x, i })}><Img src={itemPic(cfg, i)}/><em>★ 4.{9 - i % 2}</em><div><b>{x.n}</b><small>{x.d}</small><b className="g-price">{money(x.p)} <small>{x.m}</small></b></div></button>)}</div>
  </>;
}

// ---------- PROFESSIONAL & CREATIVE ----------
function ProfessionalHome({ ctx }) {
  const { cfg, t } = ctx;
  if (cfg.i === 'news') return <NewsHome ctx={ctx}/>;
  if (cfg.i === 'nonprofit') return <>
    <div className="g-np-hero"><Img src={heroImg(cfg)}/><div><small>Our mission</small><h2>{t.tagline}</h2></div></div>
    <div className="g-card g-raise flat"><b>Clean water for 2,000 families</b><i className="g-prog big"><em style={{ width: '68%' }}/></i><div className="g-row-sb"><small><b>$34,120</b> raised · 1,240 donors</small><small>68%</small></div><button className="g-cta" onClick={() => ctx.go(has(ctx, 'donate') || cfg.f[0])}>Donate now</button></div>
    <div className="g-row-2"><div className="g-card g-stat"><small>Meals served</small><b>48k</b></div><div className="g-card g-stat"><small>Volunteers</small><b>320</b></div></div>
    <Sec title="Ways to give" onMore={() => ctx.go(has(ctx, 'donate') || cfg.f[0])}/>
    <div className="g-list">{t.items.map((x, i) => <button key={x.n} className="g-row g-card" onClick={() => ctx.go(has(ctx, 'donate') || cfg.f[0])}><span className="g-thumb"><Img src={itemPic(cfg, i)}/></span><div><b>{x.n}</b><small>{x.d}</small></div><b>{money(x.p)}</b></button>)}</div>
  </>;
  const ev = ['events', 'entertainment'].includes(cfg.i);
  if (ev) return <>
    <div className="g-row-sb"><span><small>Events in</small><b className="g-h4">Lakeview City ⌄</b></span><b className="g-brand">{cfg.n.split(' ')[0].toLowerCase()}.</b></div>
    <h2 className="g-display">Your weekend,<br/><span>sorted in one tap</span></h2>
    <div className="g-days">{nextDays(6, 0).map((d, i) => <button key={i} className={i === 1 ? 'on' : ''}><small>{dayName(d)}</small><b>{d.getDate()}</b></button>)}</div>
    <button className="g-event big" onClick={() => ctx.go(has(ctx, 'events') || cfg.f[0])}><Img src={heroImg(cfg)}/><em className="g-date"><b>{nextDays(1, 1)[0].getDate()}</b>{nextDays(1, 1)[0].toLocaleDateString('en-US', { month: 'short' }).toUpperCase()}</em><em className="g-sell">● Selling fast</em><div><b>{t.items[0].n}</b><small>{t.items[0].d}</small><span className="g-row-sb"><span className="g-going">+2.4k going</span><em className="g-pill solid">From {money(t.items[0].p || 25)}</em></span></div></button>
    <Sec title="Also this week" onMore={() => ctx.go(has(ctx, 'events') || cfg.f[0])}/>
    <div className="g-list">{t.items.slice(1).map((x, j) => <button key={x.n} className="g-row g-card" onClick={() => ctx.go(has(ctx, 'events') || cfg.f[0])}><span className="g-thumb"><Img src={itemPic(cfg, j + 1)}/></span><div><b>{x.n}</b><small>{x.m} · {x.d}</small></div><em className="g-pill">{x.p ? money(x.p) : 'Quote'}</em></button>)}</div>
  </>;
  const gal = first(ctx, 'gallery');
  const book = first(ctx, 'booking');
  return <>
    <div className="g-row-sb g-pro-top"><b className="g-brand">{cfg.n}</b><button className="g-round" onClick={() => ctx.openSheet({ type: 'notes' })}><Icon name="menu" size={15}/></button></div>
    <h2 className="g-serif">{t.tagline}.</h2>
    <p className="g-lede">{cfg.d || `A ${t.noun} built on care, craft and clear communication.`}</p>
    <div className="g-row-2">{book && <button className="g-cta" onClick={() => ctx.go(book)}>{t.cta}</button>}{(first(ctx, 'quote') || has(ctx, 'services')) && <button className="g-cta ghost" onClick={() => ctx.go(first(ctx, 'quote') || has(ctx, 'services'))}>{first(ctx, 'quote') ? ctx.L(first(ctx, 'quote')) : 'Our services'}</button>}</div>
    <div className="g-folio">{[0, 1, 2].map(i => <button key={i} className={i === 0 ? 'big' : ''} onClick={() => gal ? ctx.go(gal) : ctx.openSheet({ type: 'photo', src: itemPic(cfg, i === 0 ? 3 : i) })}><Img src={itemPic(cfg, i === 0 ? 3 : i)}/>{i === 0 && <span>{gal ? ctx.L(gal) : 'Featured work'} →</span>}</button>)}</div>
    <Sec title={has(ctx, 'services') ? ctx.L(has(ctx, 'services')) : 'What we do'} onMore={has(ctx, 'services') && (() => ctx.go(has(ctx, 'services')))}/>
    <div className="g-numlist">{t.items.map((x, i) => <button key={x.n} onClick={() => ctx.openSheet({ type: 'item', item: x, i })}><span>{String(i + 1).padStart(2, '0')}</span><div><b>{x.n}</b><small>{x.d}</small></div><Icon name="arrowRight" size={14}/></button>)}</div>
    <div className="g-quote-card"><p>“{REVIEWS[0][3]}”</p><small>{REVIEWS[0][1]} · ★★★★★</small></div>
  </>;
}
function NewsHome({ ctx }) {
  const { cfg, t } = ctx;
  const [tab, setTab] = useState('Top');
  return <>
    <div className="g-row-sb"><b className="g-brand news">{cfg.n}</b><button className="g-round" onClick={() => ctx.openSheet({ type: 'notes' })}><Icon name="bell" size={15}/></button></div>
    <div className="g-pills dark">{['Top', 'Local', 'Business', 'Tech', 'Sport'].map(c => <button key={c} className={tab === c ? 'on' : ''} onClick={() => setTab(c)}>{c}</button>)}</div>
    <button className="g-story" onClick={() => ctx.go(has(ctx, 'articles') || cfg.f[0])}><Img src={heroImg(cfg)}/><div><em>Breaking</em><b>{t.items[0].n}</b><small>{t.items[0].m}</small></div></button>
    <div className="g-list">{t.items.slice(1, 3).map((x, i) => <button key={x.n} className="g-row g-card g-art" onClick={() => ctx.go(has(ctx, 'articles') || cfg.f[0])}><div><em>{x.m.split(' · ')[0]}</em><b>{x.n}</b><small>{x.m.split(' · ')[1]}</small></div><span className="g-thumb lg"><Img src={itemPic(cfg, i + 1)}/></span></button>)}</div>
    {has(ctx, 'plans') && <button className="g-band" onClick={() => ctx.go(has(ctx, 'plans'))}><Icon name="star" size={18}/><div><b>Unlimited articles for $5/mo</b><small>Cancel anytime</small></div><Icon name="chevronRight" size={16}/></button>}
  </>;
}

export const HOMES = { food: FoodHome, retail: RetailHome, health: HealthHome, pets: PetsHome, beauty: BeautyHome, fitness: FitnessHome, education: EducationHome, property: PropertyHome, finance: FinanceHome, services: ServicesHome, travel: TravelHome, professional: ProfessionalHome };

// ---------- SPLASH ----------
export function Splash({ ctx }) {
  const { cfg, t, arch } = ctx;
  const initial = cfg.n.trim()[0]?.toUpperCase() || 'A';
  if (arch === 'food' && cfg.detail?.length) return <div className="g-splash plain food"><span>{initial}</span><b>{cfg.n}</b><small>{t.tagline}</small><i/></div>;
  if (arch === 'food') return <div className="g-splash food"><h1>{cfg.i === 'grocery' ? <>Fresh<br/>groceries<br/><small>in 60 min</small></> : cfg.i === 'coffee' ? <>Coffee<br/><small>made</small><br/>your way</> : cfg.i === 'bakery' ? <>Fresh<br/><small>from the</small><br/>oven</> : <>Fast <small>food</small><br/>Delivered<br/><small>fast</small></>}</h1><em><b>15%</b>OFF your first order</em><Img src={itemPic(cfg, 0)}/></div>;
  if (arch === 'fitness' && ctx.t.facilityBooking) return <div className="g-splash fit"><Img src={heroImg(cfg)}/><h1>Book<br/>your<br/>{ctx.t.bookingMode === 'tee time' ? 'tee time' : 'court'}</h1><small>{ctx.t.sportLabel} · coaching & open play</small></div>;
  if (arch === 'fitness') return <div className="g-splash fit"><Img src={heroImg(cfg)}/><h1>Meet<br/>your<br/>coach,</h1><small>start your journey</small></div>;
  if (arch === 'property' || arch === 'travel' || arch === 'beauty') return <div className={'g-splash photo ' + arch}><Img src={heroImg(cfg)}/><div><b>{cfg.n}</b><small>{t.tagline}</small></div></div>;
  return <div className={'g-splash plain ' + arch}><span>{initial}</span><b>{cfg.n}</b><small>{t.tagline}</small><i/></div>;
}
export { Sec };
