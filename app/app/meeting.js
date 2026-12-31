'use client';
import { useEffect, useRef, useState } from 'react';
import { parsePhoneNumberFromString } from 'libphonenumber-js/max';
import MetaConsent from '../meta-consent';
import { trackMetaConversion } from '../meta-pixel';
import Icon from '../home/icons';
import { meetingDateWindow, validMeetingZone } from '../../lib/meeting-time';
import { callbackSlots } from '../../lib/callback-time';

const calendarDate = date => new Date(date + 'T12:00:00Z');
const dateKey = date => date.toISOString().slice(0,10);
const timeLabel = time => new Intl.DateTimeFormat('en-US', { hour:'numeric', minute:'2-digit', timeZone:'UTC' }).format(new Date('2000-01-01T' + time + ':00Z'));

export default function MeetingDialog({ appCode, appName, businessType, onClose }) {
  const dialog = useRef(null);
  const requestId = useRef(null);
  const sending = useRef(false);
  const [state, setState] = useState('idle');
  const [error, setError] = useState('');
  const [phone, setPhone] = useState('');
  const [immediate, setImmediate] = useState(false);
  const [timeZone] = useState(() => {
    const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return validMeetingZone(detected) ? detected : 'UTC';
  });
  const [now, setNow] = useState(() => new Date());
  const dateWindow = meetingDateWindow(timeZone, now);
  const [date, setDate] = useState(dateWindow.min);
  const [month, setMonth] = useState(() => dateWindow.min.slice(0,7));
  const [time, setTime] = useState('');
  const slots = callbackSlots(date, timeZone, now);
  const first = calendarDate(month + '-01');
  const offset = (first.getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).getUTCDate();
  const zoneLabel = new Intl.DateTimeFormat('en', {timeZone,timeZoneName:'long'}).formatToParts(now).find(p => p.type === 'timeZoneName')?.value || timeZone;
  const chosen = !immediate && slots.includes(time);
  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    const timer = setInterval(() => setNow(new Date()),30000);
    return () => clearInterval(timer);
  }, []);

  function moveMonth(delta) {
    const next = new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+delta,1));
    setMonth(dateKey(next).slice(0,7));
  }
  async function submit(event) {
    event.preventDefault();
    if (sending.current) return;
    setError('');
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const parsed = parsePhoneNumberFromString(phone, {defaultCountry:'US',extract:false});
    if (!parsed?.isValid() || parsed.country !== 'US') { setError('Enter a valid US phone number.'); return; }
    if (!immediate && !callbackSlots(date,timeZone).includes(time)) { setError('Choose an available time.'); return; }
    sending.current = true;
    setState('sending');
    try {
      requestId.current ||= crypto.randomUUID();
      const response = await fetch('/api/meeting', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
        kind:'callback', name:fields.name, phone:parsed.number, immediate, date, time, timeZone,
        purpose:'App consultation: ' + (appName || businessType || 'my business'), appCode:appCode || '',
        metaConsent:fields.metaConsent === 'yes', id:requestId.current,
      })});
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.message || 'Could not request your call.');
      trackMetaConversion(result.meta);
      setState('sent');
    } catch(error) {setError(error.message || 'Please try again.');setState('idle');}
    finally {sending.current=false;}
  }

  return <dialog className="en-meeting en-callback" ref={dialog} onClose={onClose} onCancel={event => {if(sending.current)event.preventDefault();}} aria-labelledby="en-meeting-title">
    <header className="en-meeting-head"><h2 id="en-meeting-title">Schedule a call back</h2><button type="button" className="en-meeting-close" disabled={state === 'sending'} aria-label="Close callback form" onClick={() => dialog.current.close()}><Icon name="x" size={18}/></button></header>
    {state === 'sent' ? <div className="cb-success" role="status"><span className="cb-success-icon"><Icon name="checkCircle" size={30}/></span><h3>Call request received</h3><p>{immediate ? 'Our team will call you as soon as an expert is available.' : 'Our team will call you to confirm your preferred time.'}</p><button className="en-meeting-submit" onClick={() => dialog.current.close()}>Done</button></div> : <form onSubmit={submit} className="cb-form">
      <fieldset disabled={state === 'sending'} className="cb-fields">
        <label className="cb-label" htmlFor="cb-name">Your name</label><input id="cb-name" name="name" autoComplete="name" maxLength={120} placeholder="Full name" required autoFocus/>
        <label className="cb-label" htmlFor="cb-phone">The number our expert should call</label>
        <div className="cb-phone"><span className="cb-country" aria-label="United States country code +1">US <b>+1</b></span><input id="cb-phone" type="tel" autoComplete="tel-national" value={phone} onChange={event=>setPhone(event.target.value)} placeholder="(555) 245-8631" maxLength={40} required/></div>
        <button type="button" className={'cb-now' + (immediate ? ' selected' : '')} aria-pressed={immediate} onClick={()=>{setImmediate(true);setTime('');}}><span className="cb-radio"/><span><b>I'm available right now</b><small>Request a call as soon as an expert is free</small></span><strong>Call me now <Icon name="chevronRight" size={10}/></strong></button>
        <div className="cb-divider"><span>OR PICK A TIME</span></div>
        <div className="cb-picker">
          <section className="cb-calendar" aria-label="Choose a callback date"><div className="cb-month"><b aria-live="polite">{new Intl.DateTimeFormat('en-US',{month:'long',year:'numeric',timeZone:'UTC'}).format(first)}</b><button type="button" disabled={month <= dateWindow.min.slice(0,7)} aria-label="Previous month" onClick={()=>moveMonth(-1)}><Icon name="arrowLeft" size={12}/></button><button type="button" disabled={month >= dateWindow.max.slice(0,7)} aria-label="Next month" onClick={()=>moveMonth(1)}><Icon name="chevronRight" size={12}/></button></div>
            <div className="cb-days">{['Mo','Tu','We','Th','Fr','Sa','Su'].map(d=><span key={d} className="cb-weekday">{d}</span>)}{Array.from({length:offset},(_,i)=><span key={'blank'+i}/>)}{Array.from({length:days},(_,i)=>{const key=month+'-'+String(i+1).padStart(2,'0');return <button type="button" key={key} disabled={key<dateWindow.min || key>dateWindow.max} className={date===key && !immediate ? 'selected' : ''} aria-label={new Intl.DateTimeFormat('en-US',{dateStyle:'full',timeZone:'UTC'}).format(calendarDate(key))} aria-pressed={date===key && !immediate} onClick={()=>{setDate(key);setTime('');setImmediate(false);}}>{i+1}</button>;})}</div>
          </section>
          <section className="cb-times" aria-label="Choose a callback time"><b>{new Intl.DateTimeFormat('en-US',{weekday:'long',month:'short',day:'numeric',timeZone:'UTC'}).format(calendarDate(date))}</b><div className="cb-slots">{slots.map(slot=><button type="button" key={slot} className={time===slot && !immediate ? 'selected' : ''} aria-pressed={time===slot && !immediate} onClick={()=>{setTime(slot);setImmediate(false);}}>{timeLabel(slot)}</button>)}</div>{!slots.length && <p>No more times today. Choose another date or request a call now.</p>}<small>Choose a preferred time in the next 7 days. Our team will confirm availability.</small></section>
        </div>
        <MetaConsent disabled={state === 'sending'}/>
        {error && <p className="en-meeting-error" role="alert">{error}</p>}
        <footer className="cb-footer"><span><Icon name="clock" size={14}/>Times in your time zone: {zoneLabel}</span><button className="en-meeting-submit" disabled={!immediate && !chosen}>{state === 'sending' ? 'Sending?' : immediate ? 'Request a call now' : 'Confirm time'}</button></footer>
      </fieldset>
    </form>}
  </dialog>;
}
