'use client';

import { useState } from 'react';

export default function ExpertLeadStatus({ id, status: initialStatus }) {
  const [status, setStatus] = useState(initialStatus);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function toggle() {
    setBusy(true);
    setError('');
    try {
      const next = status === 'new' ? 'contacted' : 'new';
      const response = await fetch('/api/admin/expert-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: next }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Could not update lead status.');
      setStatus(next);
    } catch (requestError) {
      setError(requestError.message || 'Could not update lead status.');
    } finally {
      setBusy(false);
    }
  }

  return <div className="ad-expert-status">
    <button className={'ad-pill btn ' + (status === 'new' ? 'in-progress' : 'app-built')} disabled={busy} onClick={toggle}>
      {busy ? 'Saving…' : status === 'new' ? '● New' : '✓ Contacted'}
    </button>
    {error && <small role="alert">{error}</small>}
  </div>;
}
