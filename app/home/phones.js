import Icon from './icons';

export function Phone({ children, className = '' }) {
  return <div className={'hx-phone ' + className}>
    <span className="hx-btn b1"/><span className="hx-btn b2"/><span className="hx-btn b3"/>
    <div className="hx-screen"><div className="hx-notch"/>{children}</div>
  </div>;
}
function Status({ dark }) {
  return <div className={'ps-status' + (dark ? ' dark' : '')}><span>9:41</span><span className="ps-dots"><i/><i/><i/><b/></span></div>;
}
function Tabs({ icons = ['home','search','heart','user'], labels, accent, dark, active = 0 }) {
  return <nav className={'ps-tabs' + (dark ? ' dark' : '')} style={{ '--ac': accent }}>{icons.map((name, i) =>
    <span key={name} className={i === active ? 'on' : ''}><Icon name={name} size={14}/>{labels && <small>{labels[i]}</small>}</span>)}</nav>;
}

export function FoodApp() {
  return <div className="ps ps-food"><Status/>
    <div className="ps-row ps-pad"><div><small className="ps-mute">Deliver to</small><b className="ps-b">Harbour Road, 8 ⌄</b></div><span className="ps-iconbtn"><Icon name="bag" size={13}/><em>2</em></span></div>
    <h4 className="ps-h ps-pad">Fresh bowls,<br/><span style={{ color: '#16a34a' }}>at your door in 20 min</span></h4>
    <div className="ps-search ps-pad"><div><Icon name="search" size={11}/> Search salads, poke, smoothies</div><span style={{ background: '#16a34a' }}><Icon name="sliders" size={11}/></span></div>
    <div className="ps-cats ps-pad">{[['🥗','Bowls'],['🍣','Poke'],['🥞','Brunch'],['🥤','Juices'],['🍰','Sweet']].map(([e,t],i) => <span key={t} className={i===0?'on':''}><i>{e}</i>{t}</span>)}</div>
    <div className="ps-promo ps-padm" style={{ background: 'linear-gradient(120deg,#15803d,#22c55e)' }}><div><small>TODAY ONLY</small><b>30% off your<br/>first 3 orders</b><em>Claim offer</em></div><img src="/media/bowl2.jpg" alt=""/></div>
    <div className="ps-row ps-pad ps-sec"><b>Popular near you</b><small style={{ color: '#16a34a' }}>See all</small></div>
    <div className="ps-cards ps-pad">{[['bowl1','Green Garden','Chicken, quinoa, greens','$12.50'],['bowl2','Rainbow Bowl','Hummus, avocado, seeds','$11.00']].map(([img,t,s,p]) => <div key={t}><img src={'/media/'+img+'.jpg'} alt=""/><b>{t}</b><small>{s}</small><div className="ps-row"><b>{p}</b><span className="ps-add"><Icon name="plus" size={10}/></span></div></div>)}</div>
    <Tabs accent="#16a34a" dark/>
  </div>;
}

export function PropertyApp() {
  return <div className="ps ps-prop"><Status/>
    <div className="ps-row ps-pad"><div className="ps-user"><img src="/media/av1.jpg" alt=""/><div><small className="ps-mute">Good morning</small><b className="ps-b">Emma Clarke</b></div></div><span className="ps-iconbtn light"><Icon name="bell" size={12}/></span></div>
    <h4 className="ps-h ps-pad">Find a place that<br/>feels like home</h4>
    <div className="ps-seg ps-pad"><span className="on">Buy</span><span>Rent</span><span>Sold</span></div>
    <div className="ps-search ps-pad"><div><Icon name="pin" size={11}/> Riverside, 3+ beds</div><span style={{ background: '#2563eb' }}><Icon name="sliders" size={11}/></span></div>
    <div className="ps-listing ps-pad"><img src="/media/house1.jpg" alt=""/><em>New listing</em><span className="ps-heart"><Icon name="heart" size={10}/></span>
      <div className="ps-listcard"><div className="ps-row"><b>Willow House</b><b style={{ color: '#2563eb' }}>$485,000</b></div><small>12 Willow Lane, Riverside</small><small className="ps-feat"><Icon name="bed" size={9}/> 3 beds · <Icon name="bath" size={9}/> 2 baths · 1,420 sq ft</small></div></div>
    <div className="ps-row ps-pad ps-sec"><b>Nearby homes</b><small style={{ color: '#2563eb' }}>Map view</small></div>
    <div className="ps-mini ps-pad">{[['house2','Cedar View','$392k'],['house3','Oak Terrace','$615k']].map(([img,t,p]) => <div key={t}><img src={'/media/'+img+'.jpg'} alt=""/><div><b>{t}</b><small>4 beds</small><b style={{ color: '#2563eb' }}>{p}</b></div></div>)}</div>
    <Tabs accent="#2563eb" icons={['home','heart','calendar','user']} labels={['Explore','Saved','Tours','Profile']}/>
  </div>;
}

export function BeautyApp() {
  return <div className="ps ps-beauty"><Status/>
    <div className="ps-row ps-pad"><Icon name="menu" size={13}/><b className="ps-logo" style={{ letterSpacing: '.3em' }}>VELOUR</b><span className="ps-iconbtn light"><Icon name="bag" size={12}/></span></div>
    <div className="ps-hero ps-padm" style={{ background: 'linear-gradient(135deg,#fbd5c4,#f6a58c)' }}><img src="/media/serum.jpg" alt=""/><div className="ps-herotxt"><small style={{ color: '#e11d48' }}>NEW SEASON</small><b>The soft-glow edit,<br/>up to 40% off</b></div><span className="ps-go"><Icon name="arrowRight" size={11}/></span></div>
    <div className="ps-chips ps-pad"><span className="on">All</span><span>Skincare</span><span>Makeup</span><span>Fragrance</span></div>
    <div className="ps-row ps-pad ps-sec"><b>Bestsellers</b><small style={{ color: '#e11d48' }}>Shop all</small></div>
    <div className="ps-cards ps-pad">{[['serum','Dew Drops Serum','Hydrating · 30ml','$29'],['shop','Clay Reset Mask','Detox · 50ml','$44']].map(([img,t,s,p],i) => <div key={t}>{i===0 && <em className="ps-tag">-25%</em>}<img src={'/media/'+img+'.jpg'} alt=""/><b>{t}</b><small>{s}</small><div className="ps-row"><b>{p}</b><span className="ps-add" style={{ background: '#111' }}><Icon name="plus" size={10}/></span></div></div>)}</div>
    <Tabs accent="#e11d48" icons={['home','search','heart','user']}/>
  </div>;
}

export function PetApp() {
  return <div className="ps ps-pet"><Status/>
    <div className="ps-row ps-pad"><b className="ps-logo" style={{ color: '#ea580c', fontWeight: 800 }}>wagly.</b><img className="ps-ava" src="/media/av2.jpg" alt=""/></div>
    <div className="ps-chips ps-pad pets"><span className="on"><img src="/media/dog.jpg" alt=""/>Bailey</span><span>🐱 Milo</span><span>+ Add pet</span></div>
    <div className="ps-hero ps-padm" style={{ background: '#fff1e6' }}><div className="ps-herotxt dark"><small style={{ color: '#ea580c' }}>SPA DAY</small><b>Bailey is due<br/>for a trim</b><em style={{ background: '#1f2937' }}>Book grooming</em></div><img className="round" src="/media/dog.jpg" alt=""/></div>
    <div className="ps-row ps-pad ps-sec"><b>Services</b><small style={{ color: '#ea580c' }}>All</small></div>
    <div className="ps-svc ps-pad">{[['scissors','Groom'],['stethoscope','Vet'],['paw','Walks'],['home','Boarding']].map(([n,t]) => <span key={t}><i><Icon name={n} size={13}/></i>{t}</span>)}</div>
    <div className="ps-row ps-pad ps-sec"><b>Upcoming</b><small style={{ color: '#ea580c' }}>Calendar</small></div>
    <div className="ps-appt ps-pad"><div><img src="/media/av4.jpg" alt=""/><div><b>Annual check-up</b><small>Dr. Patel · Elm Vets</small><em>Thu, 10:30 AM</em></div><span className="ps-add" style={{ background: '#ea580c' }}><Icon name="chevronRight" size={10}/></span></div></div>
    <div className="ps-tip ps-pad"><div>💧 <span><b>Daily tip:</b> dogs need about 50 ml of water per kg each day.</span></div></div>
    <Tabs accent="#ea580c" icons={['home','calendar','chat','user']} labels={['Home','Bookings','Chat','Me']}/>
  </div>;
}

export function RentalApp() {
  return <div className="ps ps-rental"><div className="ps-cover"><img src="/media/sea.jpg" alt=""/><Status dark/>
    <div className="ps-row ps-pad"><span className="ps-iconbtn glass"><Icon name="menu" size={12}/></span><span className="ps-iconbtn glass"><Icon name="heart" size={12}/></span></div>
    <div className="ps-covertxt ps-pad"><small>SEASIDE ESCAPES</small><b>Slow mornings<br/>by the sea</b></div></div>
    <div className="ps-book ps-padm"><div><span><small>Where</small><b>Bayview Coast</b></span><span><small>Guests</small><b>2 adults</b></span><span><small>Check in</small><b>Fri, 12 Jun</b></span><span><small>Check out</small><b>Mon, 15 Jun</b></span></div><em>Search stays</em></div>
    <div className="ps-row ps-pad ps-sec"><b className="serif">Loved by guests</b><small style={{ color: '#0d9488' }}>View all</small></div>
    <div className="ps-cards wide ps-pad">{[['villa2','Palm Shore Villa','Private pool · 3 bedrooms','$240'],['villa1','Lagoon Cabin','Ocean view · 2 bedrooms','$185']].map(([img,t,s,p]) => <div key={t}><img src={'/media/'+img+'.jpg'} alt=""/><em className="ps-rate">★ 4.9</em><b>{t}</b><small>{s}</small><b style={{ color: '#0d9488' }}>{p} <small>/ night</small></b></div>)}</div>
    <Tabs accent="#0d9488" icons={['search','heart','calendar','user']} labels={['Explore','Wishlist','Trips','Profile']}/>
  </div>;
}

export function EventsApp() {
  return <div className="ps ps-events"><Status/>
    <div className="ps-row ps-pad"><div><small className="ps-mute">Events in</small><b className="ps-b">Lakeview City</b></div><b className="ps-logo" style={{ color: '#7c3aed', fontWeight: 800 }}>gather.</b></div>
    <h4 className="ps-h ps-pad">Your weekend,<br/>sorted in one tap</h4>
    <div className="ps-days ps-pad">{[['Thu',11],['Fri',12],['Sat',13],['Sun',14],['Mon',15],['Tue',16]].map(([d,n],i) => <span key={n} className={i===1?'on':''}><small>{d}</small><b>{n}</b></span>)}</div>
    <div className="ps-event ps-padm"><img src="/media/concert.jpg" alt=""/><em className="ps-date"><b>12</b>JUN</em><em className="ps-sell">● Selling fast</em><div><b>Summer Lights<br/>Open Air Festival</b><small>Riverside Park · Gates 4:00 PM</small><div className="ps-row"><span className="ps-going"><img src="/media/av3.jpg" alt=""/><img src="/media/av5.jpg" alt=""/><img src="/media/av2.jpg" alt=""/> +2.4k going</span><em className="ps-from">From $35</em></div></div></div>
    <div className="ps-row ps-pad ps-sec"><b>Also this week</b><small style={{ color: '#7c3aed' }}>See all</small></div>
    <div className="ps-appt ps-pad"><div><img src="/media/comedy.jpg" alt=""/><div><b>Late Night Comedy</b><small>Sat 13 · 8:00 PM · The Loft</small></div><em className="ps-price">$18</em></div></div>
    <Tabs accent="#7c3aed" icons={['home','ticket','heart','user']} dark/>
  </div>;
}

export const showcaseApps = [
  ['Food delivery', FoodApp],
  ['Property finder', PropertyApp],
  ['Beauty store', BeautyApp],
  ['Holiday rentals', RentalApp],
  ['Pet care', PetApp],
  ['Events & tickets', EventsApp],
];
