'use client';

import { useState } from 'react';

const industries = [
  ['real-estate', 'Real estate'],
  ['salon-beauty', 'Salon, spa & beauty'],
  ['fitness', 'Fitness & wellness'],
  ['restaurant', 'Restaurant & food'],
  ['healthcare', 'Healthcare & clinics'],
  ['ecommerce', 'E-commerce & retail'],
  ['home-services', 'Home services'],
  ['education', 'Education & coaching'],
  ['other', 'Other'],
];

export default function ExpertForm({ initialTopic = '' }) {
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const params = new URLSearchParams(window.location.search);
    data.source_page = document.referrer;
    data.topic = initialTopic || params.get('topic') || '';
    for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content']) {
      data[key] = params.get(key) || '';
    }

    setSending(true);
    setError('');
    try {
      const response = await fetch('/api/expert-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'We could not send your request. Please try again.');
      setSubmitted(true);
      form.reset();
    } catch (submitError) {
      setError(submitError.message || 'Connection issue. Please try again.');
    } finally {
      setSending(false);
    }
  }

  return <>
    {submitted ? <div className="expert-success" role="status" aria-live="polite">
      <span className="expert-success-mark" aria-hidden="true">✓</span>
      <h2>Thanks, we&apos;ve got it.</h2>
      <p>A specialist will review your details and reach out using the contact method you chose. While you wait, you can keep shaping your free preview.</p>
      <div><a className="expert-submit" href="/build">Keep building free</a><a className="expert-secondary" href="/">Back to home</a></div>
    </div> : <>
      <h2 id="expert-form-title">Tell us about your app</h2>
      <p className="expert-form-hint">Takes about 2 minutes. Fields marked optional can be skipped.</p>
      <form className="expert-form" onSubmit={submit}>
        <div className="expert-fields-row">
          <label className="expert-field"><span>Full name</span><input name="name" autoComplete="name" maxLength={120} required/></label>
          <label className="expert-field"><span>Work email</span><input name="email" type="email" autoComplete="email" maxLength={254} required/></label>
        </div>
        <div className="expert-fields-row">
          <label className="expert-field"><span>Phone <small>(optional)</small></span><input name="phone" type="tel" autoComplete="tel" maxLength={40}/></label>
          <label className="expert-field"><span>Company / brand <small>(optional)</small></span><input name="company" autoComplete="organization" maxLength={160}/></label>
        </div>
        <label className="expert-field"><span>Industry</span>
          <select name="industry" defaultValue={industries.some(([value]) => value === initialTopic) ? initialTopic : ''} required>
            <option value="" disabled>Select your industry</option>
            {industries.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
          </select>
        </label>

        <fieldset className="expert-choice">
          <legend>Where are you right now?</legend>
          <div>{[['exploring', 'Just exploring'], ['have-preview', 'I built a free preview'], ['ready-to-build', 'Ready to build'], ['existing-app', 'Improving an existing app']].map(([value, label], index) =>
            <label key={value}><input type="radio" name="stage" value={value} defaultChecked={index === 0} required/><span>{label}</span></label>)}</div>
        </fieldset>

        <label className="expert-field"><span>Preview link <small>(optional)</small></span><input name="preview_url" type="url" maxLength={2048} placeholder="https://hawkhorizon.app/app/…"/></label>
        <div className="expert-fields-row">
          <label className="expert-field"><span>Ideal launch timeline</span>
            <select name="timeline" defaultValue="">
              <option value="">Not sure yet</option><option value="asap">As soon as possible</option><option value="1-3-months">1–3 months</option><option value="3-6-months">3–6 months</option><option value="6-plus-months">6+ months</option>
            </select>
          </label>
          <label className="expert-field"><span>Budget range <small>(optional)</small></span>
            <select name="budget" defaultValue="">
              <option value="">Prefer not to say</option><option value="under-5k">Under $5,000</option><option value="5k-15k">$5,000–$15,000</option><option value="15k-30k">$15,000–$30,000</option><option value="30k-plus">$30,000+</option>
            </select>
          </label>
        </div>
        <label className="expert-field"><span>What should the app do?</span><textarea name="message" maxLength={4000} required placeholder="e.g. Buyers search our listings on a map, save favorites and book viewings. Agents get leads in our CRM."/></label>

        <fieldset className="expert-choice">
          <legend>How should we reach you?</legend>
          <div>{[['email', 'Email'], ['call', 'Phone call'], ['video', 'Video call']].map(([value, label], index) =>
            <label key={value}><input type="radio" name="contact_pref" value={value} defaultChecked={index === 0} required/><span>{label}</span></label>)}</div>
        </fieldset>

        <div className="expert-honeypot" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
        <p className="expert-consent">By submitting, you agree that Hawk Horizon may contact you about this request.</p>
        {error && <p className="expert-error" role="alert">{error}</p>}
        <button className="expert-submit" type="submit" disabled={sending}>{sending ? 'Sending your request…' : 'Send to an App Specialist'} <span aria-hidden="true">→</span></button>
      </form>
    </>}
  </>;
}
