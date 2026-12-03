'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import QRCode from 'qrcode';
import Icon from '../home/icons';
import GeneratedApp from '../app/generated';
import {
  ARCHETYPES, COLORS, FEATURES, GROUPS, INDUSTRIES, INTENTS, POPULAR, STYLES,
  encodeApp, featureLabel, inferIndustry, normalizeApp, recommended, resolveIndustry,
} from '../../lib/templates';

const KEY = 'hh-build-v2';
const ORDER = ['industry', 'confirm', 'intent', 'first', 'business', 'email', 'features', 'style', 'building', 'phone', 'done'];
const PROGRESS = {
  industry: [5, 'Identifying your business'], confirm: [8, 'Identifying your business'], intent: [10, 'Understanding your goals'],
  first: [14, 'Getting to know you'], business: [20, 'Naming your app'], email: [28, 'Saving your project'],
  features: [42, 'Mapping your screens'], style: [60, 'Designing your brand'], building: [70, 'Building your app'],
  phone: [96, 'Almost there'], done: [100, 'Your app is ready'],
};
const DIAL = [['+1', '🇺🇸 +1'], ['+44', '🇬🇧 +44'], ['+92', '🇵🇰 +92'], ['+971', '🇦🇪 +971'], ['+966', '🇸🇦 +966'], ['+91', '🇮🇳 +91'], ['+61', '🇦🇺 +61'], ['+49', '🇩🇪 +49'], ['+33', '🇫🇷 +33'], ['+353', '🇮🇪 +353']];
const hex = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => b.toString(16).padStart(2, '0')).join('');
const fresh = () => ({ id: crypto.randomUUID(), token: hex(24), step: 'industry', a: {}, at: Date.now() });
const LEGACY = { 'Coffee shop': 'coffee', Roofing: 'roofing', Restaurant: 'restaurant', Salon: 'salon' };
const after = (s, k) => ORDER.indexOf(s.step) > ORDER.indexOf(k);
const colorName = c => (COLORS.find(([x]) => x === c) || [c, 'Custom colour'])[1];

function transcript(s) {
  const a = s.a;
  const t = INDUSTRIES[a.industry] || INDUSTRIES.other;
  const m = [{ from: 'bot', welcome: true }];
  const q = text => m.push({ from: 'bot', text, muted: true });
  const bot = text => m.push({ from: 'bot', text });
  const me = text => m.push({ from: 'me', text });
  if (after(s, 'industry')) {
    q('What kind of business is it? Pick an industry or describe it in one line.');
    me(a.idea || t.emoji + ' ' + t.label);
    if (!a.inferred) bot('Great choice. I\'ll use the **' + ARCHETYPES[t.arch].label + '** design family, built for ' + t.noun + 's.');
  }
  if (a.inferred && after(s, 'confirm')) {
    q('Sounds like a **' + t.label + '**. Shall I design it as one?');
    me('✓ Yes, that\'s right');
    bot('Perfect. I\'ll use the **' + ARCHETYPES[t.arch].label + '** design family, built for ' + t.noun + 's.');
  }
  if (after(s, 'intent')) {
    q('What are you hoping to do with the app?');
    const it = INTENTS.find(([k]) => k === a.intent) || INTENTS[1];
    me(it[1]); bot(it[2]);
  }
  if (after(s, 'first')) {
    q('What should I call you?');
    me(a.first || 'Skip for now');
    bot(a.first ? 'Nice to meet you, ' + a.first + '. 👋' : 'No problem.');
  }
  if (after(s, 'business')) {
    q('What\'s the business called?');
    me(a.business);
    bot('**' + a.business + '**, love it. Your name is now on the splash screen and header →');
  }
  if (after(s, 'email')) {
    q('Let\'s save your project.');
    me(a.email);
    bot('Saved. Your project is linked to **' + a.email + '**.');
  }
  if (after(s, 'features')) {
    q('What should customers be able to do?');
    me(a.features.map(k => featureLabel(a.industry, k)).join(', '));
    bot('Done. That\'s ' + (a.features.length + 1) + ' connected screens, all linked together.');
  }
  if (after(s, 'style')) {
    q('Pick a look for ' + a.business + '.');
    me(colorName(a.color) + ' · ' + (STYLES.find(([k]) => k === a.style) || STYLES[0])[1]);
    bot('Beautiful. Building **' + a.business + '** now →');
  }
  if (after(s, 'phone')) {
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

function buildLog(s, build) {
  const a = s.a, t = INDUSTRIES[a.industry];
  if (!t) return [];
  const log = [['sparkles', 'Selected the ' + ARCHETYPES[t.arch].label + ' design family'], ['layers', 'Loaded ' + t.label + ' screens and content']];
  if (a.business) log.push(['user', 'Named the app “' + a.business + '”']);
  if (a.email) log.push(['check', 'Project saved']);
  const feats = s.step === 'features' ? null : a.features;
  (feats || []).forEach(k => log.push([FEATURES[k].icon, 'Added ' + featureLabel(a.industry, k)]));
  if (a.color) log.push(['palette', 'Applied ' + colorName(a.color) + ' branding']);
  if (s.step === 'building') {
    const tasks = ['Generating ' + ((a.features?.length || 3) + 1) + ' screens', 'Connecting navigation', 'Optimising for iPhone & Android', 'Making it installable'];
    tasks.forEach((x, i) => { if (build > (i + 1) * 22) log.push(['check', x]); });
  }
  if (after(s, 'building')) log.push(['download', 'Ready to install']);
  return log;
}

export default function BuildFlow({ seed }) {
  const [s, setS] = useState(null);
  const [shown, setShown] = useState(0);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState('');
  const [search, setSearch] = useState('');
  const [openGroup, setOpenGroup] = useState(null);
  const [picked, setPicked] = useState([]);
  const [look, setLook] = useState({ color: '#0b73b9', style: 'modern', mood: 'rec' });
  const [build, setBuild] = useState(0);
  const [dial, setDial] = useState('+1');
  const [error, setError] = useState('');
  const [sheet, setSheet] = useState(false);
  const [qr, setQr] = useState('');
  const end = useRef(null);
  const [pre, setPre] = useState(0);
  // Show the preloader whenever the preview first appears, the industry changes or the mobile preview opens.
  const industryKey = s?.a?.industry;
  useEffect(() => { if (industryKey) setPre(p => p + 1); }, [industryKey]);
  useEffect(() => { if (sheet) setPre(p => p + 1); }, [sheet]);

  // Restore or start a session; seed from the homepage (?idea= or ?category=).
  useEffect(() => {
    let state;
    try { state = JSON.parse(localStorage.getItem(KEY)); } catch {}
    if (!state?.id || !ORDER.includes(state.step)) state = fresh();
    const idea = seed.idea?.trim();
    const catRaw = LEGACY[seed.category] || seed.category;
    const cat = catRaw && resolveIndustry(catRaw) !== 'other' ? resolveIndustry(catRaw) : '';
    if (idea || cat) {
      const id = state.id, token = state.token;
      state = { ...fresh(), id, token, step: idea ? 'confirm' : 'intent', a: idea ? { industry: inferIndustry(idea), idea: idea.slice(0, 300), inferred: true } : { industry: cat } };
      history.replaceState(null, '', '/build');
    }
    if (state.step === 'building') state.step = 'style';
    setS(state);
    setShown(transcript(state).length);
  }, [seed]);

  useEffect(() => { if (s) localStorage.setItem(KEY, JSON.stringify(s)); }, [s]);

  // Visitor tracking: one 'visit' per session, then a heartbeat while the tab is open.
  useEffect(() => {
    if (!s?.id) return;
    const send = (step, data = {}) => fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: s.id, token: s.token, step, data }) }).catch(() => {});
    send('visit');
    const id = setInterval(() => { if (document.visibilityState === 'visible') send('ping'); }, 30000);
    return () => clearInterval(id);
  }, [s?.id]);

  const messages = useMemo(() => s ? transcript(s) : [], [s]);
  useEffect(() => {
    if (shown >= messages.length) { setTyping(false); return; }
    const next = messages[shown];
    if (next.from === 'me') { setShown(shown + 1); return; }
    setTyping(true);
    const id = setTimeout(() => { setTyping(false); setShown(shown + 1); }, next.muted ? 280 : 750);
    return () => clearTimeout(id);
  }, [shown, messages]);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [shown, typing, s?.step, openGroup]);

  // Building animation.
  useEffect(() => {
    if (s?.step !== 'building' || shown < messages.length) return;
    setBuild(0);
    let v = 0;
    const id = setInterval(() => {
      v += 1;
      setBuild(v);
      if (v >= 100) {
        clearInterval(id);
        const code = encodeApp(normalizeApp({ i: s.a.industry, n: s.a.business, f: s.a.features, c: s.a.color, s: s.a.style, o: s.a.intent }));
        save('style', { ...s.a, code });
        setTimeout(() => setS(st => ({ ...st, step: 'phone', code })), 500);
      }
    }, 80);
    return () => clearInterval(id);
  }, [s?.step, shown, messages.length]);

  useEffect(() => {
    if (!s?.code) return;
    QRCode.toDataURL(location.origin + '/app/' + s.code, { margin: 1, width: 300, color: { dark: '#0f172a', light: '#ffffff' } }).then(setQr);
  }, [s?.code]);

  if (!s) return <div className="bd"/>;
  const a = s.a;
  const t = INDUSTRIES[a.industry] || INDUSTRIES.other;
  const ready = shown >= messages.length && !typing;
  const [pct, label] = s.step === 'building' ? [Math.round(70 + build * 0.26), 'Building your app'] : PROGRESS[s.step];
  const split = ORDER.indexOf(s.step) >= ORDER.indexOf('intent') || (s.step === 'confirm');

  function save(step, data) {
    return fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: s.id, token: s.token, step, data }) }).then(r => r.json()).catch(() => ({}));
  }
  function go(step, patch = {}, saveAs) {
    const a2 = { ...a, ...patch };
    if (saveAs) save(saveAs, a2);
    setError(''); setInput('');
    if (step === 'features') setPicked(a2.features?.length ? a2.features : recommended(a2.industry));
    if (step === 'style') setLook({ mood: 'rec', hex: undefined, color: a2.color || INDUSTRIES[a2.industry].color, style: a2.style || (ARCHETYPES[INDUSTRIES[a2.industry].arch].dark ? 'dark' : 'modern') });
    setS({ ...s, a: a2, step });
  }
  const chooseIndustry = key => go('intent', { industry: key, idea: '', inferred: false }, 'industry');
  function restart() {
    if (!confirm('Start a new app? Your current answers will be cleared.')) return;
    const st = { ...fresh(), id: s.id, token: s.token };
    setS(st); setShown(0); setInput(''); setError(''); setSearch(''); setOpenGroup(null);
  }

  // Live preview config for the studio.
  const ind = resolveIndustry(a.industry);
  const previewCfg = normalizeApp({
    i: ind, n: a.business || t.name || 'Your Business',
    f: s.step === 'features' ? picked : a.features?.length ? a.features : recommended(ind),
    c: s.step === 'style' ? look.color : a.color || t.color,
    s: s.step === 'style' ? look.style : a.style,
  });
  const log = buildLog(s, build);

  const q = (tag, lines) => <><p className="bd-tag">{tag}</p><div className="bd-q">{lines.map((l, i) => <p key={i} className={i ? 'muted' : ''}>{l}</p>)}</div></>;
  const matches = search.trim() ? Object.entries(INDUSTRIES).filter(([k, v]) => !v.hidden && (v.label + ' ' + v.noun).toLowerCase().includes(search.trim().toLowerCase())).map(([k]) => k) : null;
  const chip = k => <button key={k} className="bd-chip" onClick={() => chooseIndustry(k)}><span>{INDUSTRIES[k].emoji}</span>{INDUSTRIES[k].label}</button>;

  let card = null;
  if (ready) {
    if (s.step === 'industry') card = <div className="bd-card">
      {q('Quick question', ['What kind of business is it?', 'Pick an industry or describe it in one line. I\'ll only suggest features that make sense for it.'])}
      <div className="bd-search"><Icon name="search" size={16}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search 50 industries… e.g. bakery, law firm, hotel" aria-label="Search industries"/></div>
      {matches ? <div className="bd-chips">{matches.map(chip)}{!matches.length && <p className="bd-none">No match. Describe it below and I&apos;ll figure it out.</p>}</div> : <>
        <p className="bd-sub">Popular</p>
        <div className="bd-chips">{POPULAR.map(chip)}</div>
        <p className="bd-sub">All industries</p>
        <div className="bd-groups">{GROUPS.map(([g, keys]) => <div key={g} className={'bd-group' + (openGroup === g ? ' open' : '')}>
          <button onClick={() => setOpenGroup(openGroup === g ? null : g)}><span>{INDUSTRIES[keys[0]].emoji} {g}</span><small>{keys.length}</small><Icon name="chevronDown" size={16}/></button>
          {openGroup === g && <div className="bd-chips">{keys.map(chip)}</div>}
        </div>)}</div>
      </>}
      <form className="bd-describe" onSubmit={e => { e.preventDefault(); const v = input.trim(); if (v.length < 3) return setError('Tell me a little more about the business.'); go('confirm', { industry: inferIndustry(v), idea: v.slice(0, 300), inferred: true }, 'industry'); }}>
        <span>or describe your business in one line</span>
        <div className="bd-input"><input value={input} onChange={e => setInput(e.target.value)} placeholder="e.g. A Thai restaurant with delivery in Austin" maxLength={300}/><button disabled={!input.trim()} aria-label="Send"><Icon name="arrowRight" size={16}/></button></div>
      </form>
    </div>;
    if (s.step === 'confirm') card = <div className="bd-card">
      {q('Quick check', [<>Sounds like a <b>{t.emoji} {t.label}</b>. Shall I design it as one?</>, 'I\'ll use the ' + ARCHETYPES[t.arch].label + ' design family with ' + t.f.slice(0, 3).map(k => featureLabel(a.industry, k).toLowerCase()).join(', ') + ' and more.'])}
      <div className="bd-options">
        <button onClick={() => go('intent', {}, 'industry')}><span>✓ Yes, that&apos;s right</span><Icon name="chevronRight" size={14}/></button>
        <button onClick={() => go('industry', { industry: '', inferred: false })}><span>↺ Choose a different industry</span><Icon name="chevronRight" size={14}/></button>
      </div>
    </div>;
    if (s.step === 'intent') card = <div className="bd-card">{q('Quick question', ['What are you hoping to do with the app?'])}
      <div className="bd-options">{INTENTS.map(([k, l]) => <button key={k} onClick={() => go('first', { intent: k }, 'intent')}><span>{l}</span><Icon name="chevronRight" size={14}/></button>)}</div></div>;
    if (s.step === 'first') card = <form className="bd-card" onSubmit={e => { e.preventDefault(); if (input.trim()) go('business', { first: input.trim().slice(0, 40) }, 'first'); }}>
      {q('Question 1 of 4', ['One thing before we go further.', 'What should I call you?'])}
      <div className="bd-input big"><input autoFocus value={input} onChange={e => setInput(e.target.value)} placeholder="Your first name" maxLength={40} autoComplete="given-name"/></div>
      <button className="bd-primary" disabled={!input.trim()}>Continue</button>
      <button type="button" className="bd-skip" onClick={() => go('business', { first: '' }, 'first')}>Skip for now</button></form>;
    if (s.step === 'business') card = <form className="bd-card" onSubmit={e => { e.preventDefault(); if (input.trim()) go('email', { business: input.trim().slice(0, 60) }, 'business'); }}>
      {q('Quick question', ['What\'s the business called?', 'I\'ll put it on the splash screen, header and key customer screens.'])}
      <div className="bd-input big"><input autoFocus value={input} onChange={e => setInput(e.target.value)} placeholder="Your business name" maxLength={60} autoComplete="organization"/></div>
      {t.name && !input && <button type="button" className="bd-suggest" onClick={() => setInput(t.name)}>Try “{t.name}”</button>}
      <button className="bd-primary" disabled={!input.trim()}>Continue</button></form>;
    if (s.step === 'email') card = <form className="bd-card" onSubmit={e => { e.preventDefault(); const v = input.trim().toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return setError('Enter a valid email address.'); go('features', { email: v }, 'email'); }}>
      {q('Question 2 of 4', ['Your app is taking shape — let\'s save the project.', 'We\'ve already made some important decisions, so let\'s keep your progress safe.'])}
      <ul className="bd-checks">{['Your project', 'Our conversation', 'Your app link', 'Your design choices'].map(x => <li key={x}><Icon name="check" size={16}/>{x}</li>)}</ul>
      <div className="bd-input big"><input autoFocus type="email" value={input} onChange={e => { setInput(e.target.value); setError(''); }} placeholder="you@business.com" autoComplete="email"/></div>
      <button className="bd-primary wide" disabled={!input.trim()}>Save &amp; continue <Icon name="arrowRight" size={15}/></button></form>;
    if (s.step === 'features') card = <div className="bd-card">
      {q('Question 3 of 4', ['What should customers be able to do in ' + a.business + '?', 'These are the screens that work best for a ' + t.noun + '. I\'ve pre-selected the essentials.'])}
      <div className="bd-feats">{t.f.map(k => { const on = picked.includes(k); return <button key={k} aria-pressed={on} className={on ? 'on' : ''} onClick={() => setPicked(on ? picked.filter(x => x !== k) : picked.length >= 6 ? picked : [...picked, k])}>
        <span className="bd-fi"><Icon name={FEATURES[k].icon} size={16}/></span><span><b>{featureLabel(a.industry, k)}</b><small>{FEATURES[k].hint}</small></span><i>{on && <Icon name="check" size={12} stroke={3}/>}</i></button>; })}</div>
      <button className="bd-primary wide" disabled={!picked.length} onClick={() => go('style', { features: picked }, 'features')}>Continue with {picked.length} feature{picked.length === 1 ? '' : 's'} <Icon name="arrowRight" size={15}/></button></div>;
    if (s.step === 'style') {
      const moods = paletteMoods(t.color);
      const mood = moods.find(m => m[0] === look.mood) || moods[0];
      const hexOk = /^#[0-9a-f]{6}$/i.test(look.hex ?? look.color);
      const contrast = contrastWhite(look.color);
      card = <div className="bd-card">
        {q('Question 4 of 4', ['Last one. Pick a look for ' + a.business + '.', 'Watch the preview update as you choose.'])}
        <p className="bd-sub">Colour mood</p>
        <div className="bd-moods">{moods.map(([k, label, list]) => <button key={k} className={mood[0] === k ? 'on' : ''} onClick={() => setLook(l => ({ ...l, mood: k }))}>
          <span>{list.slice(0, 4).map(([c]) => <i key={c} style={{ background: c }}/>)}</span>{label}</button>)}</div>
        <div className="bd-colors big">{mood[2].map(([c, n]) => <button key={c + n} title={n + ' · ' + c} aria-label={n} aria-pressed={look.color === c} style={{ background: c }} className={look.color.toLowerCase() === c.toLowerCase() ? 'on' : ''} onClick={() => setLook(l => ({ ...l, color: c, hex: c }))}>{look.color.toLowerCase() === c.toLowerCase() && <Icon name="check" size={14}/>}<small>{n}</small></button>)}</div>
        <div className="bd-customrow">
          <label className="bd-custom" title="Pick any colour"><input type="color" value={look.color} onChange={e => setLook(l => ({ ...l, color: e.target.value, hex: e.target.value }))}/><Icon name="palette" size={16}/></label>
          <div className={'bd-hex' + (hexOk ? '' : ' bad')}><span>#</span><input value={(look.hex ?? look.color).replace('#', '')} maxLength={6} aria-label="Custom hex colour" onChange={e => { const v = '#' + e.target.value.replace(/[^0-9a-f]/gi, '').slice(0, 6); setLook(l => /^#[0-9a-f]{6}$/i.test(v) ? { ...l, hex: v, color: v.toLowerCase() } : { ...l, hex: v }); }}/></div>
          <span className={'bd-contrast ' + (contrast >= 4.5 ? 'ok' : contrast >= 3 ? 'mid' : 'low')} title="How readable white text is on this colour">{contrast >= 4.5 ? 'Great contrast' : contrast >= 3 ? 'OK for buttons' : 'Low contrast'}</span>
        </div>
        <div className="bd-scale" aria-label="Your colour scale">{shades(look.color).map((c, i) => <i key={i} style={{ background: c }}/>)}</div>
        <p className="bd-sub">Style</p>
        <div className="bd-styles">{STYLES.map(([k, n]) => <button key={k} className={'st-' + k + (look.style === k ? ' on' : '')} onClick={() => setLook(l => ({ ...l, style: k }))}><b>Aa</b><span>{n}</span></button>)}</div>
        <button className="bd-primary wide" disabled={!/^#[0-9a-f]{6}$/i.test(look.color)} onClick={() => go('building', { color: look.color, style: look.style }, 'style')}>Build my app <Icon name="sparkles" size={15}/></button></div>;
    }
    if (s.step === 'building') card = <div className="bd-card bd-buildcard"><p className="bd-tag">Building your app</p>
      <div className="bd-build-top"><span className="bd-spin" style={{ '--p': build }}><b>{build}%</b></span><div><b>{build < 100 ? 'Designing ' + a.business : a.business + ' is ready'}</b><small>Watch it come together on the right →</small></div></div></div>;
    if (s.step === 'phone') card = <form className="bd-card" onSubmit={e => { e.preventDefault(); const digits = input.replace(/[^0-9]/g, ''); if (digits.length < 7 || digits.length > 14) return setError('Enter a valid mobile number.'); const phone = dial + ' ' + input.trim(); const a2 = { ...a, phone }; save('built', { ...a2, code: s.code }); setInput(''); setError(''); setS({ ...s, a: a2, step: 'done' }); }}>
      <p className="bd-tag green">Your app is ready</p><h2 className="bd-h2">🎉 {a.business} is built</h2>
      <div className="bd-q"><p>Last step: what&apos;s the best mobile number for you?</p><p className="muted">Our team will use it to help you take your app live. No spam, ever.</p></div>
      <div className="bd-input big bd-tel"><select value={dial} onChange={e => setDial(e.target.value)} aria-label="Country code">{DIAL.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select><input autoFocus type="tel" inputMode="tel" value={input} onChange={e => { setInput(e.target.value); setError(''); }} placeholder="Mobile number" autoComplete="tel-national" maxLength={20}/></div>
      <button className="bd-primary wide" disabled={!input.trim()}>Show my app <Icon name="arrowRight" size={15}/></button>
      <p className="bd-lock">🔒 Your number stays private and is only used about your app.</p></form>;
    if (s.step === 'done' && s.code) card = <div className="bd-card bd-done">
      <p className="bd-tag green">Your app is ready</p><h2 className="bd-h2">{a.business} is live</h2>
      <p className="muted">Your interactive app is built{a.first ? ', ' + a.first : ''}. Tap through every screen, then install it on your phone. Bookmark your app link so you can come back anytime.</p>
      <div className="bd-done-btns"><Link className="bd-primary wide" href={'/app/' + s.code}>Open my app <Icon name="arrowRight" size={15}/></Link><Link className="bd-ghost" href={'/app/' + s.code + '#install'}><Icon name="phone" size={16}/> Install on my phone</Link></div>
      <div className="bd-next"><b>Love it? Take it live.</b><p>Our development team can turn this into the complete product your customers use: backend, payments and App Store launch.</p><a href="/#contact">Speak to an App Engineer →</a></div></div>;
  }

  const studioStatus = s.step === 'building' ? 'Building ' + build + '%' : s.step === 'done' || s.step === 'phone' ? 'Ready' : 'Live preview';
  const studio = <section className={'bd-studio' + (s.step === 'building' ? ' is-building' : '') + (s.step === 'done' ? ' is-done' : '')} aria-label="Live app preview">
    <div className="bd-studio-top">
      <div className="bd-studio-title"><span className="bd-dot"/><b>{previewCfg.n}</b><small>{t.label} · {ARCHETYPES[t.arch].label}</small></div>
      <div className="bd-studio-actions"><span className={'bd-status' + (s.step === 'building' ? ' busy' : '')}>{studioStatus}</span>
        {s.code && <Link className="bd-mini-btn" href={'/app/' + s.code} target="_blank">Open full screen ↗</Link>}
        <button className="bd-mini-btn mobile-only" onClick={() => setSheet(false)} aria-label="Close preview"><Icon name="x" size={14}/></button></div>
    </div>
    <div className="bd-studio-body">
      <div className="bd-stage">
        <div className="bd-phone"><div className="bd-notch"/><div className="bd-screen"><GeneratedApp key={a.industry + previewCfg.s} cfg={previewCfg} splash={false}/>
          {pre > 0 && <Preloader key={pre} color={previewCfg.c} name={previewCfg.n} label={t.label} dark={previewCfg.s === 'dark'}/>}
          {s.step === 'building' && <div className="bd-scan" style={{ '--p': build }}><i/></div>}</div></div>
      </div>
      <aside className="bd-log">
        <p className="bd-log-h">Build log</p>
        <ol>{log.map(([ic, text], i) => <li key={i} style={{ animationDelay: (i * 40) + 'ms' }}><span><Icon name={ic} size={13}/></span>{text}</li>)}
          {s.step === 'building' && build < 100 && <li className="busy"><span><i/></span>Working…</li>}</ol>
        {s.step === 'done' && qr && <div className="bd-qr"><img src={qr} alt="QR code to open the app on your phone"/><p><b>Scan to install</b>Open on your phone, then Share → Add to Home Screen.</p></div>}
      </aside>
    </div>
  </section>;

  return <div className={'bd' + (split ? ' split' : '')}>
    <header className="bd-head">
      <Link href="/" className="bd-logo"><img src="/brand/logo-dark.png" alt="Hawk Horizon Apps"/></Link>
      <div className="bd-tools">
        <span className="bd-pct" aria-label={pct + '% complete'}><i style={{ width: pct + '%' }}/><b>{pct}%</b></span>
        <button onClick={restart} aria-label="Start a new app" title="Start a new app"><Icon name="refresh" size={15}/></button>
        <Link href="/" aria-label="Close"><Icon name="x" size={15}/></Link>
      </div>
    </header>
    <div className="bd-body">
      <main className="bd-chat">
        <div className="bd-col">
          <p className="bd-time">Today at {new Date(s.at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</p>
          {messages.slice(0, shown).map((m, i) => m.welcome ? <div key={i} className="bd-msg bot bd-welcome">
            <p>Tell me about your business, and I&apos;ll build an interactive mobile app you can install and try on your phone.</p>
            <p>1️⃣ You tell me your idea. 2️⃣ I design and build it live. 3️⃣ You install it.</p></div>
            : <div key={i} className={'bd-msg ' + m.from + (m.muted ? ' muted' : '')}><Rich text={m.text}/></div>)}
          {typing && <div className="bd-msg bot bd-typing"><span/><span/><span/></div>}
          {card}
          {error && <p className="bd-error" role="alert">{error}</p>}
          <div ref={end} className="bd-end"/>
        </div>
        <footer className="bd-foot"><div><div className="bd-foot-row"><b>{label}</b><b>{pct}%</b></div><div className="bd-bar"><i style={{ width: pct + '%' }}/></div></div></footer>
      </main>
      {split && <div className={'bd-side' + (sheet ? ' open' : '')}>{studio}</div>}
    </div>
    {split && !sheet && <button className="bd-preview-fab" onClick={() => setSheet(true)}><Icon name="phone" size={16}/> Preview app {s.step === 'building' && '· ' + build + '%'}</button>}
  </div>;
}

// True when a hex colour is light enough to need dark text on top of it.
const light = hex => { const n = parseInt((hex || '#000').slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 170; };

// Preloader shown inside the phone: a branded splash, then a skeleton of the first screen.
function Preloader({ color, name, label, dark }) {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const a = setTimeout(() => setPhase(1), 1000), b = setTimeout(() => setPhase(2), 1900), c = setTimeout(() => setPhase(3), 2300);
    return () => { clearTimeout(a); clearTimeout(b); clearTimeout(c); };
  }, []);
  if (phase === 3) return null;
  return <div className={'bd-pre' + (phase === 2 ? ' out' : '') + (dark ? ' dark' : '')} aria-hidden="true">
    {phase === 0 ? <div className={'bd-pre-splash' + (light(color) ? ' ink' : '')} style={{ background: color }}>
      <span>{(name || 'A').trim()[0]?.toUpperCase()}</span><b>{name}</b><small>{label}</small><i><em/></i>
    </div> : <div className="bd-pre-skel">
      <div className="row"><s className="c"/><div><s style={{ width: '40%' }}/><s style={{ width: '60%' }}/></div></div>
      <s className="hero" style={{ background: 'color-mix(in srgb,' + color + ' 18%, #eef1f5)' }}/>
      <div className="chips"><s/><s/><s/><s/></div>
      <div className="cards"><s/><s/></div>
      <s style={{ width: '50%' }}/><s/><s style={{ width: '80%' }}/>
      <p>Loading {name}…</p>
    </div>}
  </div>;
}

// ---------- colour system for the style step ----------
const hx = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const toHex = rgb => '#' + rgb.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => toHex(hx(a).map((v, i) => v + (hx(b)[i] - v) * t));
function hsl(c) {
  let [r, g, b] = hx(c).map(v => v / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s2 = 0; const l = (mx + mn) / 2;
  if (mx !== mn) { const d = mx - mn; s2 = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
  return [h, s2, l];
}
function fromHsl(h, s2, l) {
  h = ((h % 360) + 360) % 360; const c = (1 - Math.abs(2 * l - 1)) * s2, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return toHex([(r + m) * 255, (g + m) * 255, (b + m) * 255]);
}
const lum = c => { const [r, g, b] = hx(c).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
export const contrastWhite = c => /^#[0-9a-f]{6}$/i.test(c || '') ? 1.05 / (lum(c) + .05) : 1;
export const shades = c => /^#[0-9a-f]{6}$/i.test(c || '') ? [.85, .65, .4, .2, 0, -.2, -.4, -.6].map(t => t >= 0 ? mix(c, '#ffffff', t) : mix(c, '#000000', -t)) : [];
export function paletteMoods(base) {
  const [h, s2, l] = hsl(base);
  const rec = [[base, 'Recommended'], [fromHsl(h, Math.min(1, s2 * 1.1), Math.max(.2, l - .14)), 'Deeper'], [fromHsl(h + 28, s2, l), 'Warm shift'], [fromHsl(h - 28, s2, l), 'Cool shift'],
    [fromHsl(h + 180, Math.min(.75, s2), Math.min(.5, l)), 'Complement'], [fromHsl(h + 150, s2 * .8, .42), 'Split'], [fromHsl(h, .25, .28), 'Muted'], ['#111827', 'Midnight']];
  return [
    ['rec', 'Made for you', rec],
    ['classic', 'Classic', [['#0b73b9', 'Horizon blue'], ['#1e3a8a', 'Navy'], ['#0f766e', 'Teal'], ['#166534', 'Forest'], ['#7c2d12', 'Rust'], ['#6d28d9', 'Royal'], ['#be123c', 'Crimson'], ['#111827', 'Midnight']]],
    ['vibrant', 'Vibrant', [['#ef4723', 'Tomato'], ['#f97316', 'Tangerine'], ['#eab308', 'Sunflower'], ['#16a34a', 'Fresh green'], ['#06b6d4', 'Aqua'], ['#2563eb', 'Electric'], ['#9333ea', 'Grape'], ['#db2777', 'Berry']]],
    ['earthy', 'Earthy', [['#8b5e34', 'Walnut'], ['#a16207', 'Ochre'], ['#b45309', 'Amber'], ['#65743a', 'Olive'], ['#3f6212', 'Moss'], ['#9a3412', 'Terracotta'], ['#78716c', 'Stone'], ['#4b3b2f', 'Espresso']]],
    ['luxe', 'Luxe', [['#b08d57', 'Gold'], ['#8a6d3b', 'Bronze'], ['#5b4636', 'Mocha'], ['#1f2937', 'Graphite'], ['#4c1d95', 'Velvet'], ['#831843', 'Merlot'], ['#0f3d3e', 'Emerald'], ['#000000', 'Onyx']]],
    ['soft', 'Soft', [['#b0736a', 'Rose clay'], ['#c2847a', 'Blush'], ['#7c9a92', 'Sage'], ['#6b8cae', 'Dusty blue'], ['#9b87b5', 'Lavender'], ['#c08552', 'Caramel'], ['#8a9a5b', 'Pistachio'], ['#a3736e', 'Mauve']]],
    ['neon', 'Neon', [['#c6f432', 'Electric lime'], ['#22d3ee', 'Cyber'], ['#f472b6', 'Hot pink'], ['#a3e635', 'Volt'], ['#facc15', 'Laser'], ['#fb7185', 'Coral glow'], ['#818cf8', 'Ultraviolet'], ['#34d399', 'Mint']]],
  ];
}
