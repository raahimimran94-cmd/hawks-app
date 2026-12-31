'use client';
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import Icon from '../home/icons';
import { brand } from '../home/content';
import MeetingDialog from '../app/meeting';

export default function BuildHelp({ mode, onMode, appCode, appName, businessType }) {
  const dialog = useRef(null);
  useEffect(() => {
    if (mode === 'schedule') return;
    const node = dialog.current;
    if (!node.open) node.showModal();
    return () => { if (node.open) node.close(); };
  }, [mode]);

  if (mode === 'schedule') return <MeetingDialog appCode={appCode || ''} appName={appName} businessType={businessType} onClose={() => onMode(null)}/>;
  const exit = mode === 'exit';
  return <dialog ref={dialog} className={'ch-help' + (exit ? ' ch-help-exit' : '')} aria-labelledby="ch-help-title" aria-describedby={exit ? 'ch-help-description' : undefined} onCancel={() => onMode(null)} onClick={event => { if (event.target === event.currentTarget) { const r = event.currentTarget.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) onMode(null); } }}>
    <button type="button" className="ch-help-close" aria-label="Close dialog" onClick={() => onMode(null)}><Icon name="x" size={16}/></button>
    {exit ? <>
      <span className="ch-help-mark"><Icon name="rocket" size={26}/></span>
      <h2 id="ch-help-title">Your app is taking shape</h2>
      <p id="ch-help-description">Keep building your idea, or talk it through with an app expert.</p>
      <div className="ch-help-actions">
        <button type="button" className="ch-help-continue" autoFocus onClick={() => onMode(null)}>Keep Going <Icon name="arrowRight" size={14}/></button>
        <button type="button" className="ch-help-secondary" onClick={() => onMode('expert')}><Icon name="headset" size={16}/>Talk to an Expert</button>
      </div>
      <p className="ch-help-saved">Your progress is saved in this browser. Come back anytime.</p>
      <Link className="ch-help-leave" href="/">Leave builder</Link>
    </> : <>
      <h2 id="ch-help-title">Talk to an App Expert</h2>
      <p>Get a hand with your idea or the next steps for your app.</p>
      <div className="ch-help-options">
        <a className="ch-help-option" href={brand.phoneHref}><span className="ch-help-icon"><Icon name="phoneCall" size={20}/></span><span><b>Call {brand.phone}</b><small>Talk through your app with our team</small></span><Icon name="chevronRight" size={13}/></a>
        <button type="button" className="ch-help-option" onClick={() => onMode('schedule')}><span className="ch-help-icon"><Icon name="calendar" size={20}/></span><span><b>Schedule a Call</b><small>Choose a time that works for you</small></span><Icon name="chevronRight" size={13}/></button>
      </div>
    </>}
  </dialog>;
}
