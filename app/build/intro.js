'use client';
import { useEffect, useState } from 'react';
import Icon from '../home/icons';

const steps = [
  ['chat', 'Tell me about your business', 'A few quick taps, no typing marathons'],
  ['layers', 'Watch your app take shape', 'Every answer updates the live preview'],
  ['mobile', 'Install it on your phone', 'Open the link and add it to your home screen'],
];
// Short welcome shown once per browser session before the chat starts.
export default function BuildIntro() {
  const [phase, setPhase] = useState(-1);
  const [gone, setGone] = useState(true);
  useEffect(() => {
    if (sessionStorage.getItem('hh-intro')) return;
    setGone(false);
    const timers = [0, 1, 2, 3].map(i => setTimeout(() => setPhase(i), 350 + i * 750));
    return () => timers.forEach(clearTimeout);
  }, []);
  const close = () => { sessionStorage.setItem('hh-intro', '1'); setGone(true); window.dispatchEvent(new Event('hh-intro')); };
  if (gone) return null;
  return <div className="hi" role="dialog" aria-modal="true" aria-label="Welcome">
    <div className="hi-in">
      <img className="hi-mark" src="/brand/mark-dark.png" alt=""/>
      <p className="hi-hello">Hi, I’m Hawk, your app builder.</p>
      <h1>Your business app, <span>built while you watch.</span></h1>
      <div className="hi-track" style={{ '--n': Math.max(0, phase) }}>
        <i className="hi-line"/>
        {steps.map(([icon, title, sub], n) => <div key={title} className={'hi-step' + (phase >= n ? ' on' : '')}>
          <span><Icon name={icon} size={20}/></span><b>{title}</b><small>{sub}</small>
        </div>)}
      </div>
      <button className={'hi-go' + (phase >= 3 ? ' ready' : '')} onClick={close} autoFocus>Let’s start <Icon name="arrowRight" size={15}/></button>
      <p className="hi-note"><Icon name="clock" size={12}/> About 3 minutes · Free · No code</p>
    </div>
  </div>;
}
