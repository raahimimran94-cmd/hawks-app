'use client';
import { useEffect, useState } from 'react';
import Icon from '../home/icons';

const steps = [
  ['chat', 'Answer a few quick questions', 'so I really understand your brand'],
  ['phone', "I'll design a real mobile app for you", 'built for your business, in minutes'],
  ['download', 'Install it on your phone', "one tap and it's on your home screen, no app store needed"],
];
export default function BuildIntro() {
  const [active, setActive] = useState(0);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    if (sessionStorage.getItem('hawks-intro')) { setGone(true); return; }
    const timers = [setTimeout(() => setActive(1), 1500), setTimeout(() => setActive(2), 3000), setTimeout(() => { setGone(true); sessionStorage.setItem('hawks-intro', '1'); }, 4600)];
    return () => timers.forEach(clearTimeout);
  }, []);
  if (gone) return null;
  return <div className="hc-intro" onClick={() => setGone(true)} role="dialog" aria-label="How it works">
    <div className="hc-intro-in">
      <p className="hc-kicker"><Icon name="sparkles" size={15}/> LET&apos;S BUILD YOUR APP</p>
      <h1>It&apos;s just 3 simple steps</h1>
      <ol>{steps.map(([icon, title, sub], i) => <li key={title} className={i === active ? 'on' : ''}>
        <span className="hc-ic"><Icon name={icon} size={22}/></span>
        <div><small>STEP {i + 1}</small><b>{title}</b><p>{sub}</p></div>
      </li>)}</ol>
    </div>
  </div>;
}
