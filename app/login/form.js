'use client';
import { useState } from 'react';
export default function LoginForm() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [show, setShow] = useState(false);
  async function submit(event) {
    event.preventDefault();
    setBusy(true); setError('');
    try {
      const res = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))) });
      const out = await res.json();
      if (!res.ok) throw new Error(out.message);
      location.assign(out.url || '/admin');
    } catch (e) { setError(e.message || 'Something went wrong.'); setBusy(false); }
  }
  return <form className="lg-fields" onSubmit={submit}>
    <label>Email<input name="email" type="email" autoComplete="email" placeholder="you@company.com" required maxLength={254}/></label>
    <label>Password<span className="lg-pw"><input name="password" type={show ? 'text' : 'password'} autoComplete="current-password" placeholder="••••••••" required maxLength={128}/><button type="button" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button></span></label>
    {error && <p className="lg-error" role="alert">{error}</p>}
    <button className="lg-submit" disabled={busy}>{busy ? 'Signing in…' : 'Log in →'}</button>
  </form>;
}
