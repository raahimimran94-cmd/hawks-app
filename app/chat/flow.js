'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Icon from '../home/icons';
import GeneratedApp from '../app/generated';
import { COLORS, FEATURES, INDUSTRIES, INTENTS, MAIN_INDUSTRIES, MORE_INDUSTRIES, STYLES, encodeApp, inferIndustry, normalizeApp } from '../../lib/templates';

const KEY = 'hh-chat-v1';
const ORDER = ['industry', 'intent', 'first', 'business', 'email', 'features', 'style', 'building', 'phone', 'done'];
const DIAL = [['+1', '🇺🇸 +1'], ['+44', '🇬🇧 +44'], ['+92', '🇵🇰 +92'], ['+971', '🇦🇪 +971'], ['+966', '🇸🇦 +966'], ['+91', '🇮🇳 +91'], ['+61', '🇦🇺 +61'], ['+49', '🇩🇪 +49'], ['+33', '🇫🇷 +33'], ['+353', '🇮🇪 +353']];
const PROGRESS = {
  industry: [5, 'Identifying your workflow'], intent: [8, 'Identifying your workflow'], first: [12, 'Getting to know you'],
  business: [18, 'Saving your details'], email: [24, 'Saving your details'], features: [40, 'Mapping your app'],
  style: [60, 'Designing your brand'], building: [70, 'Building your app'], phone: [96, 'Almost there'], done: [100, 'Your app is ready'],
};
const hex = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => b.toString(16).padStart(2, '0')).join('');
const fresh = () => ({ id: crypto.randomUUID(), token: hex(24), step: 'industry', a: {}, at: Date.now() });
const LEGACY = { 'Coffee shop': 'coffee', Roofing: 'roofing', Restaurant: 'restaurant', Salon: 'salon' };

function transcript(s) {
  const a = s.a, idx = ORDER.indexOf(s.step), past = k => idx > ORDER.indexOf(k);
  const t = INDUSTRIES[a.industry] || INDUSTRIES.other;
  const m = [{ from: 'bot', welcome: true }];
  const q = text => m.push({ from: 'bot', text, muted: true });
  const bot = text => m.push({ from: 'bot', text });
  const me = text => m.push({ from: 'me', text });
  if (past('industry')) {
    q('Pick an industry below, or just describe your business idea in one line.\nNo tech talk needed — I\'ll understand what you mean and figure out the app from there.');
    me(a.idea || t.emoji + ' ' + t.label);
    bot('Got it. We\'re building:\n**' + (a.idea || t.noun) + '**');
  }
  if (past('intent')) {
    q('One quick question before I build it:\nWhat are you hoping to do with the app?');
    const it = INTENTS.find(([k]) => k === a.intent) || INTENTS[1];
    me(it[1]); bot(it[2]);
  }
  if (past('first')) {
    q('One thing before we go further.\nWhat should I call you?');
    me(a.first || 'Skip for now');
    bot((a.first ? 'Nice to meet you, ' + a.first + '.' : 'No problem.') + '\nLet\'s fine-tune how your app should work.');
    bot('I\'m already mapping how your app should work.');
  }
  if (past('business')) {
    q('What should we call the business?\nI\'ll use it across the splash screen, navigation and key customer touchpoints.');
    me(a.business);
    bot(a.business + '. Got it.\nI\'m now applying proven patterns for successful ' + t.noun + ' apps.');
  }
  if (past('email')) {
    q('Your app is taking shape — time to save the project.');
    me(a.email);
    bot('Thanks. Your project is linked to **' + a.email + '**.');
  }
  if (past('features')) {
    q('What should customers be able to do in ' + a.business + '?');
    me(a.features.map(k => FEATURES[k].label).join(', '));
    bot('Great choices. That\'s ' + (a.features.length + 1) + ' connected screens, all linked together.');
  }
  if (past('style')) {
    q('Last one. Pick a look for ' + a.business + '.');
    me((COLORS.find(([c]) => c === a.color) || COLORS[0])[1] + ' · ' + (STYLES.find(([k]) => k === a.style) || STYLES[0])[1]);
    bot('Beautiful. Building **' + a.business + '** now. This takes a few seconds.');
  }
  if (past('phone')) {
    bot('🎉 **' + a.business + '** is built and ready.');
    q('Last step: what\'s the best mobile number for you?');
    me(a.phone);
    bot('Perfect. Here\'s your app 👇');
  }
  return m;
}

function Rich({ text }) {
  return text.split('\n').map((line, i) => <p key={i}>{line.split(/(\*\*[^*]+\*\*)/).map((part, j) => part.startsWith('**') ? <b key={j}>{part.slice(2, -2)}</b> : part)}</p>);
}

export default function ChatFlow({ seed }) {
  const [s, setS] = useState(null);
  const [shown, setShown] = useState(0);
  const [typing, setTyping] = useState(false);
  const [more, setMore] = useState(false);
  const [input, setInput] = useState('');
  const [picked, setPicked] = useState([]);
  const [look, setLook] = useState({ color: COLORS[0][0], style: 'modern' });
  const [build, setBuild] = useState(0);
  const [dial, setDial] = useState('+1');
  const [error, setError] = useState('');
  const end = useRef(null);

  useEffect(() => {
    let state;
    try { state = JSON.parse(localStorage.getItem(KEY)); } catch {}
    if (!state?.id || !ORDER.includes(state.step)) state = fresh();
    const idea = seed.idea?.trim(), cat = LEGACY[seed.category] || (Object.hasOwn(INDUSTRIES, seed.category) ? seed.category : '');
    if (idea || cat) {
      state = { ...fresh(), step: 'intent', a: idea ? { industry: inferIndustry(idea), idea: idea.slice(0, 300) } : { industry: cat } };
      history.replaceState(null, '', '/chat');
    }
    if (state.step === 'building') state.step = 'style';
    setS(state);
    setShown(transcript(state).length);
  }, [seed]);

  useEffect(() => { if (s) localStorage.setItem(KEY, JSON.stringify(s)); }, [s]);
  const messages = useMemo(() => s ? transcript(s) : [], [s]);

  // Reveal new bot messages one by one with a typing indicator.
  useEffect(() => {
    if (shown >= messages.length) { setTyping(false); return; }
    const next = messages[shown];
    if (next.from === 'me') { setShown(shown + 1); return; }
    setTyping(true);
    const id = setTimeout(() => { setTyping(false); setShown(shown + 1); }, next.muted ? 250 : 750);
    return () => clearTimeout(id);
  }, [shown, messages]);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [shown, typing, s?.step, more, build]);

  // Build animation.
  useEffect(() => {
    if (s?.step !== 'building' || shown < messages.length) return;
    setBuild(0);
    let v = 0;
    const id = setInterval(() => {
      v += 1;
      setBuild(v);
      if (v >= 100) {
        clearInterval(id);
        const code = encodeApp(normalizeApp({ i: s.a.industry, n: s.a.business, f: s.a.features, c: s.a.color, s: s.a.style, d: '', o: s.a.intent }));
        save('style', { ...s.a, code });
        setTimeout(() => setS(st => ({ ...st, step: 'phone', code })), 500);
      }
    }, 70);
    return () => clearInterval(id);
  }, [s?.step, shown, messages.length]);

  if (!s) return <div className="hc-shell"/>;
  const a = s.a;
  const t = INDUSTRIES[a.industry] || INDUSTRIES.other;
  const ready = shown >= messages.length && !typing;
  const [pct, label] = s.step === 'building' ? [Math.round(70 + build * 0.3), build < 100 ? 'Building your app' : 'Your app is ready'] : PROGRESS[s.step];

  function save(step, data) {
    return fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: s.id, token: s.token, step, data }) }).then(r => r.json()).catch(() => ({}));
  }
  function advance(patch, step) {
    const a2 = { ...a, ...patch };
    const next = ORDER[ORDER.indexOf(s.step) + 1];
    save(step || s.step, a2);
    setError(''); setInput('');
    if (next === 'features') setPicked(INDUSTRIES[a2.industry].features);
    setS({ ...s, a: a2, step: next });
  }
  function restart() {
    if (!confirm('Start a new conversation? Your current answers will be cleared.')) return;
    const st = fresh(); setS(st); setShown(0); setMore(false); setInput(''); setError('');
  }

  const code = s.code;
  const preview = normalizeApp({ i: a.industry, n: a.business, f: s.step === 'features' ? picked : a.features, c: s.step === 'style' ? look.color : a.color, s: s.step === 'style' ? look.style : a.style });

  let card = null;
  if (ready) {
    if (s.step === 'industry') card = <div className="hc-card">
      <p className="hc-tag">Quick question</p>
      <div className="hc-q"><p>Pick an industry below, or just describe your business idea in one line.</p><p>No tech talk needed — I&apos;ll understand what you mean and figure out the app from there.</p><p className="hc-gap">You bring the idea. I&apos;ll handle the app. 🚀</p></div>
      <p className="hc-sub">Choose an industry below</p>
      <div className="hc-options">{[...MAIN_INDUSTRIES, ...(more ? MORE_INDUSTRIES : [])].map(k => <button key={k} onClick={() => k === 'other' ? document.getElementById('hc-idea')?.focus() : advance({ industry: k, idea: '' })}><span>{INDUSTRIES[k].emoji} {INDUSTRIES[k].label}</span><Icon name="chevronRight" size={14}/></button>)}
        {!more && <button onClick={() => setMore(true)}><span>➕ More</span><Icon name="chevronRight" size={14}/></button>}</div>
      <form className="hc-describe" onSubmit={e => { e.preventDefault(); const v = input.trim(); if (v.length < 3) return setError('Tell me a little more about the business.'); advance({ industry: inferIndustry(v), idea: v.slice(0, 300) }); }}>
        <span>or describe your business in one line</span>
        <div className="hc-input"><input id="hc-idea" value={input} onChange={e => setInput(e.target.value)} placeholder="e.g. A dance studio in Austin" maxLength={300}/><button disabled={!input.trim()} aria-label="Send"><Icon name="arrowRight" size={16}/></button></div>
      </form>
    </div>;
    if (s.step === 'intent') card = <div className="hc-card"><p className="hc-tag">Quick question</p><div className="hc-q"><p>One quick question before I build it:</p><p>What are you hoping to do with the app?</p></div>
      <div className="hc-options">{INTENTS.map(([k, l]) => <button key={k} onClick={() => advance({ intent: k })}><span>{l}</span><Icon name="chevronRight" size={14}/></button>)}</div></div>;
    if (s.step === 'first') card = <form className="hc-card" onSubmit={e => { e.preventDefault(); if (input.trim()) advance({ first: input.trim().slice(0, 40) }); }}>
      <p className="hc-tag">Question 1 of 4</p><div className="hc-q"><p>One thing before we go further.</p><p>What should I call you?</p></div>
      <div className="hc-input big"><input autoFocus value={input} onChange={e => setInput(e.target.value)} placeholder="Your first name" maxLength={40} autoComplete="given-name"/></div>
      <button className="hc-primary" disabled={!input.trim()}>Continue</button>
      <button type="button" className="hc-skip" onClick={() => advance({ first: '' })}>Skip for now</button></form>;
    if (s.step === 'business') card = <form className="hc-card" onSubmit={e => { e.preventDefault(); if (input.trim()) advance({ business: input.trim().slice(0, 60) }); }}>
      <p className="hc-tag">Quick question</p><div className="hc-q"><p>What should we call the business?</p><p className="hc-muted">I&apos;ll use it across the splash screen, navigation and key customer touchpoints.</p></div>
      <div className="hc-input big"><input autoFocus value={input} onChange={e => setInput(e.target.value)} placeholder="Your business name" maxLength={60} autoComplete="organization"/></div>
      {t.suggestedName && !input && <button type="button" className="hc-suggest" onClick={() => setInput(t.suggestedName)}>Try “{t.suggestedName}”</button>}
      <button className="hc-primary" disabled={!input.trim()}>Continue</button></form>;
    if (s.step === 'email') card = <form className="hc-card" onSubmit={e => { e.preventDefault(); const v = input.trim().toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return setError('Enter a valid email address.'); advance({ email: v }); }}>
      <p className="hc-tag">Question 2 of 4</p><div className="hc-q"><p>Your app is taking shape — time to save the project.</p><p>We&apos;ve already made some important decisions, so let&apos;s make sure your progress stays with you.</p></div>
      <p className="hc-list-h">I&apos;ll email you:</p>
      <ul className="hc-checks">{['Your project', 'Our conversation', 'Your app link', 'Your installation link'].map(x => <li key={x}><Icon name="check" size={16}/>{x}</li>)}</ul>
      <div className="hc-input big"><input autoFocus type="email" value={input} onChange={e => { setInput(e.target.value); setError(''); }} placeholder="you@business.com" autoComplete="email"/></div>
      <button className="hc-primary wide" disabled={!input.trim()}>Continue with email <Icon name="arrowRight" size={15}/></button></form>;
    if (s.step === 'features') card = <div className="hc-card hc-split">
      <div><p className="hc-tag">Question 3 of 4</p><div className="hc-q"><p>What should customers be able to do in {a.business}?</p><p className="hc-muted">I&apos;ve pre-selected what works best for a {t.noun}. Tap to change.</p></div>
        <div className="hc-feats">{[...t.features, ...Object.keys(FEATURES).filter(k => !t.features.includes(k))].map(k => { const on = picked.includes(k); return <button key={k} aria-pressed={on} className={on ? 'on' : ''} onClick={() => setPicked(on ? picked.filter(x => x !== k) : picked.length >= 6 ? picked : [...picked, k])}>
          <span className="hc-fi"><Icon name={FEATURES[k].icon} size={16}/></span><span><b>{FEATURES[k].label}</b><small>{FEATURES[k].hint}</small></span><i>{on && <Icon name="check" size={12} stroke={3}/>}</i></button>; })}</div>
        <button className="hc-primary wide" disabled={!picked.length} onClick={() => advance({ features: picked })}>Continue with {picked.length} feature{picked.length === 1 ? '' : 's'} <Icon name="arrowRight" size={15}/></button></div>
      <MiniPhone cfg={preview}/></div>;
    if (s.step === 'style') card = <div className="hc-card hc-split">
      <div><p className="hc-tag">Question 4 of 4</p><div className="hc-q"><p>Last one. Pick a look for {a.business}.</p><p className="hc-muted">Your colour and style are applied across every screen.</p></div>
        <p className="hc-sub">Brand colour</p>
        <div className="hc-colors">{COLORS.map(([c, n]) => <button key={c} title={n} aria-label={n} aria-pressed={look.color === c} style={{ background: c }} className={look.color === c ? 'on' : ''} onClick={() => setLook(l => ({ ...l, color: c }))}>{look.color === c && <Icon name="check" size={14} stroke={3}/>}</button>)}</div>
        <p className="hc-sub">Style</p>
        <div className="hc-styles">{STYLES.map(([k, n]) => <button key={k} className={'st-' + k + (look.style === k ? ' on' : '')} onClick={() => setLook(l => ({ ...l, style: k }))}><b>Aa</b><span>{n}</span></button>)}</div>
        <button className="hc-primary wide" onClick={() => advance({ color: look.color, style: look.style })}>Build my app <Icon name="sparkles" size={15}/></button></div>
      <MiniPhone cfg={preview}/></div>;
    if (s.step === 'building') {
      const tasks = ['Understanding ' + a.business, 'Designing ' + (a.features.length + 1) + ' screens', 'Applying your brand', ...a.features.slice(0, 3).map(k => 'Building ' + FEATURES[k].label.toLowerCase()), 'Connecting navigation', 'Final checks'];
      card = <div className="hc-card hc-build"><p className="hc-tag">Building your app</p>
        <div className="hc-build-top"><span className="hc-spin" style={{ '--p': build }}><b>{build}%</b></span><div><b>{build < 100 ? 'Designing ' + a.business : a.business + ' is ready'}</b><small>{build < 100 ? 'Hang tight, this only takes a moment' : 'Opening your app…'}</small></div></div>
        <ul>{tasks.map((x, i) => { const at = (i + 1) * (100 / tasks.length); const st = build >= at ? 'done' : build >= at - 100 / tasks.length ? 'doing' : ''; return <li key={x} className={st}><i>{st === 'done' ? <Icon name="check" size={12} stroke={3}/> : st === 'doing' ? <span/> : null}</i>{x}</li>; })}</ul></div>;
    }
    if (s.step === 'phone') card = <form className="hc-card hc-split hc-phone" onSubmit={e => { e.preventDefault(); const digits = input.replace(/[^0-9]/g, ''); if (digits.length < 7 || digits.length > 14) return setError('Enter a valid mobile number.'); const phone = dial + ' ' + input.trim(); const a2 = { ...a, phone }; save('built', { ...a2, code: s.code }).then(r => r?.emailed && setS(st => ({ ...st, emailed: true }))); setInput(''); setError(''); setS({ ...s, a: a2, step: 'done' }); }}>
      <div><p className="hc-tag green">Your app is ready</p><h2>🎉 {a.business} is built</h2>
        <div className="hc-q"><p>Last step: what&apos;s the best mobile number for you?</p><p className="hc-muted">We&apos;ll use it to send your install link and so our team can help you take the app live. No spam, ever.</p></div>
        <div className="hc-input big hc-tel"><select value={dial} onChange={e => setDial(e.target.value)} aria-label="Country code">{DIAL.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select><input autoFocus type="tel" inputMode="tel" value={input} onChange={e => { setInput(e.target.value); setError(''); }} placeholder="Mobile number" autoComplete="tel-national" maxLength={20}/></div>
        <button className="hc-primary wide" disabled={!input.trim()}>Show my app <Icon name="arrowRight" size={15}/></button>
        <p className="hc-lock">🔒 Your number stays private and is only used about your app.</p></div>
      <MiniPhone cfg={normalizeApp({ i: a.industry, n: a.business, f: a.features, c: a.color, s: a.style })}/></form>;
    if (s.step === 'done' && code) card = <div className="hc-card hc-split hc-done">
      <div><p className="hc-tag green">Your app is ready</p><h2>{a.business} is live</h2>
        <p className="hc-muted">Your interactive app is built{a.first ? ', ' + a.first : ''}. Open it, tap through every screen, then install it on your phone.{s.emailed ? <> We&apos;ve also sent the links to <b>{a.email}</b>.</> : <> Bookmark your app link so you can come back to it.</>}</p>
        <div className="hc-done-btns"><Link className="hc-primary wide" href={'/app/' + code}>Open my app <Icon name="arrowRight" size={15}/></Link><Link className="hc-ghost" href={'/app/' + code + '#install'}><Icon name="phone" size={16}/> Install on my phone</Link></div>
        <div className="hc-next"><b>Love it? Take it live.</b><p>Our development team can turn this into the complete product your customers use: backend, payments and App Store launch.</p><a href="/#contact">Speak to an App Engineer →</a></div></div>
      <MiniPhone cfg={normalizeApp({ i: a.industry, n: a.business, f: a.features, c: a.color, s: a.style })}/></div>;
  }

  return <div className="hc-shell">
    <header className="hc-head">
      <Link href="/" className="hc-logo"><img src="/brand/logo-dark.png" alt="Hawk Horizon Digital"/></Link>
      <div className="hc-tools">
        <span className="hc-pct" aria-label={pct + '% complete'}><i style={{ width: pct + '%' }}/><b>{pct}%</b></span>
        <button onClick={restart} aria-label="Start a new conversation" title="Start a new conversation"><Icon name="refresh" size={15}/></button>
        <Link href="/" aria-label="Close"><Icon name="x" size={15}/></Link>
      </div>
    </header>
    <main className="hc-main">
      <div className="hc-col">
        <p className="hc-time">Today at {new Date(s.at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</p>
        {messages.slice(0, shown).map((m, i) => m.welcome ? <div key={i} className="hc-msg bot hc-welcome">
          <p>Tell me what you&apos;re building, and I&apos;ll turn your idea into an interactive mobile app prototype you can install and experience on your phone.</p>
          <p>It only takes 3 simple steps:</p><p>1️⃣ Tell me your idea.</p><p>2️⃣ I design and build the screens.</p><p>3️⃣ You install it and try it on your phone.</p></div>
          : <div key={i} className={'hc-msg ' + m.from + (m.muted ? ' muted' : '')}><Rich text={m.text}/></div>)}
        {typing && <div className="hc-msg bot hc-typing"><span/><span/><span/></div>}
        {card}
        {error && <p className="hc-error" role="alert">{error}</p>}
        <div ref={end} className="hc-end"/>
      </div>
    </main>
    <footer className="hc-foot"><div><div className="hc-foot-row"><b>{label}</b><b>{pct}%</b></div><div className="hc-bar"><i style={{ width: pct + '%' }}/></div></div></footer>
  </div>;
}

function MiniPhone({ cfg }) {
  return <div className="hc-mini" aria-label="Live preview of your app"><div className="hc-mini-frame"><div className="hc-mini-notch"/><div className="hc-mini-screen"><GeneratedApp cfg={cfg} compact/></div></div><small>Live preview</small></div>;
}
