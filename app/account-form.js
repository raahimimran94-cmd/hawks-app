'use client';
import { useState } from 'react';

export default function AccountForm({ signup = false }) {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError('');
    try {
      const response = await fetch(signup ? '/api/signup' : '/api/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message);
      if (result.url) location.assign(result.url);
      else setNotice(result.message);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }
  if (notice) return <p role="status">{notice} <a href="/login">Log in</a></p>;
  return <form className="account-form" onSubmit={submit}>
    {signup && <label>Your name<input name="name" autoComplete="name" maxLength={80} required/></label>}
    <label>Email<input name="email" type="email" autoComplete="email" maxLength={254} required/></label>
    <label>Password<input name="password" type="password" autoComplete={signup ? 'new-password' : 'current-password'} minLength={signup ? 10 : undefined} maxLength={128} required/></label>
    {signup && <small>Use at least 10 characters. Hawks saves your answers with your preview.</small>}
    {error && <p className="error" role="alert">{error}</p>}
    <button className="primary" disabled={busy}>{busy ? 'Please wait…' : signup ? 'Create my free account →' : 'Log in →'}</button>
    {signup && <a href="/login">Already have an account? Log in</a>}
  </form>;
}
