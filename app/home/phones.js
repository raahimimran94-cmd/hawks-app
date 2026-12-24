'use client';
import { useEffect, useRef, useState } from 'react';
import GeneratedApp from '../app/generated';
import { normalizeApp } from '../../lib/templates';

export function Phone({ children, className = '' }) {
  return <div className={'hx-phone ' + className}>
    <span className="hx-btn b1"/><span className="hx-btn b2"/><span className="hx-btn b3"/>
    <div className="hx-screen"><div className="hx-notch"/>{children}</div>
  </div>;
}

// A real generated app, scaled into the 280×566 marketing phone frame.
// It only mounts once the phone is near the viewport, to keep the page light.
export function AppPhone({ industry, color, name = '', detail = [], className = '', eager = false }) {
  const ref = useRef(null);
  const [show, setShow] = useState(eager);
  useEffect(() => {
    if (show || !ref.current) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShow(true); io.disconnect(); } }, { rootMargin: '400px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [show]);
  return <div ref={ref} className="hx-phone-wrap">
    <Phone className={className}>
      <div className="hx-app-fit">{show ? <GeneratedApp key={industry + (color || '') + name + detail.join(',')} cfg={normalizeApp({ i: industry, c: color, n: name, detail })} splash={false} compact/> : <div className="hx-app-skel"/>}</div>
    </Phone>
  </div>;
}

// Six very different businesses for the scroll showcase.
export const showcaseApps = [
  ['Restaurant', 'restaurant'],
  ['Real estate', 'realestate'],
  ['Gym & fitness', 'gym'],
  ['Beauty salon', 'salon'],
  ['Pet shop', 'petshop'],
  ['Banking & finance', 'finance'],
];
