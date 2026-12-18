'use client';
import MetaConsent from '../meta-consent';
import { trackMetaConversion } from '../meta-pixel';
import { useEffect, useRef, useState } from 'react';
import Icon from '../home/icons';
import { isListedMeetingZone, meetingDateWindow, meetingZoneLabel, meetingZones, validMeetingZone } from '../../lib/meeting-time';

export default function MeetingDialog({ appCode, appName, businessType, onClose }) {
  const dialog = useRef(null);
  const requestId = useRef(null);
  const sending = useRef(false);
  const [state, setState] = useState('idle');
  const [error, setError] = useState('');
  const [emailSent, setEmailSent] = useState(false);
  const [localZone] = useState(() => {
    const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return validMeetingZone(detected) ? detected : 'UTC';
  });
  const [timeZone, setTimeZone] = useState(localZone);
  const [preferredDate, setPreferredDate] = useState('');
  const dateWindow = meetingDateWindow(timeZone);

  const [otherZones] = useState(() => (Intl.supportedValuesOf?.('timeZone') || [])
    .filter(zone => zone !== localZone && !isListedMeetingZone(zone)));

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
        body: JSON.stringify({ ...fields, metaConsent: fields.metaConsent === 'yes', appCode, id: requestId.current }),
      });
      const result = await res.json();
      if (!res.ok || !result.ok) throw new Error(result.message || 'Could not send your meeting request.');
      trackMetaConversion(result.meta);
      setEmailSent(Boolean(result.emailSent));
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
      <p>{emailSent && 'We sent you a confirmation email. '}Our team will follow up shortly to confirm a time.</p>
      <button type="button" className="en-meeting-submit" onClick={() => dialog.current.close()}>Done</button>
    </div> : <form onSubmit={submit} className="en-meeting-form" autoComplete="off">
      <label>Name<input name="name" maxLength={120} required autoFocus/></label>
      <label>Email<input name="email" type="email" maxLength={254} required/></label>
      <div className="en-meeting-when">
        <label>Preferred date<input name="date" type="date" min={dateWindow.min} max={dateWindow.max} value={preferredDate} onChange={event => setPreferredDate(event.target.value)} required/><small>Only dates in the next 7 days are available.</small></label>
        <label>Preferred time<input name="time" type="time" step={60} required/></label>
      </div>
      <label>Time zone
        <select name="timeZone" value={timeZone} onChange={event => { setTimeZone(event.target.value); setPreferredDate(''); }} aria-describedby="en-meeting-zone-hint" required>
          {!isListedMeetingZone(localZone) && <option value={localZone}>{meetingZoneLabel(localZone)} (your device)</option>}
          {meetingZones.map(([group, zones]) => <optgroup key={group} label={group}>
            {zones.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </optgroup>)}
          {otherZones.length > 0 && <optgroup label="Other time zones">
            {otherZones.map(zone => <option key={zone} value={zone}>{meetingZoneLabel(zone)}</option>)}
          </optgroup>}
        </select>
        <small id="en-meeting-zone-hint">Enter the time as it appears in the selected time zone.</small>
      </label>
      <label>Purpose <small>(editable suggestion)</small><input name="purpose" maxLength={120} defaultValue={`I want this app for my ${businessType}.`} required/></label>
      <label>Short message <small>(optional)</small><textarea name="message" rows={3} maxLength={500}/></label>
      <MetaConsent/>
      {error && <p className="en-meeting-error" role="alert">{error}</p>}
      <button className="en-meeting-submit" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send meeting request'}</button>
    </form>}
  </dialog>;
}
