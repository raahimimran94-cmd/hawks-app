import Link from 'next/link';
import Header from './header';
import LandingMotion from './landing-motion';
import { categories } from '../lib/model';

const examples = [
  ['coffee','Coffee Shop','☕','Browse a menu and place a demo pickup order.'],
  ['roofing','Roofing','⌂','Explore roofing services and try a quote request.'],
  ['studio','Pottery Studio','◒','Discover workshops and try a class booking.'],
];
const steps = [
  ['Share your idea','Describe your business in one sentence.'],
  ['Choose the features','Tell Hawks what customers should be able to do.'],
  ['Try the experience','Open your preview and explore it on a phone or desktop.'],
  ['Revisit your preview','Sign in again whenever you want to show someone your app.'],
];
const modules = [
  ['Menus and catalogs','Let customers browse what you offer.'],
  ['Pickup orders','Try the journey from item selection to checkout.'],
  ['Appointments','Show how customers could book time with you.'],
  ['Services','Group your offers into clear, browsable screens.'],
  ['Project galleries','Let customers explore examples of your work.'],
  ['Quote requests','Walk through the information you need to estimate a job.'],
];
export default function Home() {
  return <><Header landing/><main className="landing"><LandingMotion/>
    <section className="landing-hero">
      <h1>Give your business idea<br/><em>an app to try.</em></h1>
      <p>Describe your business. Hawks builds a free, interactive preview around what your customers need.</p>
      <form className="composer hero-form" action="/chat"><input name="idea" aria-label="Describe your business idea" placeholder="I run a coffee shop and want pickup orders…" maxLength={300} required/><button className="primary">Build my app <span aria-hidden="true">↗</span></button></form>
      <div className="industry-links" aria-label="Industry shortcuts">{Object.keys(categories).map(category => <Link key={category} href={{ pathname:'/chat', query:{ category } }}>{category}</Link>)}</div>
    </section>
    <section className="landing-section benefits">
      <div className="section-intro"><h2>Make your first preview for free.</h2><p>Choose what goes in it, then try the experience yourself.</p></div>
      <div className="landing-grid benefit-grid"><article><strong>One idea</strong><p>Start with a sentence about your business.</p></article><article><strong>Hands-on</strong><p>Explore menus, booking, or quotes in a working demo.</p></article><article><strong>Made for mobile</strong><p>Open the preview on your phone and try it as a customer.</p></article></div>
    </section>
    <section className="landing-section" id="how"><div className="section-intro"><h2>From idea to preview</h2></div><div className="process-grid">
      {steps.map(([title,copy],index) => <article key={title}><span>Step {index+1}</span><h3>{title}</h3><p>{copy}</p></article>)}
    </div></section>
    <section className="landing-section" id="examples"><div className="section-intro"><h2>See what your app could do.</h2><p>Open any example and try its customer flows.</p></div><div className="landing-grid">{examples.map(([key,title,icon,copy]) => <Link className={'example-card '+key} key={key} href={'/examples/'+key}><div className="example-art" aria-hidden="true"><div className="desk-demo"><div className="notch"/><b>{title}</b><i>{icon}</i><small>Explore →</small></div></div><h3>{title} ↗</h3><p>{copy}</p></Link>)}</div></section>
    <section className="landing-section modules"><div className="section-intro"><h2>Build around what customers do.</h2><p>Pick the features that fit your business when you chat with Hawks.</p></div><div className="landing-grid module-grid">{modules.map(([title,copy]) => <article key={title}><h3>{title}</h3><p>{copy}</p></article>)}</div></section>
    <section className="landing-section faq" id="faq"><h2>Questions, answered</h2>
      <details><summary>Is my Hawks preview free?</summary><p>Yes. Create an account with your email to open your preview and return to it later.</p></details>
      <details><summary>Do I need to write code?</summary><p>No. The guided builder asks about your business, features and branding.</p></details>
      <details><summary>What can I do in the preview?</summary><p>Try the customer experience, from browsing a menu to filling in a demo quote request or booking. Demo actions stay inside the preview.</p></details>
      <details><summary>Can I come back to a draft?</summary><p>Reopen the builder in the same browser to resume. After signup, log in to reopen your saved preview.</p></details>
      <details><summary>Can I try it on my phone?</summary><p>Yes. Open Hawks in your mobile browser and log in to load your saved preview.</p></details>
    </section>
    <section className="landing-end"><h2>Ready to see your idea in action?</h2><Link className="primary" href="/chat">Build my app ↗</Link></section>
  </main><footer className="site-footer"><Link className="brand" href="/">◢ Hawks</Link><Link href="/login">Log in</Link></footer></>;
}
