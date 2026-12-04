'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import QRCode from 'qrcode';
import Icon from '../home/icons';
import GeneratedApp from '../app/generated';
import { Preloader, contrastWhite, shades, paletteMoods } from './parts';
import { brand } from '../home/content';
import {
  ARCHETYPES, COLORS, DISCOVERY, FEATURES, GROUPS, INDUSTRIES, INTENTS, POPULAR, STYLES,
  encodeApp, featureLabel, inferIndustry, meta, normalizeApp, recommended, resolveIndustry,
} from '../../lib/templates';

const KEY = 'hh-build-v3';
const STEPS = ['industry', 'confirm', 'intent', 'first', 'business', 'email', 'detail', 'features', 'style', 'discover', 'logo', 'building', 'phone', 'verify', 'done'];
const STAGES = [
  ['Your business', 'compass', ['industry', 'confirm', 'intent']],
  ['About you', 'user', ['first', 'business', 'email']],
  ['Your app', 'layers', ['detail', 'features']],
  ['Look & feel', 'palette', ['style']],
  ['Launch', 'rocket', ['discover', 'logo', 'building', 'phone', 'verify', 'done']],
];
const DIAL = [['+1', 'US / CA +1'], ['+44', 'UK +44'], ['+92', 'PK +92'], ['+971', 'AE +971'], ['+966', 'SA +966'], ['+91', 'IN +91'], ['+61', 'AU +61'], ['+49', 'DE +49'], ['+33', 'FR +33'], ['+353', 'IE +353'], ['+974', 'QA +974'], ['+965', 'KW +965']];
const BEATS = {
  users: [['users', 'Your users'], ['target', 'What they need'], ['zap', 'Key action'], ['route', 'Fastest path to conversion']],
  nav: [['compass', 'Navigation'], ['layers', 'Feature priorities'], ['userGroup', 'Customer behaviour'], ['refresh', 'Conversion journey']],
  grow: [['zap', 'Conversion flow'], ['chat', 'App content'], ['heart', 'Customer retention']],
  style: [['palette', 'Colour hierarchy'], ['brush', 'Typography for your industry'], ['checkCircle', 'Button styles'], ['mobile', 'Mobile readability'], ['sliders', 'Consistent spacing']],
  entry: [['checkCircle', 'Entry journey reviewed'], ['checkCircle', 'Landing experience adjusted'], ['checkCircle', 'Main call-to-action prioritised']],
  tech: [['code', 'Technical structure'], ['layers', 'Future integrations'], ['lock', 'Security']],
};
const hex = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => b.toString(16).padStart(2, '0')).join('');
const fresh = () => ({ id: crypto.randomUUID(), token: hex(24), step: 'industry', a: {}, at: Date.now() });
const LEGACY = { 'Coffee shop': 'coffee', Roofing: 'roofing', Restaurant: 'restaurant', Salon: 'salon' };
const idx = k => STEPS.indexOf(k);
const after = (s, k) => idx(s.step) > idx(k);
const colorName = c => (COLORS.find(([x]) => x.toLowerCase() === (c || '').toLowerCase()) || [c, 'Custom colour'])[1];
const list = arr => arr.length < 2 ? arr.join('') : arr.slice(0, -1).join(', ') + ' and ' + arr.at(-1);

// The conversation so far, rebuilt from the answers (so a reload restores it exactly).
function transcript(s, smsOn = true) {
  const a = s.a, ind = resolveIndustry(a.industry), t = INDUSTRIES[ind], m = meta(ind);
  const at = k => idx(s.step) >= idx(k);
  const out = [{ kind: 'bot', text: 'Hi, I’m Hawk 👋 Tell me about your business and I’ll build an interactive mobile app you can install and try on your phone, in about three minutes.' }];
  const bot = text => out.push({ kind: 'bot', text });
  const me = (text, icon) => out.push({ kind: 'me', text, icon });
  const beats = key => out.push({ kind: 'beats', items: BEATS[key] });
  bot('What kind of business is it?');
  if (after(s, 'industry')) me(a.idea || t.label, a.idea ? null : m.icon);
  if (a.inferred && at('confirm')) { bot('Sounds like a **' + t.label + '**. Shall I design it as one?'); if (after(s, 'confirm')) me('Yes, that’s right'); }
  if (at('intent')) {
    bot('Got it. We’re building:\n**' + m.pitch.charAt(0).toUpperCase() + m.pitch.slice(1) + '**');
    bot('What are you hoping to do with the app?');
  }
  if (after(s, 'intent')) { const it = INTENTS.find(([k]) => k === a.intent) || INTENTS[1]; me(it[1].replace(/^\S+\s/, '')); bot(it[2]); }
  if (at('first')) bot('One thing before we go further. What should I call you?');
  if (after(s, 'first')) {
    me(a.first || 'Skip for now');
    bot((a.first ? 'Nice to meet you, ' + a.first + '.' : 'No problem.') + '\nLet’s fine-tune how your app should work.');
    beats('users');
  }
  if (at('business')) bot('What should we call the business? I’ll use it on the splash screen, navigation and key customer screens.');
  if (after(s, 'business')) {
    me(a.business);
    bot('**' + a.business + '**. Got it.\nI’m now applying proven patterns for successful ' + t.noun + ' apps.');
    beats('nav');
  }
  if (at('email')) bot('Your app is taking shape. What’s your email? I’ll save the project so your progress stays with you.');
  if (after(s, 'email')) { me(a.email); bot('Saved ✓\nNow let’s make the app commercially stronger.'); }
  if (at('detail')) bot(m.ask.q);
  if (after(s, 'detail')) {
    me(list(a.detail || []));
    bot('Got it. I’ll shape the screens around ' + list((a.detail || []).map(x => x.toLowerCase())) + '.');
    beats('grow');
  }
  if (at('features')) bot('What should customers be able to do in ' + a.business + '? I’ve pre-selected what works best for a ' + t.noun + '.');
  if (after(s, 'features')) {
    me(list(a.features.map(k => featureLabel(ind, k))));
    bot('That’s ' + (a.features.length + 1) + ' connected screens, all linked together. Every screen makes the next action clear.');
  }
  if (at('style')) bot('Now let’s choose the visual direction. Which look feels right for ' + a.business + '?');
  if (after(s, 'style')) {
    me((a.colorName || colorName(a.color)) + ' · ' + (STYLES.find(([k]) => k === a.style) || STYLES[0])[1]);
    bot('Good choice. I’m applying:');
    beats('style');
  }
  if (at('discover')) bot('How do customers usually discover ' + a.business + ' today?');
  if (after(s, 'discover')) {
    me(list(a.discover || []));
    bot('I’m using that to shape the first experience customers have inside the app.');
    beats('entry');
  }
  if (at('logo')) bot('Last one. Do you already have a logo?');
  if (after(s, 'logo')) {
    me(a.logo === 'yes' ? 'Yes, I have one' : 'Not yet');
    bot(a.logo === 'yes' ? 'Great. Our team will add it in the full build. For now I’ll keep the design clean around your name.' : 'No problem. I’m keeping the design clean and consistent so branding can be added later.');
    bot('One final check behind the scenes.');
    beats('tech');
    bot((a.first ? a.first + ', ' : '') + 'I have everything I need. Everything checks out, let’s build your app 🚀');
  }
  if (at('phone')) {
    bot('🎉 **' + a.business + '** is built and ready.\nWhat’s the best mobile number for you? ' + (smsOn ? 'I’ll text you a code to verify it, then you can install the app on iPhone or Android.' : 'Then you can install the app on iPhone or Android.'));
  }
  if (after(s, 'phone')) me(a.phone);
  if (s.sms && at('verify')) bot('Code sent 📲 Enter the 6-digit code I just texted to ' + a.phone + '.');
  if (after(s, 'verify')) { if (s.sms) { me('Code entered'); bot('Verified ✓'); } bot('Here’s your app 👇'); }
  return out;
}

function Rich({ text }) {
  return text.split('\n').map((line, i) => <p key={i}>{line.split(/(\*\*[^*]+\*\*)/).map((part, j) => part.startsWith('**') && part.endsWith('**') ? <b key={j}>{part.slice(2, -2)}</b> : part)}</p>);
}

// Text that types itself out, letter by letter.
function Typed({ text, onDone }) {
  const [n, setN] = useState(0);
  const done = useRef(onDone); done.current = onDone;
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(text.length); done.current?.(); return; }
    let i = 0;
    const step = Math.max(1, Math.round(text.length / 90));
    const id = setInterval(() => {
      i += step;
      if (i >= text.length) { setN(text.length); clearInterval(id); setTimeout(() => done.current?.(), 140); } else setN(i);
    }, 14);
    return () => clearInterval(id);
  }, [text]);
  let t = text.slice(0, n);
  if ((t.match(/\*\*/g) || []).length % 2) t += '**';
  return <><Rich text={t}/>{n < text.length && <span className="ch-caret"/>}</>;
}

// "Building this out…" checklist that ticks off one item at a time.
function Beats({ items, live, onDone }) {
  const [n, setN] = useState(live ? 0 : items.length);
  const done = useRef(onDone); done.current = onDone;
  useEffect(() => {
    if (!live) return;
    let i = 0;
    const id = setInterval(() => { i += 1; setN(i); if (i >= items.length) { clearInterval(id); setTimeout(() => done.current?.(), 350); } }, 420);
    return () => clearInterval(id);
  }, [live, items.length]);
  return <div className={'ch-beats' + (n >= items.length ? ' done' : '')}>
    <p><span className="ch-spin"/>{n >= items.length ? 'Done' : 'Building this out…'}</p>
    <ul>{items.map(([ic, label], i) => <li key={label} className={i < n ? 'ok' : i === n ? 'now' : ''}><i><Icon name={i < n ? 'check' : ic} size={12}/></i>{label}</li>)}</ul>
  </div>;
}

// Shown beside the finished app: one tap to call our team, or ask them to call back.
function EngineerCard({ a, compact }) {
  const [state, setState] = useState('');
  async function callback() {
    setState('sending');
    try {
      const name = ((a.first || 'Callback') + (a.business ? ' · ' + a.business : '') + ' (callback request)').slice(0, 120);
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, phone: a.phone || '', email: a.email || '' }) });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(out.message);
      setState('sent');
    } catch { setState('error'); }
  }
  return <div className={'bd-eng' + (compact ? ' compact' : '')}>
    <div className="bd-eng-top">
      <div className="bd-eng-avs">{['av1', 'av3', 'av2'].map(x => <img key={x} src={'/media/' + x + '.jpg'} alt=""/>)}</div>
      <p><span className="bd-eng-on"/>App engineers online</p>
    </div>
    <b>Want this built for real?</b>
    <small>Talk it through with an engineer: backend, payments, App Store launch. Free, no obligation.</small>
    <a className="bd-eng-call" href={brand.phoneHref}><Icon name="phoneCall" size={13}/> Call {brand.phone}</a>
    {state === 'sent' ? <p className="bd-eng-ok"><Icon name="checkCircle" size={13}/> Thanks{a.first ? ', ' + a.first : ''}. We’ll call {a.phone || 'you'} shortly.</p>
      : a.email ? <button className="bd-eng-cb" disabled={state === 'sending'} onClick={callback}>{state === 'sending' ? 'Sending…' : 'Request a call back'}</button>
      : <a className="bd-eng-cb" href="/#contact">Request a call back</a>}
    {state === 'error' && <p className="bd-eng-err">Couldn’t send that. Please call us instead.</p>}
  </div>;
}

function buildLog(s, build) {
  const a = s.a, ind = resolveIndustry(a.industry), t = INDUSTRIES[ind];
  if (!a.industry) return [];
  const log = [[meta(ind).icon, 'Selected the ' + ARCHETYPES[t.arch].label + ' design family'], ['layers', 'Loaded ' + t.label + ' screens and content']];
  if (a.business) log.push(['user', 'Named the app “' + a.business + '”']);
  if (a.email) log.push(['check', 'Project saved']);
  if (a.detail?.length) log.push(['target', 'Tailored content: ' + a.detail.slice(0, 3).join(', ')]);
  if (s.step !== 'features') (a.features || []).forEach(k => log.push([FEATURES[k].icon, 'Added ' + featureLabel(ind, k)]));
  if (a.color && s.step !== 'style') log.push(['palette', 'Applied ' + (a.colorName || colorName(a.color)) + ' branding']);
  if (a.discover?.length) log.push(['route', 'First screen tuned for ' + a.discover[0] + ' visitors']);
  if (s.step === 'building') ['Generating ' + ((a.features?.length || 3) + 1) + ' screens', 'Connecting navigation', 'Optimising for iPhone & Android', 'Making it installable'].forEach((x, i) => { if (build > (i + 1) * 22) log.push(['check', x]); });
  if (after(s, 'building')) log.push(['download', 'Ready to install']);
  return log;
}

export default function BuildFlow({ seed }) {
  const [s, setS] = useState(null);
  const [shown, setShown] = useState(0);
  const [input, setInput] = useState('');
  const [search, setSearch] = useState('');
  const [openGroup, setOpenGroup] = useState(null);
  const [picked, setPicked] = useState([]);
  const [multi, setMulti] = useState([]);
  const [other, setOther] = useState('');
  const [look, setLook] = useState({ color: '#0b73b9', style: 'modern', mood: 'rec' });
  const [build, setBuild] = useState(0);
  const [dial, setDial] = useState('+1');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState('');
  const [sheet, setSheet] = useState(false);
  const [qr, setQr] = useState('');
  const [pre, setPre] = useState(0);
  const [started, setStarted] = useState(false);
  const [smsOn, setSmsOn] = useState(true);
  const col = useRef(null);
  const stick = useRef(true);

  // Hold the conversation until the welcome screen is dismissed.
  useEffect(() => {
    if (sessionStorage.getItem('hh-intro')) { setStarted(true); return; }
    const on = () => setStarted(true);
    addEventListener('hh-intro', on);
    return () => removeEventListener('hh-intro', on);
  }, []);
  const industryKey = s?.a?.industry;
  useEffect(() => { if (industryKey) setPre(p => p + 1); }, [industryKey]);
  useEffect(() => { if (sheet) setPre(p => p + 1); }, [sheet]);

  // Restore or start a session; seed from the homepage (?idea= or ?category=).
  useEffect(() => {
    let state;
    try { state = JSON.parse(localStorage.getItem(KEY)); } catch {}
    if (!state?.id || !STEPS.includes(state.step)) state = fresh();
    const idea = seed.idea?.trim();
    const catRaw = LEGACY[seed.category] || seed.category;
    const cat = catRaw && resolveIndustry(catRaw) !== 'other' ? resolveIndustry(catRaw) : '';
    if (idea || cat) {
      state = { ...fresh(), id: state.id, token: state.token, step: idea ? 'confirm' : 'intent', a: idea ? { industry: inferIndustry(idea), idea: idea.slice(0, 300), inferred: true } : { industry: cat } };
      history.replaceState(null, '', '/build');
    }
    if (state.step === 'building') state.step = 'logo';
    if (state.step === 'verify') state.step = 'phone';
    const restored = transcript(state).length;
    setS(state);
    setShown(idea || cat ? Math.max(1, restored - 3) : state.step === 'industry' ? 0 : restored);
  }, [seed]);
  useEffect(() => { if (s) localStorage.setItem(KEY, JSON.stringify(s)); }, [s]);

  // Visitor tracking: one 'visit' per session, then a heartbeat while the tab is open.
  useEffect(() => {
    if (!s?.id) return;
    const send = step => fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: s.id, token: s.token, step, data: {} }) }).catch(() => {});
    send('visit');
    const id = setInterval(() => { if (document.visibilityState === 'visible') send('ping'); }, 30000);
    return () => clearInterval(id);
  }, [s?.id]);

  const messages = useMemo(() => s ? transcript(s, smsOn) : [], [s, smsOn]);
  // SMS codes only go out when Twilio is configured on the server; otherwise the code step is skipped.
  useEffect(() => { fetch('/api/verify').then(r => r.json()).then(o => setSmsOn(Boolean(o.enabled))).catch(() => {}); }, []);
  const next = () => setShown(n => n + 1);
  // 'me' messages appear instantly; bot text and checklists animate and then advance.
  useEffect(() => { if (started && shown < messages.length && messages[shown].kind === 'me') next(); }, [shown, messages, started]);

  // Keep the newest message in view while the user is near the bottom.
  useEffect(() => {
    const el = col.current; if (!el) return;
    const onScroll = () => { stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 140; };
    const ro = new ResizeObserver(() => { if (stick.current) el.scrollTop = el.scrollHeight; });
    el.addEventListener('scroll', onScroll, { passive: true });
    ro.observe(el.firstElementChild);
    return () => { el.removeEventListener('scroll', onScroll); ro.disconnect(); };
  }, [!!s]);
  useEffect(() => { stick.current = true; }, [s?.step]);

  // Building animation, then hand over to the phone step.
  const ready = started && s && shown >= messages.length;
  useEffect(() => {
    if (s?.step !== 'building' || !ready) return;
    setBuild(0);
    let v = 0;
    const id = setInterval(() => {
      v += 1; setBuild(v);
      if (v >= 100) {
        clearInterval(id);
        const appCode = encodeApp(normalizeApp({ i: s.a.industry, n: s.a.business, f: s.a.features, c: s.a.color, s: s.a.style, o: s.a.intent }));
        save('logo', { ...s.a, code: appCode });
        setTimeout(() => setS(st => ({ ...st, step: 'phone', code: appCode })), 400);
      }
    }, 70);
    return () => clearInterval(id);
  }, [s?.step, ready]);

  useEffect(() => { if (s?.code) QRCode.toDataURL(location.origin + '/app/' + s.code, { margin: 1, width: 300, color: { dark: '#0f172a', light: '#ffffff' } }).then(setQr); }, [s?.code]);
  useEffect(() => { if (cooldown <= 0) return; const id = setTimeout(() => setCooldown(c => c - 1), 1000); return () => clearTimeout(id); }, [cooldown]);

  if (!s) return <div className="ch"/>;
  const a = s.a;
  const ind = resolveIndustry(a.industry);
  const t = INDUSTRIES[ind];
  const m = meta(ind);
  const split = idx(s.step) >= idx('confirm');
  const stageAt = STAGES.findIndex(([, , steps]) => steps.includes(s.step));

  function save(step, data) {
    return fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: s.id, token: s.token, step, data }) }).then(r => r.json()).catch(() => ({}));
  }
  function go(step, patch = {}, saveAs) {
    const a2 = { ...a, ...patch };
    if (saveAs) save(saveAs, { ...a2, detailQ: meta(a2.industry).ask.q });
    setError(''); setInput(''); setMulti([]); setOther('');
    if (step === 'features') setPicked(a2.features?.length ? a2.features : recommended(resolveIndustry(a2.industry)));
    if (step === 'style') { const ti = INDUSTRIES[resolveIndustry(a2.industry)]; setLook({ mood: 'rec', hex: undefined, color: a2.color || ti.color, style: a2.style || (ARCHETYPES[ti.arch].dark ? 'dark' : 'modern') }); }
    setS(st => ({ ...st, a: a2, step }));
  }
  const chooseIndustry = key => go('intent', { industry: key, idea: '', inferred: false }, 'industry');
  function restart() {
    if (!confirm('Start a new app? Your current answers will be cleared.')) return;
    setS({ ...fresh(), id: s.id, token: s.token }); setShown(0); setInput(''); setError(''); setSearch(''); setOpenGroup(null);
  }
  const finish = (phone, sms) => { const a2 = { ...a, phone }; save('built', { ...a2, code: s.code }); setS(st => ({ ...st, a: a2, sms, step: 'done' })); setCode(''); setError(''); };
  async function sendCode(e) {
    e?.preventDefault();
    const digits = input.replace(/[^0-9]/g, '');
    if (digits.length < 6 || digits.length > 14) return setError('Enter a valid mobile number.');
    const phone = dial + ' ' + input.trim();
    setBusy(true); setError('');
    try {
      const res = await fetch('/api/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'start', phone: dial + digits }) });
      const out = await res.json();
      if (!res.ok) throw new Error(out.message);
      if (!out.enabled) return finish(phone, false);
      setS(st => ({ ...st, a: { ...st.a, phone }, sms: true, step: 'verify' })); setCooldown(30); setCode('');
    } catch (err) { setError(err.message || 'We couldn’t send the code. Please try again.'); } finally { setBusy(false); }
  }
  async function resend() {
    setBusy(true); setError('');
    try {
      const res = await fetch('/api/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'start', phone: a.phone.replace(/[^0-9]/g, '') }) });
      const out = await res.json(); if (!res.ok) throw new Error(out.message); setCooldown(30);
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  async function checkCode(e) {
    e?.preventDefault();
    if (!/^\d{6}$/.test(code)) return setError('Enter the 6-digit code.');
    setBusy(true); setError('');
    try {
      const res = await fetch('/api/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'check', phone: a.phone.replace(/[^0-9]/g, ''), code, id: s.id, token: s.token }) });
      const out = await res.json(); if (!res.ok) throw new Error(out.message);
      finish(a.phone, true);
    } catch (err) { setError(err.message || 'That code isn’t right.'); } finally { setBusy(false); }
  }

  // ---------- the question card for the current step ----------
  const matches = search.trim() ? Object.entries(INDUSTRIES).filter(([, v]) => !v.hidden && (v.label + ' ' + v.noun).toLowerCase().includes(search.trim().toLowerCase())).map(([k]) => k) : null;
  const chip = k => <button key={k} className="ch-chip" onClick={() => chooseIndustry(k)}><Icon name={meta(k).icon} size={15}/>{INDUSTRIES[k].label}</button>;
  const head = (tag, sub) => <div className="ch-card-head"><span>{tag}</span>{sub && <small>{sub}</small>}</div>;
  const toggle = v => setMulti(x => x.includes(v) ? x.filter(y => y !== v) : [...x, v]);

  let card = null;
  if (ready) {
    if (s.step === 'industry') card = <div className="ch-card">
      {head('Your business', 'Pick an industry or describe it in one line')}
      <div className="ch-search"><Icon name="search" size={15}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search 50 industries… e.g. bakery, law firm, hotel" aria-label="Search industries"/></div>
      {matches ? <div className="ch-chips">{matches.map(chip)}{!matches.length && <p className="ch-none">No match. Describe it below and I’ll work it out.</p>}</div> : <>
        <p className="ch-sub">Popular</p>
        <div className="ch-chips">{POPULAR.map(chip)}</div>
        <p className="ch-sub">All industries</p>
        <div className="ch-groups">{GROUPS.map(([g, keys]) => <div key={g} className={'ch-group' + (openGroup === g ? ' open' : '')}>
          <button onClick={() => setOpenGroup(openGroup === g ? null : g)}><Icon name={meta(keys[0]).icon} size={15}/><span>{g}</span><small>{keys.length}</small><Icon name="chevronDown" size={14}/></button>
          {openGroup === g && <div className="ch-chips">{keys.map(chip)}</div>}
        </div>)}</div>
      </>}
      <form className="ch-describe" onSubmit={e => { e.preventDefault(); const v = input.trim(); if (v.length < 3) return setError('Tell me a little more about the business.'); go('confirm', { industry: inferIndustry(v), idea: v.slice(0, 300), inferred: true }, 'industry'); }}>
        <div className="ch-input"><input value={input} onChange={e => setInput(e.target.value)} placeholder="Or describe it: “A Thai restaurant with delivery in Austin”" maxLength={300}/><button disabled={!input.trim()} aria-label="Send"><Icon name="arrowRight" size={15}/></button></div>
      </form>
    </div>;
    if (s.step === 'confirm') card = <div className="ch-card">
      {head('Quick check')}
      <div className="ch-pick"><span style={{ background: t.color }}><Icon name={m.icon} size={18}/></span><div><b>{t.label}</b><small>{ARCHETYPES[t.arch].label} design · {list(t.f.slice(0, 3).map(k => featureLabel(ind, k).toLowerCase()))}</small></div></div>
      <div className="ch-options">
        <button className="primary" onClick={() => go('intent', {}, 'industry')}><Icon name="check" size={14}/>Yes, that’s right</button>
        <button onClick={() => go('industry', { industry: '', inferred: false })}><Icon name="undo" size={14}/>Choose a different industry</button>
      </div>
    </div>;
    if (s.step === 'intent') card = <div className="ch-card">{head('Your goal')}
      <div className="ch-options">{INTENTS.map(([k, l]) => <button key={k} onClick={() => go('first', { intent: k }, 'intent')}><Icon name={k === 'real' ? 'rocket' : k === 'business' ? 'building' : 'bulb'} size={15}/>{l.replace(/^\S+\s/, '')}<Icon name="chevronRight" size={13}/></button>)}</div></div>;
    if (s.step === 'first') card = <form className="ch-card" onSubmit={e => { e.preventDefault(); if (input.trim()) go('business', { first: input.trim().slice(0, 40) }, 'first'); }}>
      {head('About you', 'Question 1 of 6')}
      <div className="ch-input big"><input autoFocus value={input} onChange={e => setInput(e.target.value)} placeholder="Your first name" maxLength={40} autoComplete="given-name"/><button disabled={!input.trim()} aria-label="Continue"><Icon name="arrowRight" size={15}/></button></div>
      <button type="button" className="ch-skip" onClick={() => go('business', { first: '' }, 'first')}>Skip for now</button></form>;
    if (s.step === 'business') card = <form className="ch-card" onSubmit={e => { e.preventDefault(); if (input.trim()) go('email', { business: input.trim().slice(0, 60) }, 'business'); }}>
      {head('About you', 'Question 2 of 6')}
      <div className="ch-input big"><input autoFocus value={input} onChange={e => setInput(e.target.value)} placeholder="Your business name" maxLength={60} autoComplete="organization"/><button disabled={!input.trim()} aria-label="Continue"><Icon name="arrowRight" size={15}/></button></div>
      {t.name && !input && <button type="button" className="ch-skip blue" onClick={() => setInput(t.name)}>Try “{t.name}”</button>}</form>;
    if (s.step === 'email') card = <form className="ch-card" onSubmit={e => { e.preventDefault(); const v = input.trim().toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return setError('Enter a valid email address.'); go('detail', { email: v }, 'email'); }}>
      {head('Save your project', 'Question 3 of 6')}
      <ul className="ch-checks">{['Your project', 'Our conversation', 'Your app link', 'Your design choices'].map(x => <li key={x}><Icon name="check" size={12}/>{x}</li>)}</ul>
      <div className="ch-input big"><input autoFocus type="email" value={input} onChange={e => { setInput(e.target.value); setError(''); }} placeholder="you@business.com" autoComplete="email"/><button disabled={!input.trim()} aria-label="Save"><Icon name="arrowRight" size={15}/></button></div></form>;
    if (s.step === 'detail') card = <div className="ch-card">
      {head('Your business', 'Question 4 of 6 · select all that apply')}
      <div className="ch-multi">{m.ask.options.map(o => <button key={o} aria-pressed={multi.includes(o)} className={multi.includes(o) ? 'on' : ''} onClick={() => toggle(o)}><i>{multi.includes(o) && <Icon name="check" size={11}/>}</i>{o}</button>)}</div>
      <div className="ch-input"><input value={other} onChange={e => setOther(e.target.value)} placeholder="Something else? Type it here" maxLength={60}/></div>
      <button className="ch-primary" disabled={!multi.length && !other.trim()} onClick={() => go('features', { detail: [...multi, ...(other.trim() ? [other.trim()] : [])] }, 'detail')}>Continue <Icon name="arrowRight" size={14}/></button></div>;
    if (s.step === 'features') card = <div className="ch-card">
      {head('Your app', 'Screens that work best for a ' + t.noun)}
      <div className="ch-feats">{t.f.map(k => { const on = picked.includes(k); return <button key={k} aria-pressed={on} className={on ? 'on' : ''} onClick={() => setPicked(on ? picked.filter(x => x !== k) : picked.length >= 6 ? picked : [...picked, k])}>
        <span className="ch-fi"><Icon name={FEATURES[k].icon} size={15}/></span><span><b>{featureLabel(ind, k)}</b><small>{FEATURES[k].hint}</small></span><i>{on && <Icon name="check" size={11}/>}</i></button>; })}</div>
      <button className="ch-primary" disabled={!picked.length} onClick={() => go('style', { features: picked }, 'features')}>Continue with {picked.length} feature{picked.length === 1 ? '' : 's'} <Icon name="arrowRight" size={14}/></button></div>;
    if (s.step === 'style') {
      const moods = paletteMoods(t.color);
      const mood = moods.find(x => x[0] === look.mood) || moods[0];
      const hexOk = /^#[0-9a-f]{6}$/i.test(look.hex ?? look.color);
      const contrast = contrastWhite(look.color);
      card = <div className="ch-card">
        {head('Look & feel', 'Question 5 of 6 · the preview updates as you choose')}
        <div className="bd-moods">{moods.map(([k, label, items]) => <button key={k} className={mood[0] === k ? 'on' : ''} onClick={() => setLook(l => ({ ...l, mood: k }))}>
          <span>{items.slice(0, 4).map(([c]) => <i key={c} style={{ background: c }}/>)}</span>{label}</button>)}</div>
        <div className="bd-colors big">{mood[2].map(([c, n]) => <button key={c + n} title={n + ' · ' + c} aria-label={n} aria-pressed={look.color === c} style={{ background: c }} className={look.color.toLowerCase() === c.toLowerCase() ? 'on' : ''} onClick={() => setLook(l => ({ ...l, color: c, hex: c, name: n }))}>{look.color.toLowerCase() === c.toLowerCase() && <Icon name="check" size={14}/>}<small>{n}</small></button>)}</div>
        <div className="bd-customrow">
          <label className="bd-custom" title="Pick any colour"><input type="color" value={look.color} onChange={e => setLook(l => ({ ...l, color: e.target.value, hex: e.target.value, name: '' }))}/><Icon name="palette" size={16}/></label>
          <div className={'bd-hex' + (hexOk ? '' : ' bad')}><span>#</span><input value={(look.hex ?? look.color).replace('#', '')} maxLength={6} aria-label="Custom hex colour" onChange={e => { const v = '#' + e.target.value.replace(/[^0-9a-f]/gi, '').slice(0, 6); setLook(l => /^#[0-9a-f]{6}$/i.test(v) ? { ...l, hex: v, color: v.toLowerCase(), name: '' } : { ...l, hex: v }); }}/></div>
          <span className={'bd-contrast ' + (contrast >= 4.5 ? 'ok' : contrast >= 3 ? 'mid' : 'low')} title="How readable white text is on this colour">{contrast >= 4.5 ? 'Great contrast' : contrast >= 3 ? 'OK for buttons' : 'Low contrast'}</span>
        </div>
        <div className="bd-scale" aria-label="Your colour scale">{shades(look.color).map((c, i) => <i key={i} style={{ background: c }}/>)}</div>
        <p className="ch-sub">Style</p>
        <div className="bd-styles">{STYLES.map(([k, n]) => <button key={k} className={'st-' + k + (look.style === k ? ' on' : '')} onClick={() => setLook(l => ({ ...l, style: k }))}><b>Aa</b><span>{n}</span></button>)}</div>
        <button className="ch-primary" disabled={!/^#[0-9a-f]{6}$/i.test(look.color)} onClick={() => go('discover', { color: look.color, colorName: look.name || (COLORS.find(([x]) => x.toLowerCase() === look.color.toLowerCase()) || [, 'Colour ' + look.color.toUpperCase()])[1], style: look.style }, 'style')}>Apply this look <Icon name="arrowRight" size={14}/></button></div>;
    }
    if (s.step === 'discover') card = <div className="ch-card">
      {head('Launch', 'Question 6 of 6 · select all that apply')}
      <div className="ch-multi">{DISCOVERY.map(([ic, l]) => <button key={l} aria-pressed={multi.includes(l)} className={multi.includes(l) ? 'on' : ''} onClick={() => toggle(l)}><i>{multi.includes(l) ? <Icon name="check" size={11}/> : <Icon name={ic} size={11}/>}</i>{l}</button>)}</div>
      <div className="ch-input"><input value={other} onChange={e => setOther(e.target.value)} placeholder="Something else? Tell me" maxLength={60}/></div>
      <button className="ch-primary" disabled={!multi.length && !other.trim()} onClick={() => go('logo', { discover: [...multi, ...(other.trim() ? [other.trim()] : [])] }, 'discover')}>Continue <Icon name="arrowRight" size={14}/></button></div>;
    if (s.step === 'logo') card = <div className="ch-card">{head('Almost there')}
      <div className="ch-options row">
        <button onClick={() => go('building', { logo: 'yes' }, 'logo')}><Icon name="checkCircle" size={15}/>Yes, I have one</button>
        <button onClick={() => go('building', { logo: 'no' }, 'logo')}><Icon name="brush" size={15}/>Not yet</button>
      </div></div>;
    if (s.step === 'building') card = <div className="ch-card ch-buildcard">
      <span className="ch-ring" style={{ '--p': build }}><b>{build}%</b></span><div><b>{build < 100 ? 'Building ' + a.business : a.business + ' is ready'}</b><small>Watch it come together in the preview →</small></div></div>;
    if (s.step === 'phone') card = <form className="ch-card" onSubmit={sendCode}>
      {head('Get your install link')}
      <div className="ch-input big ch-tel"><select value={dial} onChange={e => setDial(e.target.value)} aria-label="Country code">{DIAL.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select><input autoFocus type="tel" inputMode="tel" value={input} onChange={e => { setInput(e.target.value); setError(''); }} placeholder="Mobile number" autoComplete="tel-national" maxLength={20}/></div>
      <button className="ch-primary" disabled={!input.trim() || busy}>{busy ? (smsOn ? 'Sending code…' : 'Saving…') : smsOn ? 'Send my code' : 'Continue'} <Icon name={smsOn ? 'plane2' : 'arrowRight'} size={14}/></button>
      <p className="ch-lock"><Icon name="lock" size={11}/> {smsOn ? 'We’ll text a 6-digit code to verify it’s you.' : 'We only use it to help you with your app.'} Your number stays private.</p></form>;
    if (s.step === 'verify') card = <form className="ch-card" onSubmit={checkCode}>
      {head('Verify your number', 'Sent to ' + a.phone)}
      <label className="ch-code">{Array.from({ length: 6 }, (_, i) => <span key={i} className={i === code.length ? 'cur' : ''}>{code[i] || ''}</span>)}
        <input autoFocus inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={e => { const v = e.target.value.replace(/\D/g, '').slice(0, 6); setCode(v); setError(''); }} aria-label="6-digit code"/></label>
      <button className="ch-primary" disabled={code.length !== 6 || busy}>{busy ? 'Checking…' : 'Verify & open my app'} <Icon name="arrowRight" size={14}/></button>
      <div className="ch-row"><button type="button" className="ch-skip" disabled={cooldown > 0 || busy} onClick={resend}>{cooldown > 0 ? 'Resend code in ' + cooldown + 's' : 'Resend code'}</button><button type="button" className="ch-skip" onClick={() => { setS(st => ({ ...st, step: 'phone' })); setInput(''); setCode(''); }}>Change number</button></div></form>;
    if (s.step === 'done' && s.code) card = <div className="ch-card ch-done">
      <span className="ch-done-ico"><Icon name="checkCircle" size={22}/></span>
      <h2>{a.business} is live</h2>
      <p>Your interactive app is built{a.first ? ', ' + a.first : ''}. Tap through every screen, then install it on your phone.</p>
      <div className="ch-done-btns"><Link className="ch-primary" href={'/app/' + s.code}>Open my app <Icon name="arrowRight" size={14}/></Link><Link className="ch-ghost" href={'/app/' + s.code + '#install'}><Icon name="mobile" size={14}/> Install on my phone</Link></div>
      <div className="ch-next"><b>Love it? Take it live.</b><p>Our team can turn this into the complete product your customers use: backend, payments and App Store launch.</p><a href={brand.phoneHref}><Icon name="phoneCall" size={11}/> Call an App Engineer</a></div>
      <div className="ch-eng-m"><EngineerCard a={a} compact/></div></div>;
  }

  // ---------- live preview ----------
  const previewCfg = normalizeApp({
    i: ind, n: a.business || t.name || 'Your Business',
    f: s.step === 'features' ? picked : a.features?.length ? a.features : recommended(ind),
    c: s.step === 'style' ? look.color : a.color || t.color,
    s: s.step === 'style' ? look.style : a.style,
  });
  const log = buildLog(s, build);
  const studioStatus = s.step === 'building' ? 'Building ' + build + '%' : after(s, 'building') ? 'Ready' : 'Live preview';
  const studio = <section className={'bd-studio' + (s.step === 'building' ? ' is-building' : '') + (s.step === 'done' ? ' is-done' : '')} aria-label="Live app preview">
    <div className="bd-studio-top">
      <div className="bd-studio-title"><span className="bd-dot"/><b>{previewCfg.n}</b><small>{t.label} · {ARCHETYPES[t.arch].label}</small></div>
      <div className="bd-studio-actions"><span className={'bd-status' + (s.step === 'building' ? ' busy' : '')}>{studioStatus}</span>
        {s.code && <Link className="bd-mini-btn" href={'/app/' + s.code} target="_blank">Open full screen ↗</Link>}
        <button className="bd-mini-btn mobile-only" onClick={() => setSheet(false)} aria-label="Close preview"><Icon name="x" size={14}/></button></div>
    </div>
    <div className="bd-studio-body">
      <div className="bd-stage">
        <div className="bd-phone"><div className="bd-notch"/><div className="bd-screen"><GeneratedApp key={ind + previewCfg.s} cfg={previewCfg} splash={false}/>
          {pre > 0 && <Preloader key={pre} color={previewCfg.c} name={previewCfg.n} label={t.label} dark={previewCfg.s === 'dark'}/>}
          {s.step === 'building' && <div className="bd-scan" style={{ '--p': build }}><i/></div>}</div></div>
      </div>
      <aside className={'bd-log' + (s.step === 'done' ? ' is-done' : '')}>
        {s.step === 'done' && <EngineerCard a={a}/>}
        {s.step === 'done' && qr && <div className="bd-qr"><img src={qr} alt="QR code to open the app on your phone"/><p><b>Scan to install</b>Open on your phone, then Share → Add to Home Screen.</p></div>}
        <p className="bd-log-h">Build log</p>
        <ol>{log.map(([ic, text], i) => <li key={i} style={{ animationDelay: (i * 40) + 'ms' }}><span><Icon name={ic} size={13}/></span>{text}</li>)}
          {s.step === 'building' && build < 100 && <li className="busy"><span><i/></span>Working…</li>}</ol>
      </aside>
    </div>
  </section>;

  return <div className={'ch' + (split ? ' split' : '')}>
    <header className="ch-head">
      <Link href="/" className="ch-logo"><img src="/brand/logo-dark.png" alt="Hawk Horizon Apps"/></Link>
      <ol className="ch-stages" aria-label="Progress">{STAGES.map(([label, icon], i) => <li key={label} className={i < stageAt ? 'done' : i === stageAt ? 'on' : ''} aria-current={i === stageAt ? 'step' : undefined}>
        <span><Icon name={i < stageAt ? 'check' : icon} size={12}/></span><b>{label}</b></li>)}</ol>
      <p className="ch-stage-m">Step {stageAt + 1} of 5 · {STAGES[stageAt][0]}</p>
      <div className="ch-tools">
        <button onClick={restart} aria-label="Start a new app" title="Start a new app"><Icon name="refresh" size={14}/></button>
        <Link href="/" aria-label="Close" title="Close"><Icon name="x" size={14}/></Link>
      </div>
    </header>
    <div className="ch-body">
      <main className="ch-chat">
        <div className="ch-col" ref={col}><div className="ch-inner">
          <p className="ch-time">Today at {new Date(s.at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</p>
          {messages.slice(0, Math.min(shown + (started ? 1 : 0), messages.length)).map((msg, i) => {
            const live = i === shown;
            const first = msg.kind !== 'me' && (i === 0 || messages[i - 1].kind === 'me');
            if (msg.kind === 'me') return <div key={i} className="ch-me">{msg.icon && <Icon name={msg.icon} size={13}/>}{msg.text}</div>;
            return <div key={i} className={'ch-bot' + (first ? ' first' : '')}>
              {first ? <img className="ch-ava" src="/brand/mark-dark.png" alt=""/> : <span className="ch-ava"/>}
              <div className="ch-bot-text">{msg.kind === 'beats' ? <Beats items={msg.items} live={live} onDone={next}/> : live ? <Typed text={msg.text} onDone={next}/> : <Rich text={msg.text}/>}</div>
            </div>;
          })}
          {card && <div className="ch-card-wrap">{card}</div>}
          {error && <p className="ch-error" role="alert">{error}</p>}
        </div></div>
      </main>
      {split && <div className={'bd-side' + (sheet ? ' open' : '')}>{studio}</div>}
    </div>
    {split && !sheet && <button className="bd-preview-fab" onClick={() => setSheet(true)}><Icon name="mobile" size={15}/> Preview app {s.step === 'building' && '· ' + build + '%'}</button>}
  </div>;
}
