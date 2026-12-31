'use client';
import MetaConsent from '../meta-consent';
import { trackMetaConversion } from '../meta-pixel';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import QRCode from 'qrcode';
import Icon from '../home/icons';
import GeneratedApp from '../app/generated';
import { EngineerPop } from '../app/shell';
import BuildHelp from './help';
import useBuildHelp from './use-build-help';
import { brand } from '../home/content';
import { contrastWhite, shades, paletteMoods } from './parts';
import {
  ARCHETYPES, COLORS, DISCOVERY, FEATURES, GROUPS, INDUSTRIES, INTENTS, POPULAR, STYLES,
  decodeApp, featureLabel, featureLabelForConfig, inferIndustry, meta, normalizeApp, recommended, resolveIndustry,
} from '../../lib/templates';

const KEY = 'hh-build-v4';
const STEPS = ['industry', 'confirm', 'intent', 'detail', 'business', 'features', 'style', 'first', 'discover', 'contact', 'email', 'phone', 'verify', 'building', 'done'];
const MOBILE_STAGES = ['Business', 'App', 'Style', 'About you', 'Launch'];
const STAGES = [
 ['Your business', 'compass', ['industry', 'confirm', 'intent', 'detail', 'business']],
 ['Your app', 'layers', ['features']],
 ['Look & feel', 'palette', ['style']],
 ['About you', 'user', ['first', 'discover', 'contact', 'email']],
 ['Launch', 'rocket', ['phone', 'verify', 'building', 'done']],
];
const hex = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => b.toString(16).padStart(2, '0')).join('');
const fresh = () => ({ id: crypto.randomUUID(), token: hex(24), step: 'industry', a: {}, at: Date.now() });
const LEGACY = { 'Coffee shop': 'coffee', Roofing: 'roofing', Restaurant: 'restaurant', Salon: 'salon' };
const idx = k => STEPS.indexOf(k);
const after = (s, k) => idx(s.step) > idx(k);
const colorName = c => (COLORS.find(([x]) => x.toLowerCase() === (c || '').toLowerCase()) || [c, 'Custom colour'])[1];
const list = arr => arr.length < 2 ? arr.join('') : arr.slice(0, -1).join(', ') + ' and ' + arr.at(-1);

const selectedFeatures = answers => answers.features?.length ? answers.features : recommended(resolveIndustry(answers.industry));
function initialLook(answers) {
  const template = INDUSTRIES[resolveIndustry(answers.industry)];
  return { mood: 'rec', color: answers.color || template.color, style: answers.style || (ARCHETYPES[template.arch].dark ? 'dark' : 'modern') };
}

function prepareApp(answers) {
  return normalizeApp({
    i: answers.industry, n: answers.business, f: answers.features, c: answers.color, s: answers.style,
    o: answers.intent, d: answers.idea, detail: answers.detail, first: answers.first,
  });
}

// The conversation so far, rebuilt from the answers (so a reload restores it exactly).
function transcript(s) {
 const a=s.a, ind=resolveIndustry(a.industry), t=INDUSTRIES[ind], m=meta(ind);
 const at=k=>idx(s.step)>=idx(k);
 const out=[{kind:'bot',text:"Hi, I'm Hawk, your app-building guide. Tell me about your business, and we'll turn your idea into an interactive app preview.\n**You don't need to write any code.** I'll help you choose the features, colors and style that fit your business.\nNeed a hand along the way? Use Talk to an Expert to call our team or schedule a conversation about your app."}];
 const bot=text=>out.push({kind:'bot',text});
 const me=text=>out.push({kind:'me',text});
 bot("**Let's start with your business.** What do you do, and who is your app for?");
 if(after(s,'industry')) me(a.idea || t.label);
 if(a.inferred && at('confirm')) {bot("From what you've shared, a **"+t.label+"** app looks like a good starting point. Does that sound like the right fit for your business?");if(after(s,'confirm'))me('Yes');}
 if(at('intent'))bot("Let's give your app a clear direction. What would you like to achieve with it? Your answer will help me keep the preview focused on what matters to you.");
 if(after(s,'intent'))me((INTENTS.find(([k])=>k===a.intent)||INTENTS[1])[1].replace(/^\S+\s/,''));
 if(at('detail')) {
   const context = {
     gym: "Let's make this feel like your gym, with your members' routines in mind.",
     dental: "Let's make sure the preview reflects the patients your clinic looks after.",
     restaurant: "Let's give your app a menu that feels right for your restaurant.",
     coffee: "Let's make your coffee shop's app reflect what customers come in for.",
     salon: "Let's make the app reflect the services clients come to your salon for.",
   }[ind] || "A little more about your business will help me make the preview relevant to you.";
   bot(context+' **'+m.ask.q+'** Choose all the options that fit, or add your own.');
 }
 if(after(s,'detail'))me(list(a.detail||[]));
 if(at('business'))bot("That gives me a better picture of your business. **What name should appear on your app?** Use your business or brand name so the preview feels like yours from the first screen.");
 if(after(s,'business'))me(a.business);
 if(at('features')) {
   const audience = { gym: 'members', sports: 'players and members', dental: 'patients', healthcare: 'patients', hospital: 'patients', school: 'parents and students', college: 'students', onlinelearning: 'learners', salon: 'clients', spa: 'guests', hotel: 'guests', nonprofit: 'supporters', law: 'clients' }[ind] || 'customers';
   bot("Now let's shape what "+audience+" can do in "+a.business+". **Which features would be most useful to them?** I've selected a starting set for your business; keep what fits and change anything that doesn't.");
 }
 if(after(s,'features'))me(list((a.features||[]).map(k=>featureLabelForConfig({i:ind,detail:a.detail},k))));
 if(at('style'))bot("Your feature choices are in place. **What colors and visual style feel right for your brand?** Choose a combination below, or use your own brand color to give the preview a familiar look.");
 if(after(s,'style'))me((a.colorName||colorName(a.color))+' ? '+(STYLES.find(([k])=>k===a.style)||STYLES[0])[1]);
 if(at('first'))bot("We've chosen the features and look for your preview. Before we finish the setup, **what should I call you?** Your first name is all I need here.");
 if(after(s,'first'))me(a.first);
 if(at('discover'))bot((a.first ? 'Thanks, '+a.first+'. ' : '')+"One quick question about how you came across Hawk Horizon: **where did you hear about us?** Pick any that apply, or tell me in your own words.");
 if(after(s,'discover'))me(list(a.discover||[])||'Skipped');
 if(at('contact'))bot("We're getting close to opening your preview. **What's your US mobile number?** I'll save it with your app project"+(s.sms ? ' and use it for the verification step before your preview opens.' : '.'));
 if(after(s,'contact'))me(a.phone);
 if(at('email'))bot("Your business details and design choices are ready. **What email address should I save with your app project?** This is the last detail before we prepare your preview.");
 if(after(s,'email'))me(a.email);
 if(s.sms && at('verify'))bot("We've sent a 6-digit code to "+a.phone+". **Could you enter it below?** This confirms the number belongs to you before we open your preview.");
 if(at('building'))bot(s.sms?'Verified. Preparing your app.':'Preparing your app.');
 if(at('done'))bot('**'+a.business+'** is ready to open and install.');
 return out;
}

function BuildIntro() {
  const steps = [
    ['compass', 'Your business', 'Tell me what you do and what you want to achieve.'],
    ['layers', 'Your app', 'Choose the features your customers need.'],
    ['palette', 'Look & feel', 'Make it yours with your colors and style.'],
    ['user', 'About you', 'Add your details so we can save your project.'],
    ['rocket', 'Launch', 'Open your preview, try it out and plan your next steps.'],
  ];
  return <section className="ch-welcome-guide" aria-label="How we will build your app">
    <h2>A few answers. An app that feels like your business.</h2>
    <ol>{steps.map(([icon, title, description], index) => <li key={title}>
      <span className="ch-welcome-step" aria-hidden="true"><Icon name={icon} size={13}/></span>
      <div><b>{index + 1}. {title}</b><span>{description}</span></div>
    </li>)}</ol>
    <p>Start with a preview. Our engineers can help with backend, payments and store publishing when you're ready.</p>
  </section>;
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
    let timer;
    setN(0);
    function typeNext() {
      // Keep a steady pace even for a long introduction.
      i += text.slice(i, i + 2) === '**' ? 2 : 1;
      setN(Math.min(i, text.length));
      if (i >= text.length) {
        timer = setTimeout(() => done.current?.(), 550);
        return;
      }
      const previous = text[i - 1];
      const delay = previous === '\n' ? 420 : /[.!?]/.test(previous) && /\s/.test(text[i]) ? 240 : /[,;:]/.test(previous) ? 100 : 24;
      timer = setTimeout(typeNext, delay);
    }
    timer = setTimeout(typeNext, 300);
    return () => clearTimeout(timer);
  }, [text]);
  let t = text.slice(0, n);
  if ((t.match(/\*\*/g) || []).length % 2) t += '**';
  return <><Rich text={t}/>{n < text.length && <span className="ch-caret"/>}</>;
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
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState('');
  const [existingApp, setExistingApp] = useState(null);
  const [sheet, setSheet] = useState(false);
  const [help, setHelp] = useState(null);
  const [qr, setQr] = useState('');
  const saveQueue = useRef(Promise.resolve());
  const [started, setStarted] = useState(false);
  const [smsOn, setSmsOn] = useState(true);
  const col = useRef(null);
  const stick = useRef(true);

  useEffect(() => { setStarted(true); }, []);
  // Restore or start a session; seed from the homepage (?idea= or ?category=).
  useEffect(() => {
    let state;
    try { state = JSON.parse(localStorage.getItem(KEY)); } catch {}
    if (!state?.id || !STEPS.includes(state.step)) state = fresh();
    const idea = seed.idea?.trim();
    const catRaw = LEGACY[seed.category] || seed.category;
    const cat = catRaw && resolveIndustry(catRaw) !== 'other' ? resolveIndustry(catRaw) : '';
    if (idea || cat) {
      state = { ...fresh(), token: state.token, step: idea ? 'confirm' : 'intent', a: idea ? { industry: inferIndustry(idea), idea: idea.slice(0, 300), inferred: true } : { industry: cat } };
      history.replaceState(null, '', '/build');
    }
    if (['phone', 'verify', 'building'].includes(state.step)) state = { ...state, step: 'contact', code: undefined, sms: false };
    if (state.step === 'features') setPicked(selectedFeatures(state.a));
    if (state.step === 'style') setLook(initialLook(state.a));
    const restored = transcript(state).length;
    setS(state);
    setShown(idea || cat ? Math.max(1, restored - 3) : state.step === 'industry' ? 0 : restored);
  }, [seed]);
  useEffect(() => { if (s) localStorage.setItem(KEY, JSON.stringify(s)); }, [s]);

  // Visitor tracking: one 'visit' per session, then a heartbeat while the tab is open.
  useEffect(() => {
    if (!s?.id) return;
    const send = step => fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: s.id, token: s.token, step, data: {} }) }).catch(() => {});
    saveQueue.current = saveQueue.current.then(() => send('visit'));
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

  const ready = started && s && shown >= messages.length;
  const expertCue = useBuildHelp({ sessionId: s?.id, step: s?.step, ready, introReady: started && shown >= 1, help, setHelp, paused: sheet || busy, answersCount: messages.filter(message => message.kind === 'me').length });


  // The prepared app stays behind the loading screen until the server clears the phone step.
  useEffect(() => {
    if (s?.step !== 'building' || !s.code || !ready) return;
    const timer = setTimeout(() => {
      setS(st => ({ ...st, step: 'done' }));
    }, 650);
    return () => clearTimeout(timer);
  }, [s?.step, ready]);

  useEffect(() => { if (s?.step === 'done' && s.code) QRCode.toDataURL(location.origin + '/app/' + s.code, { margin: 1, width: 300, color: { dark: '#0f172a', light: '#ffffff' } }).then(setQr); }, [s?.step, s?.code]);
  useEffect(() => { if (cooldown <= 0) return; const id = setTimeout(() => setCooldown(c => c - 1), 1000); return () => clearTimeout(id); }, [cooldown]);

  if (!s) return <div className="ch"/>;
  const a = s.a;
  const ind = resolveIndustry(a.industry);
  const t = INDUSTRIES[ind];
  const m = meta(ind);
  const split = idx(s.step) >= idx('confirm');
  const stageAt = STAGES.findIndex(([, , steps]) => steps.includes(s.step));

  function save(step, data) {
    const body = JSON.stringify({ id: s.id, token: s.token, step, data: { ...data, detailQ: meta(data.industry).ask.q } });
    const send = () => fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body }).catch(() => {});
    saveQueue.current = saveQueue.current.then(send);
    return saveQueue.current;
  }
  function go(step, patch = {}, saveAs) {
    const a2 = { ...a, ...patch };
    if (saveAs) save(saveAs, a2);
    setError(''); setInput(''); setMulti([]); setOther('');
    if (step === 'features') setPicked(selectedFeatures(a2));
    if (step === 'style') setLook(initialLook(a2));
    setS(st => ({ ...st, a: a2, step }));
  }
  const chooseIndustry = key => go('intent', { industry: key, idea: '', inferred: false }, 'industry');
  function restart() {
    if (!confirm('Start a new app? Your current answers will be cleared.')) return;
    setExistingApp(null);
    setS({ ...fresh(), token: s.token }); setShown(0); setInput(''); setError(''); setSearch(''); setOpenGroup(null);
  }
  function startBuild(phone, sms, appCode) {
    if (!decodeApp(appCode)) throw new Error('The app could not be prepared. Please try again.');
    setS(st => ({ ...st, a: { ...st.a, phone }, sms, code: appCode, step: 'building' }));
    setCode('');
    setError('');
  }
  async function sendCode(e, savedPhone, savedConsent) {
    e?.preventDefault();
    const metaConsent = savedConsent ?? (new FormData(e.currentTarget).get('metaConsent') === 'yes');
    if (!metaConsent) return setError('Please agree to share your details with Meta to continue.');
    const phoneInput = savedPhone || input;
    const digits = phoneInput.replace(/[^0-9]/g, '');
    const phone = phoneInput.trim().startsWith('+') || digits.length === 11 ? '+' + digits : '+1' + digits;
    if (!/^\+1\d{10}$/.test(phone)) return setError('Enter a valid US mobile number.');
    setBusy(true); setError(''); setExistingApp(null);
    try {
      const saved = await saveQueue.current;
      if (!saved?.ok) throw new Error('Your details could not be saved. Please try again.');
      const res = await fetch('/api/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'start', metaConsent, phone, id: s.id, token: s.token, config: s.prepared || prepareApp(a) }) });
      const out = await res.json();
      if (!res.ok) throw new Error(out.message);
      if (out.existing) return setExistingApp(out);
      if (out.enabled === false) return startBuild(out.phone || phone, false, out.appCode);
      if (!out.sent) throw new Error("We couldn’t send the code. Please try again.");
      setS(st => ({ ...st, a: { ...st.a, phone: out.phone || phone }, sms: true, metaConsent, step: 'verify' })); setCooldown(30); setCode('');
    } catch (err) { setError(err.message || 'We couldn’t send the code. Please try again.'); } finally { setBusy(false); }
  }
  async function resend() {
    setBusy(true); setError('');
    try {
      const res = await fetch('/api/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'start', metaConsent: s.metaConsent, phone: a.phone, id: s.id, token: s.token }) });
      const out = await res.json(); if (!res.ok) throw new Error(out.message);
      if (out.existing) return setExistingApp(out);
      setCooldown(30);
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  async function checkCode(e) {
    e?.preventDefault();

    if (!/^\d{6}$/.test(code)) return setError('Enter the 6-digit code.');
    setBusy(true); setError('');
    try {
      const res = await fetch('/api/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'check', metaConsent: s.metaConsent, phone: a.phone.replace(/[^0-9]/g, ''), code, id: s.id, token: s.token, config: s.prepared || prepareApp(a) }) });
      const out = await res.json(); if (!res.ok) throw new Error(out.message);
      if (out.existing) return setExistingApp(out);
      if (!out.verified) throw new Error("Phone verification didn’t complete. Please try again.");
      trackMetaConversion(out.meta);
      startBuild(out.phone || a.phone, true, out.appCode);
    } catch (err) { setError(err.message || 'That code isn’t right.'); } finally { setBusy(false); }
  }

  // ---------- the question card for the current step ----------
  const matches = search.trim() ? Object.entries(INDUSTRIES).filter(([, v]) => !v.hidden && (v.label + ' ' + v.noun).toLowerCase().includes(search.trim().toLowerCase())).map(([k]) => k) : null;
  const chip = k => <button key={k} className="ch-chip" onClick={() => chooseIndustry(k)}><Icon name={meta(k).icon} size={15}/>{INDUSTRIES[k].label}</button>;
  const head = (tag, sub) => <div className="ch-card-head"><span>{tag}</span>{sub && <small>{sub}</small>}</div>;
  const toggle = v => {
    if (s.step === 'detail' && !multi.includes(v) && multi.length >= 12) { setError('Choose up to 12 options so your selections can all be saved.'); return; }
    setError(''); setMulti(x => x.includes(v) ? x.filter(y => y !== v) : [...x, v]);
  };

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
      <div className="ch-options">{INTENTS.map(([k, l]) => <button key={k} onClick={() => go('detail', { intent: k }, 'intent')}><Icon name={k === 'real' ? 'rocket' : k === 'business' ? 'building' : 'bulb'} size={15}/>{l.replace(/^\S+\s/, '')}<Icon name="chevronRight" size={13}/></button>)}</div></div>;
    if (s.step === 'first') card = <form className="ch-card" onSubmit={e => { e.preventDefault(); if (input.trim()) go('discover', { first: input.trim().slice(0, 40) }, 'first'); }}>
      {head('About you')}
      <div className="ch-input big"><input autoFocus value={input} onChange={e => setInput(e.target.value)} placeholder="Your first name" maxLength={40} autoComplete="given-name"/><button disabled={!input.trim()} aria-label="Continue"><Icon name="arrowRight" size={15}/></button></div></form>;
    if (s.step === 'business') card = <form className="ch-card" onSubmit={e => { e.preventDefault(); if (input.trim()) go('features', { business: input.trim().slice(0, 60) }, 'business'); }}>
      {head('Business name')}
      <div className="ch-input big"><input autoFocus value={input} onChange={e => setInput(e.target.value)} placeholder="Your business name" maxLength={60} autoComplete="organization"/><button disabled={!input.trim()} aria-label="Continue"><Icon name="arrowRight" size={15}/></button></div>
      {t.name && !input && <button type="button" className="ch-skip blue" onClick={() => setInput(t.name)}>Try “{t.name}”</button>}</form>;
    if (s.step === 'email') card = <form className="ch-card" onSubmit={e => { e.preventDefault(); const v = input.trim().toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return setError('Enter a valid email address.'); setS(st => ({ ...st, a: { ...st.a, email: v } })); save('email', { ...a, email: v }); sendCode(null, a.phone, s.metaConsent); }}>
      {head('Email', 'Last question')}
      <ul className="ch-checks">{['Your business details', 'Your app design'].map(x => <li key={x}><Icon name="check" size={12}/>{x}</li>)}</ul>
      <div className="ch-input big"><input autoFocus type="email" value={input} onChange={e => { setInput(e.target.value); setError(''); }} placeholder="you@business.com" autoComplete="email"/><button disabled={!input.trim() || busy} aria-label="Build my app"><Icon name="arrowRight" size={15}/></button></div></form>;
    if (s.step === 'detail') card = <div className="ch-card">
      {head('Your business', 'Choose up to 12 options')}
      <div className="ch-multi">{m.ask.options.map(o => <button key={o} aria-pressed={multi.includes(o)} className={multi.includes(o) ? 'on' : ''} onClick={() => toggle(o)}><i>{multi.includes(o) && <Icon name="check" size={11}/>}</i>{o}</button>)}</div>
      <div className="ch-input"><input value={other} onChange={e => setOther(e.target.value)} placeholder="Something else? Type it here" maxLength={60}/></div>
      <button className="ch-primary" disabled={(!multi.length && !other.trim()) || (multi.length >= 12 && Boolean(other.trim()))} onClick={() => go('business', { detail: [...multi, ...(other.trim() ? [other.trim()] : [])] }, 'detail')}>Continue <Icon name="arrowRight" size={14}/></button></div>;
    if (s.step === 'features') card = <div className="ch-card">
      {head('Your app', 'Screens that work best for a ' + t.noun)}
      <div className="ch-feats">{t.f.map(k => { const on = picked.includes(k); return <button key={k} aria-pressed={on} className={on ? 'on' : ''} onClick={() => setPicked(on ? picked.filter(x => x !== k) : picked.length >= 6 ? picked : [...picked, k])}>
        <span className="ch-fi"><Icon name={FEATURES[k].icon} size={15}/></span><span><b>{featureLabelForConfig({ i: ind, detail: a.detail }, k)}</b><small>{FEATURES[k].hint}</small></span><i>{on && <Icon name="check" size={11}/>}</i></button>; })}</div>
      <button className="ch-primary" disabled={!picked.length} onClick={() => go('style', { features: picked }, 'features')}>Continue with {picked.length} feature{picked.length === 1 ? '' : 's'} <Icon name="arrowRight" size={14}/></button></div>;
    if (s.step === 'style') {
      const moods = paletteMoods(t.color);
      const mood = moods.find(x => x[0] === look.mood) || moods[0];
      const hexOk = /^#[0-9a-f]{6}$/i.test(look.hex ?? look.color);
      const contrast = contrastWhite(look.color);
      card = <div className="ch-card">
        {head('Look & feel', 'Brand colors and style')}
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
        <button className="ch-primary" disabled={!hexOk} onClick={() => go('first', { color: look.color, colorName: look.name || (COLORS.find(([x]) => x.toLowerCase() === look.color.toLowerCase()) || [, 'Colour ' + look.color.toUpperCase()])[1], style: look.style }, 'style')}>Apply this look <Icon name="arrowRight" size={14}/></button></div>;
    }
    if (s.step === 'discover') card = <div className="ch-card">
      {head('How did you find us?', 'Select all that apply')}
      <div className="ch-multi">{DISCOVERY.filter(([, label]) => !['Google Maps', 'Website'].includes(label) && !label.startsWith('We')).map(([ic, l]) => <button key={l} aria-pressed={multi.includes(l)} className={multi.includes(l) ? 'on' : ''} onClick={() => toggle(l)}><i>{multi.includes(l) ? <Icon name="check" size={11}/> : <Icon name={ic} size={11}/>}</i>{l}</button>)}</div>
      <div className="ch-input"><input value={other} onChange={e => setOther(e.target.value)} placeholder="Something else? Tell me" maxLength={60}/></div>
      <button className="ch-primary" disabled={!multi.length && !other.trim()} onClick={() => go('contact', { discover: [...multi, ...(other.trim() ? [other.trim()] : [])] }, 'discover')}>Continue <Icon name="arrowRight" size={14}/></button></div>;
    if (s.step === 'contact' || s.step === 'phone') card = <form className="ch-card" onSubmit={e => {
 e.preventDefault();
 const consent=new FormData(e.currentTarget).get('metaConsent')==='yes';
 const digits=input.replace(/[^0-9]/g,'');
 const phone=input.trim().startsWith('+')||digits.length===11?'+'+digits:'+1'+digits;
 if(!/^\+1\d{10}$/.test(phone))return setError('Enter a valid US mobile number.');
 if(!consent)return setError('Please agree to share your details with Meta to continue.');
 go('email',{phone},'phone');
 setS(st=>({...st,metaConsent:consent}));
 }}>
      {head('Mobile number')}
      <div className="ch-input big ch-tel"><span className="ch-tel-prefix">US +1</span><input autoFocus type="tel" inputMode="tel" value={input} onChange={e => { setInput(e.target.value); setError(''); }} aria-label="US mobile number" placeholder="Mobile number" autoComplete="tel-national" maxLength={20}/></div>
      <MetaConsent required disabled={busy}/>
      <button className="ch-primary" disabled={!input.trim() || busy}>{busy ? (smsOn ? 'Sending code…' : 'Saving…') : smsOn ? 'Send my code' : 'Build my app'} <Icon name={smsOn ? 'plane2' : 'arrowRight'} size={14}/></button>
      <p className="ch-lock"><Icon name="lock" size={11}/> {smsOn ? 'We’ll text a 6-digit code to verify it’s you.' : 'We?ll use this number to set up your app.'}</p></form>;
    if (s.step === 'verify') card = <form className="ch-card" onSubmit={checkCode}>
      {head('Verify your number', 'Sent to ' + a.phone)}
      <label className="ch-code">{Array.from({ length: 6 }, (_, i) => <span key={i} className={i === code.length ? 'cur' : ''}>{code[i] || ''}</span>)}
        <input autoFocus inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={e => { const v = e.target.value.replace(/\D/g, '').slice(0, 6); setCode(v); setError(''); }} aria-label="6-digit code"/></label>
      <button className="ch-primary" disabled={code.length !== 6 || busy}>{busy ? 'Checking…' : 'Verify & build my app'} <Icon name="arrowRight" size={14}/></button>
      <div className="ch-row"><button type="button" className="ch-skip" disabled={cooldown > 0 || busy} onClick={resend}>{cooldown > 0 ? 'Resend code in ' + cooldown + 's' : 'Resend code'}</button><button type="button" className="ch-skip" onClick={() => { setS(st => ({ ...st, step: 'contact' })); setInput(''); setCode(''); }}>Change number</button></div></form>;
    if (existingApp && ['contact', 'email', 'verify'].includes(s.step)) card = <div className="ch-card">
      {head('You already built an app')}
      <p role="status">{existingApp.appCode ? 'Your original app is ready to open.'
        : existingApp.recoverySent ? 'We sent the link to the email used for your original app.'
        : 'Open the app from your original browser or contact support for help.'}</p>
      {existingApp.appCode && <Link className="ch-primary" href={'/app/' + existingApp.appCode}>Open my existing app <Icon name="arrowRight" size={14}/></Link>}
      {!existingApp.appCode && !existingApp.recoverySent && <a className="ch-ghost" href={'mailto:' + brand.email}>Contact support</a>}
      <button type="button" className="ch-skip" onClick={() => { setExistingApp(null); setS(st => ({ ...st, step: 'contact' })); setInput(''); setCode(''); }}>Use a different number</button>
    </div>;
    if (s.step === 'done' && s.code) card = <div className="ch-card ch-done">
      <span className="ch-done-ico"><Icon name="checkCircle" size={22}/></span>
      <h2>{a.business} is live</h2>
      <p>Your interactive app is built{a.first ? ', ' + a.first : ''}. Tap through every screen, then install it on your phone.</p>
      <div className="ch-done-btns"><Link className="ch-primary" href={'/app/' + s.code}>Open my app <Icon name="arrowRight" size={14}/></Link><Link className="ch-ghost" href={'/app/' + s.code + '#install'}><Icon name="mobile" size={14}/> Install on my phone</Link></div>
      <div className="ch-next"><b>Love it? Take it live.</b><p>Our team can turn this into the complete product your customers use: backend, payments and App Store launch.</p><a href={brand.phoneHref}>Call an App Engineer <Icon name="phoneCall" size={12}/></a></div></div>;
  }

  const appReady = s.step === 'done' && Boolean(s.code);
  const preparing = busy && s.step === 'email';
  const assembling = s.step === 'building';
  const appCfg = appReady ? decodeApp(s.code) : null;
  // The app as it stands from the answers so far: shown blurred behind the progress card, then revealed.
  const liveAnswers = s.step === 'features' ? { ...a, features: picked } : s.step === 'style' ? { ...a, color: look.color, style: look.style } : a;
  const draftCfg = !appCfg && liveAnswers.industry ? prepareApp(liveAnswers) : null;
  const liveCfg = appCfg || draftCfg;
  const name = a.business || 'Your app';
  const setupStatus = {
    confirm: 'Confirm your business type',
    intent: 'Choose your app goal',
    first: 'Add your display name',
    business: 'Name your business',
    email: 'Add your email to finish',
    detail: ind === 'restaurant' ? 'Choose what goes on your menu' : 'Add your business details',
    features: 'Choose your app screens',
    style: 'Choose your colors and style',
    discover: 'Add your launch details',
    logo: 'Confirm your branding',
    preparing: 'Applying your answers and branding',
    contact: 'Add your mobile number',
    phone: 'Add your mobile number',
    verify: 'Verify your mobile number to open the app',
    building: 'Opening your app',
  };
  const progress = ({ phone: 92, verify: 95, building: 98, done: 100 })[s.step]
    ?? Math.round(idx(s.step) / idx('phone') * 90);
  const status = setupStatus[s.step];
  const studio = <section className="bd-studio" aria-label={appCfg ? 'App preview' : 'Build status'}>
    <div className="bd-studio-top">
      <div className="bd-studio-title"><b>{name}</b><small>{t.label}</small></div>
      <div className="bd-studio-actions"><span className={'bd-status' + (!appCfg ? ' busy' : '')}>{appCfg ? 'Ready' : preparing ? 'Preparing' : assembling ? 'Opening' : s.step === 'verify' ? 'Verify phone' : 'In setup'}</span>
        {appCfg && <Link className="bd-mini-btn" href={'/app/' + s.code} target="_blank">Open app</Link>}
        <button className="bd-mini-btn mobile-only" onClick={() => setSheet(false)} aria-label="Return to chat"><Icon name="x" size={14}/></button>
      </div>
    </div>
    <div className={'bd-studio-body' + (appCfg && qr ? '' : ' bd-centered')}>
      <div className="bd-stage">
        <div className="bd-phone"><div className="bd-notch"/><div className="bd-screen">
          <div className={'bd-live' + (appCfg ? ' clear' : '')} aria-hidden={!appCfg || undefined} inert={!appCfg || undefined}>
            {appCfg ? <GeneratedApp key={s.code} cfg={appCfg} splash={false} engineer={<EngineerPop/>}/>
              : draftCfg && <GeneratedApp key="draft" cfg={draftCfg} splash={false}/>}
          </div>
          {!appCfg && <div className={'bd-buffer' + (liveCfg ? ' over' : '')}>
            <div className="bd-buffer-inner">
              <div className="bd-buffer-mark" aria-hidden="true">
                <span className={'bd-buffer-orbit' + (preparing || assembling ? ' active' : '')}/>
                <span className="bd-buffer-symbol"><img src="/brand/mark-dark.png" alt=""/></span>
              </div>
              <h2>{assembling ? 'Opening your app' : 'Preparing your app'}</h2>
              <p role="status">{status}</p>
              <div className="bd-buffer-meter">
                <div className="bd-buffer-track" role="progressbar" aria-label="App build progress" aria-valuenow={progress}>
                  <span style={{ width: progress + '%' }}/>
                </div>
                <span aria-hidden="true">{progress}%</span>
              </div>
            </div>
          </div>}
        </div></div>
      </div>
      {appCfg && qr && <aside className="bd-log">
        <div className="bd-qr"><img src={qr} alt="QR code to open the app on your phone"/><p><b>Scan to install</b>Open on your phone, then add it to your home screen.</p></div>
      </aside>}
    </div>
  </section>;

  return <div className={'ch' + (split ? ' split' : '') + (sheet ? ' preview-open' : '')}>
    <header className="ch-head">
      <Link href="/" className="ch-logo"><img src="/brand/logo-dark.png" alt="Hawk Horizon Apps"/></Link>
      <ol className="ch-stages" aria-label="Progress">{STAGES.map(([label, icon], i) => <li key={label} className={i < stageAt ? 'done' : i === stageAt ? 'on' : ''} aria-current={i === stageAt ? 'step' : undefined}>
        <span><Icon name={i < stageAt ? 'check' : icon} size={12}/></span><b><span className="ch-stage-long">{label}</span><span className="ch-stage-short">{MOBILE_STAGES[i]}</span></b></li>)}</ol>
      <p className="ch-stage-m">Step {stageAt + 1} of 5 · {STAGES[stageAt][0]}</p>
      <div className="ch-tools">
        <button type="button" className={'ch-expert' + (expertCue ? ' ch-expert-cue' : '')} onClick={() => setHelp('expert')} data-cta="build_header_expert" aria-haspopup="dialog"><Icon name="chat" size={16}/><span>Talk to an Expert</span>{expertCue && <span className="ch-expert-pointer" aria-hidden="true"><Icon name="arrowRight" size={20}/></span>}</button>
        <button onClick={restart} aria-label="Start a new app" title="Start a new app"><Icon name="refresh" size={14}/></button>
        <Link href="/" aria-label="Close" title="Close" onClick={event => { if (idx(s.step) >= idx('detail') && s.step !== 'done') { event.preventDefault(); setHelp('exit'); } }}><Icon name="x" size={14}/></Link>
      </div>
    </header>
    <div className="ch-body">
      <main className="ch-chat" id="build-chat" aria-label="Build conversation">
        <div className="ch-col" ref={col}><div className="ch-inner">
          <p className="ch-time">Today at {new Date(s.at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</p>
          {messages.slice(0, Math.min(shown + (started ? 1 : 0), messages.length)).map((msg, i) => {
            const live = i === shown;
            const first = msg.kind !== 'me' && (i === 0 || messages[i - 1].kind === 'me');
            if (msg.kind === 'me') return <div key={i} className="ch-me">{msg.icon && <Icon name={msg.icon} size={13}/>}{msg.text}</div>;
            return <div key={i} className={'ch-bot' + (first ? ' first' : '')}>
              {first ? <img className="ch-ava" src="/brand/mark-dark.png" alt=""/> : <span className="ch-ava"/>}
              <div className="ch-bot-text">{live ? <Typed text={msg.text} onDone={next}/> : <Rich text={msg.text}/>} {i === 0 && !live && <BuildIntro/>}</div>
            </div>;
          })}
          {(preparing || assembling) && <p className="bd-mobile-progress" role="status">{status} · {progress}%</p>}
          {card && <div className="ch-card-wrap">{card}</div>}
          {error && <p className="ch-error" role="alert">{error}</p>}
        </div></div>
      </main>
      <div id="build-preview" className={'bd-side' + (sheet ? ' open' : '')}>{studio}</div>
    </div>
    {help && <BuildHelp mode={help} onMode={setHelp} appCode={s.code} appName={a.business || 'Your app idea'} businessType={a.industry ? t.noun : 'business'}/> }
    <nav className="ch-mobile-tabs" aria-label="Builder views"><button type="button" className={!sheet ? 'on' : ''} aria-pressed={!sheet} aria-controls="build-chat" onClick={() => setSheet(false)}><Icon name="chat" size={19}/><span>Chat</span></button><button type="button" className={sheet ? 'on' : ''} aria-pressed={sheet} aria-controls="build-preview" onClick={() => setSheet(true)}><Icon name="mobile" size={19}/><span>Preview</span>{appReady && <i aria-label="App ready"/>}</button></nav>
  </div>;
}
