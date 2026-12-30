'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
export default function DeleteRecord({ id, type, redirectTo }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function remove() {
    if (busy || !window.confirm('Permanently delete this record? This cannot be undone.')) return;
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/admin/delete', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, type }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Could not delete record.');
      if (redirectTo) router.replace(redirectTo);
      router.refresh();
    } catch (error) {
      setError(error.message || 'Could not delete record.');
      setBusy(false);
    }
  }
  return <span><button type="button" className="ad-btn sm" disabled={busy} onClick={remove}>{busy ? 'Deleting...' : 'Delete'}</button>{error && <small role="alert">{error}</small>}</span>;
}
