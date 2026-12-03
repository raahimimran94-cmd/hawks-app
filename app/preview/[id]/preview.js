'use client';
import { useState } from 'react';
import Header from '../../header';
import { features } from '../../../lib/model';

const forms = {
  quote: ['Request a quote', 'Property address', 'Describe the work you need'],
  leak: ['Report a leak', 'Property address', 'Where did you notice the leak?'],
  booking: ['Book an appointment', 'Preferred date', 'Anything we should know?'],
};

const sampleCatalog = {
  Restaurant: ['House Special', 'Market Salad', 'Seasonal Dessert'],
  'Other business': ['Featured item', 'Popular item', 'New arrival'],
};
const sampleServices = {
  Salon: ['Haircut', 'Color consultation', 'Styling'],
  'Other business': ['Consultation', 'Standard service', 'Custom service'],
};

export default function Preview({ draft, signedIn, example }) {
  const [view, setView] = useState('home');
  const [cart, setCart] = useState([]);
  const [detail, setDetail] = useState('');
  const [confirmed, setConfirmed] = useState(false);

  function open(key) {
    setView(key);
    setDetail('');
    setConfirmed(false);
  }

  const feature = features[view];
  const form = forms[view];
  const list = ['catalog', 'services', 'projects'].includes(view);
  const items = list && (draft.items.length ? draft.items :
    (view === 'catalog' ? sampleCatalog[draft.category] : view === 'services' ? sampleServices[draft.category] : null) || feature.items);
  const tabName = key => key === 'catalog' && !['Coffee shop', 'Restaurant'].includes(draft.category) ? 'Catalog' : features[key].tab;

  return <>
    <Header signedIn={signedIn}/>
    <main className="preview-workspace">
      <aside className="preview-intro"><p className="eyebrow">Interactive preview</p><h1>{draft.name}</h1><p>Explore the app as a customer. Forms and checkout use demo interactions.</p>{example && <a className="primary" href="/build">Build my own preview</a>}</aside>
      <section className="phone" aria-label={draft.name + ' app preview'} style={{ '--accent': draft.color }}>
        <div className="notch" />
        <div className="phone-header"><button onClick={() => open('home')}>{draft.name}</button><span>Demo</span></div>
        <div className="phone-content" key={view}>
          {view === 'home' && <>
            <div className="app-hero"><span>{draft.category === 'Other business' ? 'Welcome' : draft.category}</span><h2>{draft.name}</h2><p>{draft.idea || 'Explore what we offer and get started.'}</p></div>
            <div className="app-list">{[...draft.selected].sort((a,b) => Number(b === draft.primaryAction) - Number(a === draft.primaryAction)).map(key => <button key={key} onClick={() => open(key)}>{features[key].label}<span>↗</span></button>)}</div>
          </>}
          {list && <><h2>{tabName(view)}</h2>{!draft.items.length && <small>Sample content</small>}
            {detail ? <div className="demo-card">{view === 'projects' && <div className="project-art" aria-hidden="true"/>}<h3>{detail}</h3>
              {view === 'catalog' && draft.selected.includes('order') && <button className="app-button" onClick={() => { setCart([...cart, detail]); open('order'); }}>Add to cart</button>}
              {view === 'services' && draft.selected.includes('quote') && <button className="app-button" onClick={() => open('quote')}>Request a quote</button>}
              <button className="plain" onClick={() => setDetail('')}>← Back to list</button>
            </div> : <div className={view === 'projects' ? 'app-list project-gallery' : 'app-list'}>{items.map((item, index) => <button key={index} onClick={() => setDetail(item)}>{item}<span>↗</span></button>)}</div>}
          </>}
          {form && <><h2>{form[0]}</h2>{confirmed ? <p role="status" className="demo-card">Demo complete. No information was sent.</p> :
            <form className="account-form" onSubmit={event => { event.preventDefault(); setConfirmed(true); }}>
              <label>Name<input required /></label>
              <label>{form[1]}<input required type={view === 'booking' ? 'date' : 'text'} /></label>
              <label>{form[2]}<textarea rows={3} /></label><button className="app-button">Submit demo</button>
            </form>}</>}
          {view === 'order' && <><h2>Your cart</h2>{confirmed ? <p role="status" className="demo-card">Demo order complete. No payment was taken.</p> :
            cart.length ? <><ul className="cart">{cart.map((item, index) => <li key={index}>{item}<button className="plain" onClick={() => setCart(cart.filter((_, i) => index !== i))}>Remove</button></li>)}</ul><button className="app-button" onClick={() => { setConfirmed(true); setCart([]); }}>Place demo order</button></> :
            <><p>Your cart is empty.</p>{draft.selected.includes('catalog') ? <button className="app-button" onClick={() => open('catalog')}>Browse items</button> :
              <button className="app-button" onClick={() => setCart([draft.items[0] || 'Sample item'])}>Add demo item</button>}</>}</>}
          {view === 'contact' && <><h2>Contact</h2><div className="demo-card"><h3>{draft.name}</h3><p>Sample hours · Monday–Saturday, 9:00 AM–6:00 PM</p><button className="app-button" onClick={() => setConfirmed(true)}>Try contact button</button>{confirmed && <p role="status">Demo only. No message was sent.</p>}</div></>}
        </div>
        <nav className="phone-nav" aria-label="Preview sections"><button aria-current={view === 'home' ? 'page' : undefined} onClick={() => open('home')}>Home</button>{draft.selected.map(key => <button key={key} aria-current={view === key ? 'page' : undefined} onClick={() => open(key)}>{tabName(key)}</button>)}</nav>
      </section>
    </main>
  </>;
}
