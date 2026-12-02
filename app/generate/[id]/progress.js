'use client';
import { useEffect, useState } from 'react';
export default function Generate({ id }) {
  const [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/preview', {
      method: 'POST', signal: controller.signal, headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action: 'generate' }),
    }).then(async response => {
      if (!response.ok) throw new Error((await response.json()).message);
      location.replace('/preview/' + id);
    }).catch(failure => { if (failure.name !== 'AbortError') setError(failure.message); });
    return () => controller.abort();
  }, [id]);
  return <main className="login-page"><section className="login-panel"><h1>Assembling your preview</h1>{error ? <><p role="alert">{error}</p><button className="primary" onClick={() => location.reload()}>Try again</button></> : <><p role="status">Applying your branding and setting up the features you chose.</p><progress aria-label="Generation in progress"/></>}</section></main>;
}
