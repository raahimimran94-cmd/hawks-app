'use client';
import { useEffect, useRef, useState } from 'react';
import Icon from '../home/icons';

export default function MeetingDialog({ appCode, appName, contact, onClose }) {
  const dialog = useRef(null);
  const requestId = useRef(null);
  const sending = useRef(false);
  const [state, setState] = useState('idle');
  const [error, setError] = useState('');

  useEffect(() => { dialog.current.showModal(); }, []);

  async function submit(event) {
    event.preventDefault();
    if (sending.current) return;
    sending.current = true;
    setState('sending');
    setError('');
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    try {
      requestId.current ||= crypto.randomUUID();
      const res = await fetch('/api/meeting', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...fields, appCode, id: requestId.current }),
      });
      const result = await res.json();
      if (!res.ok || !result.ok) throw new Error(result.message || 'Could not send your meeting request.');
      setState('sent');
    } catch (error) {
      setError(error.message || 'Could not send your meeting request. Please try again.');
      setState('idle');
    } finally {
      sending.current = false;
    }
  }

  return <dialog className="en-meeting" ref={dialog} onClose={onClose} onCancel={event => { if (sending.current) event.preventDefault(); }} aria-labelledby="en-meeting-title">
    <div className="en-meeting-head">
      <div><h2 id="en-meeting-title">Schedule a meeting</h2><p>{appName}</p></div>
      <button type="button" className="en-meeting-close" aria-label="Close meeting form" disabled={state === 'sending'} onClick={() => dialog.current.close()}><Icon name="x" size={16}/></button>
    </div>
    {state === 'sent' ? <div className="en-meeting-success" role="status">
      <b>Meeting request sent</b>
      <p>Our team will email you to confirm a time.</p>
      <button type="button" className="en-meeting-submit" onClick={() => dialog.current.close()}>Done</button>
    </div> : <form onSubmit={submit} className="en-meeting-form">
      <label>Name<input name="name" autoComplete="name" maxLength={120} defaultValue={contact?.name} required autoFocus/></label>
      <label>Email<input name="email" type="email" autoComplete="email" maxLength={254} defaultValue={contact?.email} required/></label>
      <label>Preferred date<input name="date" type="date" required/></label>
      <label>Purpose<input name="purpose" maxLength={120} required/></label>
      <label>Short message <small>(optional)</small><textarea name="message" rows={3} maxLength={500}/></label>
      {error && <p className="en-meeting-error" role="alert">{error}</p>}
      <button className="en-meeting-submit" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send meeting request'}</button>
    </form>}
  </dialog>;
}
