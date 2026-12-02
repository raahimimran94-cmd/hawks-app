import Link from 'next/link';
import Header from './header';
import { categories } from '../lib/model';

const examples = [['coffee', 'Coffee Shop', 'See a menu, add a latte and try pickup checkout.'], ['roofing', 'Roofing', 'Browse roof repairs, view projects and request a demo quote.'], ['studio', 'Pottery Studio', 'Explore workshops and try the booking flow.']];
export default function Home() {
  return <><Header landing/><main className="landing">
    <section className="landing-hero">
      <div><h1>Your business.<br/><em>On a phone.</em></h1><p>Describe what you do and turn it into an interactive app preview you can try for free.</p>
      <form className="composer hero-form" action="/chat"><input name="idea" aria-label="Describe your business idea" placeholder="I run a coffee shop and want pickup orders…" maxLength={300} required/><button className="primary">Build my app <span aria-hidden="true">↗</span></button></form>
      <div className="industry-links" aria-label="Industry shortcuts">{Object.keys(categories).map(category => <Link key={category} href={{ pathname: '/chat', query: { category } }}>{category}</Link>)}</div></div>
      <div className="hero-visual" aria-hidden="true"><div className="visual-orbit"/><div className="visual-phone"><div className="notch"/><div className="visual-label">DAYBREAK <span>✦</span></div><div className="visual-cover"><span>FRESHLY BREWED</span><strong>Good mornings<br/>start here.</strong><i className="coffee-art"/></div><div className="visual-item">House latte <b>$4.50</b></div><div className="visual-item">Cold brew <b>$5.00</b></div><div className="visual-cta">Order for pickup →</div></div></div>
    </section>
    <section className="landing-section" id="how"><h2>From idea to preview</h2><div className="landing-grid">
      <article><h3>Describe your business</h3><p>Start with one sentence or pick an industry.</p></article><article><h3>Choose the features</h3><p>Answer a few questions about what your customers should be able to do.</p></article><article><h3>Try your app</h3><p>Create a free account and explore your preview on a phone or desktop.</p></article>
    </div></section>
    <section className="landing-section" id="examples"><h2>Try an example</h2><div className="landing-grid">{examples.map(([key,title,copy]) => <Link className={'example-card ' + key} key={key} href={'/examples/' + key}><div className="example-art" aria-hidden="true"><span>{key === 'coffee' ? '☕' : key === 'roofing' ? '⌂' : '◒'}</span></div><h3>{title} ↗</h3><p>{copy}</p></Link>)}</div></section>
    <section className="landing-section faq" id="faq"><h2>Questions, answered</h2>
      <details><summary>Is my Hawks preview free?</summary><p>Yes. Create an account with your email to open your preview and return to it later.</p></details>
      <details><summary>Do I need to write code?</summary><p>No. The guided builder asks about your business, features and branding.</p></details>
      <details><summary>What can I do in the preview?</summary><p>Try the customer experience, from browsing a menu to filling in a demo quote request or booking. Demo actions stay inside the preview.</p></details>
      <details><summary>Can I come back to a draft?</summary><p>Reopen the builder in the same browser to resume. After signup, log in to reopen your saved preview.</p></details>
    </section>
    <section className="landing-end"><h2>What would you build?</h2><Link className="primary" href="/chat">Start building ↗</Link></section>
  </main><footer className="site-footer"><Link className="brand" href="/">◢ Hawks</Link><Link href="/login">Log in</Link></footer></>;
}
