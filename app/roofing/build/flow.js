'use client';
import MetaConsent from '../../meta-consent';
import { trackMetaConversion } from '../../meta-pixel';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import QRCode from 'qrcode';
import Icon from '../../home/icons';
import GeneratedApp from '../../app/generated';
import { EngineerPop } from '../../app/shell';
import { brand } from '../../home/content';
import { contrastWhite, shades, paletteMoods } from '../../build/parts';
import {
  ARCHETYPES, COLORS, DISCOVERY, FEATURES, INDUSTRIES, STYLES,
  decodeApp, meta, normalizeApp, resolveIndustry,
} from '../../../lib/templates';


import { ROOF_SPECIALTIES, ROOF_GROUPS, ROOF_GOALS, ROOF_SERVICES, ROOF_MATERIALS, ROOF_PROPERTIES, ROOF_OPERATIONS, ROOF_FEATURE_LABELS, ROOF_FEATURE_HINTS, roofSpecialty, roofFeatures, roofDetails, roofLabels, roofingConfig, inferRoofSpecialty } from '../../../lib/roofing';
const US_STATES='AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY DC AS GU MP PR VI'.split(' ');
const ROOF_QUESTIONS=[
 ['detail','work',ROOF_SERVICES,'Which roofing services do you offer?','materials'],
 ['materials','materials',ROOF_MATERIALS,'Which roof systems do you work with?','properties'],
 ['properties','properties',ROOF_PROPERTIES,'Which property types do you serve?','area'],
];

const KEY = 'hh-roofing-build-v1';
const STEPS = ['industry', 'confirm', 'intent', 'detail', 'materials', 'properties', 'area', 'operations', 'business', 'features', 'style', 'first', 'discover', 'contact', 'email', 'phone', 'verify', 'building', 'done'];
const STAGES = [
 ['Your roofing business', 'roof', ['industry', 'confirm', 'intent', 'detail', 'materials', 'properties', 'area', 'operations', 'business']],
 ['Your app', 'layers', ['features']],
 ['Look & feel', 'palette', ['style']],
 ['About you', 'user', ['first', 'discover', 'contact', 'email']],
 ['Launch', 'rocket', ['phone', 'verify', 'building', 'done']],
];
const hex = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => b.toString(16).padStart(2, '0')).join('');
const fresh = () => ({ id: crypto.randomUUID(), token: hex(24), step: 'industry', a: { industry: 'roofing' }, at: Date.now() });
const idx = k => STEPS.indexOf(k);
const after = (s, k) => idx(s.step) > idx(k);
const colorName = c => (COLORS.find(([x]) => x.toLowerCase() === (c || '').toLowerCase()) || [c, 'Custom colour'])[1];
const list = arr => arr.length < 2 ? arr.join('') : arr.slice(0, -1).join(', ') + ' and ' + arr.at(-1);

const selectedFeatures = answers => answers.features?.length ? answers.features : roofFeatures(answers);
function initialLook(answers) {
  const template = roofSpecialty(answers.specialty);
  return { mood: 'rec', color: answers.color || template.color, style: answers.style || (template.layout === 'showcase' ? 'elegant' : 'modern') };
}

function prepareApp(answers) { return normalizeApp(roofingConfig(answers)); }

// The conversation so far, rebuilt from the answers (so a reload restores it exactly).
function transcript(s) {
 const a=s.a,t=roofSpecialty(a.specialty),at=k=>idx(s.step)>=idx(k);
 const out=[{kind:'bot',text:'Hi, I am Hawk. Let us build an app for your roofing business. Which roofing work is your main specialty?'}];
 const bot=text=>out.push({kind:'bot',text}),me=text=>out.push({kind:'me',text});
 if(after(s,'industry'))me(a.idea||t.label);
 if(a.inferred&&at('confirm')){bot('Start with a **'+t.label+'** app? You can choose all your services next.');if(after(s,'confirm'))me('Yes');}
 if(at('intent'))bot('What should your roofing app help you achieve first?');
 if(after(s,'intent'))me(ROOF_GOALS.find(x=>x.id===a.intent)?.label||'Roofing leads');
 for(const [step,key,catalog,q] of ROOF_QUESTIONS){if(at(step))bot(q);if(after(s,step))me(list(roofLabels(catalog,a[key]||[])));}
 if(at('area'))bot('Where in the US do you work, and how does your roofing team operate?');
 if(after(s,'area'))me(a.area+' ? '+(a.size==='large'?'Multiple crews':a.size==='solo'?'Owner operated':'Small team')+' ? '+(a.urgency==='urgent'?'Urgent requests accepted':'Scheduled work'));
 if(at('operations'))bot('What should customers be able to request or follow in the app?');
 if(after(s,'operations'))me(list(roofLabels(ROOF_OPERATIONS,a.operations||[])));
 if(at('business'))bot('What is your roofing business name?');if(after(s,'business'))me(a.business);
 if(at('features'))bot('Choose the roofing screens you want in your app.');if(after(s,'features'))me(list((a.features||[]).map(k=>ROOF_FEATURE_LABELS[k])));
 if(at('style'))bot('Which colors and style fit your roofing brand?');if(after(s,'style'))me((a.colorName||colorName(a.color))+' ? '+(STYLES.find(([k])=>k===a.style)||STYLES[0])[1]);
 if(at('first'))bot('What should I call you?');if(after(s,'first'))me(a.first);
 if(at('discover'))bot('How did you find our roofing app builder?');if(after(s,'discover'))me(list(a.discover||[]));
 if(at('contact'))bot('What is your US mobile number?');if(after(s,'contact'))me(a.phone);
 if(at('email'))bot('Last question: what is your business email?');if(after(s,'email'))me(a.email);
 if(s.sms&&at('verify'))bot('Enter the 6-digit code sent to '+a.phone+'.');
 if(at('building'))bot('Preparing your roofing app with your services, roof systems and branding.');
 if(at('done'))bot('**'+a.business+'** is ready to open and install.');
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
        const cat = ROOF_SPECIALTIES.some(x => x.id === seed.category) ? seed.category : '';
    if (idea || cat) {
      state = { ...fresh(), token: state.token, step: idea ? 'confirm' : 'intent', a: { industry: 'roofing', specialty: cat || inferRoofSpecialty(idea), idea: idea?.slice(0, 300) || '', inferred: Boolean(idea) } };
      history.replaceState(null, '', '/roofing/build');
    }
    if (['phone', 'verify', 'building'].includes(state.step)) state = { ...state, step: 'contact', code: undefined, sms: false };
    if (state.step === 'features') setPicked(selectedFeatures(state.a));
    if (state.step === 'style') setLook(initialLook(state.a));
    const pending = ROOF_QUESTIONS.find(([key]) => key === state.step);
    if (pending) setMulti(state.a[pending[1]] || roofSpecialty(state.a.specialty)[pending[1]] || []);
    if (state.step === 'operations') setMulti(state.a.operations || ['photos','inspect','estimate','updates']);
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
  const specialty = roofSpecialty(a.specialty);
  const t = { ...INDUSTRIES.roofing, name: specialty.name, color: specialty.color, label: specialty.label, noun: 'roofing business' };
  const m = meta(ind);
  const split = idx(s.step) >= idx('confirm');
  const stageAt = STAGES.findIndex(([, , steps]) => steps.includes(s.step));

  function save(step, data) {
    const body = JSON.stringify({ id: s.id, token: s.token, step, data: { ...data, detailQ: 'Roofing: specialty, services, systems, properties, area and customer workflow' } });
    const send = () => fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body }).catch(() => {});
    saveQueue.current = saveQueue.current.then(send);
    return saveQueue.current;
  }
  function go(step, patch = {}, saveAs) {
    const a2 = { ...a, ...patch };
    a2.detail = roofDetails(a2);
    if (saveAs) save(saveAs, a2);
    setError(''); setInput(''); setOther('');
    const q = ROOF_QUESTIONS.find(([key]) => key === step);
    setMulti(q ? (a2[q[1]] || roofSpecialty(a2.specialty)[q[1]] || []) : step === 'operations' ? (a2.operations || ['photos','inspect','estimate','updates']) : []);
    if (step === 'features') setPicked(selectedFeatures(a2));
    if (step === 'style') setLook(initialLook(a2));
    setS(st => ({ ...st, a: a2, step }));
  }
  const chooseIndustry = key => go('intent', { industry: 'roofing', specialty: key, idea: '', inferred: false, work: undefined, materials: undefined, properties: undefined, features: undefined, color: undefined, style: undefined }, 'industry');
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
  const head = (tag, sub) => <div className="ch-card-head"><span>{tag}</span>{sub && <small>{sub}</small>}</div>;
  const toggle = v => setMulti(x => x.includes(v) ? x.filter(y => y !== v) : [...x, v]);

  let card = null;
  if (ready) {
    if (s.step === 'industry') card = <div className="ch-card">
      {head('Your roofing specialty', 'Choose your main focus. Add your other services next.')}
      <div className="ch-search"><Icon name="search" size={15}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search roofing: metal, storm, commercial?" aria-label="Search roofing specialties"/></div>
      {ROOF_GROUPS.map(([group,keys])=>{const filtered=keys.filter(k=>(roofSpecialty(k).label+' '+group).toLowerCase().includes(search.toLowerCase()));return filtered.length>0&&<div key={group}><p className="ch-sub">{group}</p><div className="ch-chips">{filtered.map(k=><button key={k} className="ch-chip" onClick={()=>chooseIndustry(k)}><Icon name="roof" size={15}/>{roofSpecialty(k).label}</button>)}</div></div>;})}
      {!ROOF_SPECIALTIES.some(t=>(t.label+' '+t.group).toLowerCase().includes(search.toLowerCase()))&&<p className="ch-sub">Describe your roofing business below to get started.</p>}
      <form className="ch-describe" onSubmit={e=>{e.preventDefault();const v=input.trim();if(v.length<3)return setError('Tell us a little more about your roofing business.');go('confirm',{industry:'roofing',specialty:inferRoofSpecialty(v),idea:v.slice(0,300),inferred:true},'industry');}}><div className="ch-input"><input value={input} onChange={e=>setInput(e.target.value)} placeholder="Or describe it: metal roofs and storm repairs in Dallas" maxLength={300} aria-label="Describe your roofing business"/><button disabled={!input.trim()} aria-label="Continue"><Icon name="arrowRight" size={15}/></button></div></form>
    </div>;
    if (s.step === 'confirm') card = <div className="ch-card">{head('Your starting specialty')}<div className="ch-pick"><span style={{background:t.color}}><Icon name="roof" size={18}/></span><div><b>{t.label}</b><small>You can add other roofing services in the next steps.</small></div></div><div className="ch-options"><button className="primary" onClick={()=>go('intent',{},'industry')}>Yes, continue<Icon name="check" size={14}/></button><button onClick={()=>go('industry',{specialty:'',inferred:false})}>Choose another roofing specialty</button></div></div>;
    if (s.step === 'intent') card = <div className="ch-card">{head('Your roofing app goal')}<div className="ch-options">{ROOF_GOALS.map(goal=><button key={goal.id} onClick={()=>go('detail',{intent:goal.id},'intent')}><Icon name="roof" size={16}/><span><b>{goal.label}</b><small style={{display:'block',fontSize:11,marginTop:4}}>{goal.description}</small></span><Icon name="chevronRight" size={13}/></button>)}</div></div>;
    if (s.step === 'first') card = <form className="ch-card" onSubmit={e => { e.preventDefault(); if (input.trim()) go('discover', { first: input.trim().slice(0, 40) }, 'first'); }}>
      {head('About you')}
      <div className="ch-input big"><input autoFocus value={input} onChange={e => setInput(e.target.value)} placeholder="Your first name" maxLength={40} autoComplete="given-name"/><button disabled={!input.trim()} aria-label="Continue"><Icon name="arrowRight" size={15}/></button></div></form>;
    if (s.step === 'business') card = <form className="ch-card" onSubmit={e => { e.preventDefault(); if (input.trim()) go('features', { business: input.trim().slice(0, 60) }, 'business'); }}>
      {head('Business name')}
      <div className="ch-input big"><input autoFocus value={input} onChange={e => setInput(e.target.value)} placeholder="Your business name" maxLength={60} autoComplete="organization"/><button disabled={!input.trim()} aria-label="Continue"><Icon name="arrowRight" size={15}/></button></div>
      {t.name && !input && <button type="button" className="ch-skip blue" onClick={() => setInput(t.name)}>Try “{t.name}”</button>}</form>;
    if (s.step === 'email') card = <form className="ch-card" onSubmit={e => { e.preventDefault(); const v = input.trim().toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return setError('Enter a valid email address.'); setS(st => ({ ...st, a: { ...st.a, email: v } })); save('email', { ...a, email: v }); sendCode(null, a.phone, s.metaConsent); }}>
      {head('Business email', smsOn ? 'Then verify your US mobile number' : 'Last question')}
      <ul className="ch-checks">{['Your business details', 'Your app design'].map(x => <li key={x}><Icon name="check" size={12}/>{x}</li>)}</ul>
      <div className="ch-input big"><input autoFocus type="email" value={input} onChange={e => { setInput(e.target.value); setError(''); }} placeholder="you@business.com" autoComplete="email"/><button disabled={!input.trim() || busy} aria-label="Build my app"><Icon name="arrowRight" size={15}/></button></div></form>;
    const question = ROOF_QUESTIONS.find(([key])=>key===s.step);
    if(question || s.step==='operations'){
      const [step,key,catalog,q,nextStep]=question||['operations','operations',ROOF_OPERATIONS,'What should customers be able to do?','business'];
      card=<div className="ch-card">{head(q,'Select up to 6. Recommended options are already selected.')}<div className="ch-multi">{catalog.map(option=><button key={option.id} aria-pressed={multi.includes(option.id)} className={multi.includes(option.id)?'on':''} onClick={()=>setMulti(x=>x.includes(option.id)?x.filter(y=>y!==option.id):x.length<6?[...x,option.id]:x)}><i>{multi.includes(option.id)&&<Icon name="check" size={11}/>}</i><span>{option.label}{option.description&&<small style={{display:'block',fontSize:10,marginTop:4}}>{option.description}</small>}</span></button>)}</div><p className="ch-sub">{multi.length} of 6 selected</p><button className="ch-primary" disabled={!multi.length} onClick={()=>go(nextStep,{[key]:multi},'detail')}>Continue<Icon name="arrowRight" size={14}/></button></div>;
    }
    if(s.step==='area')card=<form className="ch-card" onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget),area=String(f.get('area')||'').trim();if(!/^.{2,},\s*[A-Z]{2}(?:\s+\d{5})?$/i.test(area))return setError('Enter your US city and two-letter state, for example Austin, TX.');const state=area.match(/,\s*([a-z]{2})/i)?.[1].toUpperCase();if(!US_STATES.includes(state))return setError('Choose a valid US state or DC.');go('operations',{area,size:f.get('size'),urgency:f.get('urgency')},'detail');}}>
      {head('Your US service area','City and state, for example Austin, TX')}
      <div className="ch-input big"><input name="area" required defaultValue={a.area||''} placeholder="City, ST" maxLength={45} autoComplete="address-level2" aria-label="US service area"/></div>
      <label className="ch-sub" htmlFor="roof-size">Your team</label><select id="roof-size" name="size" className="rf-build-select" defaultValue={a.size||'small'}><option value="solo">Owner operated</option><option value="small">Small roofing team</option><option value="large">Multiple crews / locations</option></select>
      <label className="ch-sub" htmlFor="roof-urgency">Service availability</label><select id="roof-urgency" name="urgency" className="rf-build-select" defaultValue={a.urgency||'scheduled'}><option value="scheduled">Scheduled inspections and projects</option><option value="urgent">We also accept urgent roof-service requests</option></select>
      <button className="ch-primary">Continue<Icon name="arrowRight" size={14}/></button>
    </form>;
    if (s.step === 'features') card = <div className="ch-card">
      {head('Your app', 'Screens that work best for a ' + t.noun)}
      <div className="ch-feats">{t.f.map(k => { const on = picked.includes(k); return <button key={k} aria-pressed={on} className={on ? 'on' : ''} onClick={() => setPicked(on ? picked.filter(x => x !== k) : picked.length >= 6 ? picked : [...picked, k])}>
        <span className="ch-fi"><Icon name={FEATURES[k].icon} size={15}/></span><span><b>{ROOF_FEATURE_LABELS[k]}</b><small>{ROOF_FEATURE_HINTS[k]}</small></span><i>{on && <Icon name="check" size={11}/>}</i></button>; })}</div>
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
      <button className="ch-primary" disabled={!input.trim() || busy}>{busy ? 'Saving…' : 'Continue to email'} <Icon name={smsOn ? 'plane2' : 'arrowRight'} size={14}/></button>
      <p className="ch-lock"><Icon name="lock" size={11}/> {smsOn ? 'Next, add your email. Then we will text a verification code.' : 'Next, add your email to finish your roofing app.'}</p></form>;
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
      <h2>{a.business} is ready</h2>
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
  const name = a.business || 'Your roofing app';
  const setupStatus = {
    confirm: 'Confirm your business type',
    intent: 'Choose your app goal',
    first: 'Add your display name',
    business: 'Name your business',
    email: 'Add your email to finish',
    detail: 'Choose your roofing services',
    materials: 'Choose your roof systems', properties: 'Choose the properties you serve', area: 'Add your US coverage area', operations: 'Choose customer workflows',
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
        <button className="bd-mini-btn mobile-only" onClick={() => setSheet(false)} aria-label="Close build status"><Icon name="x" size={14}/></button>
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

  return <div className={'ch rf-build' + (split ? ' split' : '')}>
    <header className="ch-head">
      <Link href="/roofing" className="ch-logo"><img src="/brand/logo-dark.png" alt="Hawk Horizon Apps"/></Link>
      <ol className="ch-stages" aria-label="Progress">{STAGES.map(([label, icon], i) => <li key={label} className={i < stageAt ? 'done' : i === stageAt ? 'on' : ''} aria-current={i === stageAt ? 'step' : undefined}>
        <span><Icon name={i < stageAt ? 'check' : icon} size={12}/></span><b>{label}</b></li>)}</ol>
      <p className="ch-stage-m">Step {stageAt + 1} of 5 · {STAGES[stageAt][0]}</p>
      <div className="ch-tools">
        <button onClick={restart} aria-label="Start a new app" title="Start a new app"><Icon name="refresh" size={14}/></button>
        <Link href="/roofing" aria-label="Close" title="Close"><Icon name="x" size={14}/></Link>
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
              <div className="ch-bot-text">{live ? <Typed text={msg.text} onDone={next}/> : <Rich text={msg.text}/>}</div>
            </div>;
          })}
          {(preparing || assembling) && <p className="bd-mobile-progress" role="status">{status} · {progress}%</p>}
          {card && <div className="ch-card-wrap">{card}</div>}
          {error && <p className="ch-error" role="alert">{error}</p>}
        </div></div>
      </main>
      {split && <div className={'bd-side' + (sheet ? ' open' : '')}>{studio}</div>}
    </div>
    {split && !sheet && <button className="bd-preview-fab" onClick={() => setSheet(true)}><Icon name="mobile" size={15}/> {appCfg ? 'Preview app' : 'Build status'}</button>}
  </div>;
}
