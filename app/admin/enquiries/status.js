'use client';
import { useState } from 'react';
export default function StatusToggle({ id, status: initial }) {
  const [status, setStatus] = useState(initial);
  const [busy, setBusy] = useState(false);
  async function toggle() {
    const next = status === 'new' ? 'contacted' : 'new';
    setBusy(true);
    const res = await fetch('/api/admin/enquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status: next }) }).catch(() => null);
    if (res?.ok) setStatus(next);
    setBusy(false);
  }
  return <button className={'ad-pill btn ' + (status === 'new' ? 'in-progress' : 'app-built')} disabled={busy} onClick={toggle} title="Click to change">{status === 'new' ? '● New' : '✓ Contacted'}</button>;
}
