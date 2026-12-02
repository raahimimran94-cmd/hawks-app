'use client';
import { useEffect } from 'react';
export default function Opened({ id }) {
  useEffect(() => {
    fetch('/api/preview', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, action: 'open' }) }).catch(() => {});
  }, [id]);
  return null;
}
