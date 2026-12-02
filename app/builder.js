'use client';
import { useEffect, useRef, useState } from 'react';
import { categories, features } from '../lib/model';
import { answerLabel, question, stages } from '../lib/chat';
import Header from './header';
import AccountForm from './account-form';

async function request(path, body) {
  const response = await fetch(path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : { cache: 'no-store' });
  const result = await response.json();
  if (!response.ok) throw new Error(result.message);
  return result;
}
export default function Builder({ seed, signedIn }) {
  const [state, setState] = useState(null);
  const [edit, setEdit] = useState(null);
  const [input, setInput] = useState(seed.idea);
  const [custom, setCustom] = useState(seed.category === 'Other business');
  const [selected, setSelected] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const retry = useRef(null);
  const start = useRef(false);
  const end = useRef(null);

  async function save(index, value, snapshot = state) {
    setBusy(true);
    setError('');
    const payload = { id: stages[index], value, version: snapshot.version };
    const signature = JSON.stringify(payload);
    const operation = retry.current?.signature === signature ? retry.current.operation : crypto.randomUUID();
    retry.current = { signature, operation };
    try {
      setState(await request('/api/draft', { ...payload, operation }));
      retry.current = null;
      setEdit(null);
      setInput('');
      setCustom(false);
      setSelected([]);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    if (start.current) return;
    start.current = true;
    request('/api/draft').then(snapshot => snapshot.answers.length ? snapshot : request('/api/draft', { id: 'start' })).then(snapshot => {
      setState(snapshot);
      if (!snapshot.answers.length && (seed.idea.trim() || (Object.hasOwn(categories, seed.category) && seed.category !== 'Other business'))) {
        save(0, { idea: seed.idea, category: seed.category }, snapshot);
      }
    }).catch(failure => setError(failure.message));
  }, [seed]);
  const index = edit ?? state?.answers.length ?? 0;
  useEffect(() => { if (index > 0) end.current?.scrollIntoView({ block: 'nearest' }); }, [index]);
  const q = question(index, state?.answers || []);
  const values = state?.answers || [];

  function editStep(position) {
    const value = values[position].value;
    setEdit(position);
    setInput(position === 0 ? value.idea : typeof value === 'string' ? value : '');
    setCustom(position === 0 && value.category === 'Other business');
    setSelected(Array.isArray(value) ? value : []);
    setError('');
  }
  async function openPreview() {
    setBusy(true);
    setError('');
    try {
      const result = await request('/api/preview', { action: 'claim' });
      location.assign('/generate/' + result.id);
    } catch (failure) {
      setError(failure.message);
      setBusy(false);
    }
  }
  const featureOptions = q?.choices || [];
  const colorNames = ['Violet','Forest green','Terracotta','Navy','Berry'];
  return <><Header signedIn={signedIn}/><main className="workspace hawks-chat">
    <aside className="intro"><h1>Build your <em>app preview.</em></h1><p>Tell Hawks what you do and what your customers need. Each answer is saved here as you go.</p><ol className="builder-roadmap"><li>Share what your business does</li><li>Choose the customer experience</li><li>Open your preview on any device</li></ol>
      <div className="mini-phone" aria-hidden="true"><div className="notch"/><div className="mini-top">◢ <span>•••</span></div><div className="mini-hero"><strong>{values[2]?.value || 'Your business'}</strong><span>{values[0]?.value.category || 'Made for your customers'}</span></div><div className="mini-lines"><i/><i/><i/></div><div className="mini-cta" style={{ background: values[6]?.value || '#214e43' }}/></div>
    </aside>
    <section className="chat" aria-label="Hawks guided builder">
      <div className="chat-header"><div className="avatar" aria-hidden="true">✦</div><div><strong>Hawks builder</strong><small>{q ? 'Step ' + (index + 1) + ' of ' + stages.length + ' · ' + Math.round(index / stages.length * 100) + '%' : 'Account'}</small></div>
      {values.length > 0 && !state.pending && <button className="plain back" disabled={busy || index === 0} onClick={() => editStep(index - 1)}>← Back</button>}</div>
      <progress max={stages.length} value={index} aria-label="Builder progress"/>
      <div className="transcript">
        {values.map((entry, position) => <div className="turn" key={entry.id}><p className="bubble">{entry.text}</p><div className="answer-row"><p className="answer">{answerLabel(entry.value)}</p>{!state.pending && <button className="plain" disabled={busy} onClick={() => editStep(position)} aria-label={'Edit ' + entry.id}>Edit</button>}</div></div>)}
        {!state && !error && <p role="status">Loading your draft…</p>}
        {state && <fieldset disabled={busy} className="chat-controls">
          <div className="current" aria-live="polite"><h2>{q?.text || (state.pending ? 'Confirm your email' : 'Your preview is next.')}</h2></div>
          {edit !== null && <button className="plain" onClick={() => { setEdit(null); setInput(''); setCustom(false); setSelected([]); }}>Cancel edit</button>}
          {index === 0 && !custom && <div className="choices categories">{Object.keys(categories).map(category => <button key={category} data-emoji={({'Coffee shop':'☕','Roofing':'🏠','Restaurant':'🍽️','Salon':'💇','Other business':'💡'})[category]} onClick={() => category === 'Other business' ? setCustom(true) : save(index, { category })}>{category}</button>)}</div>}
          {[0,2,5].includes(index) && <form className="composer" onSubmit={event => { event.preventDefault(); save(index, index === 0 ? { idea: input, category: custom ? 'Other business' : '' } : input); }}>
            <input aria-label={q.text} value={input} onChange={event => setInput(event.target.value)} maxLength={[300,0,80,0,0,450][index]} required={index !== 5} placeholder={index === 0 ? 'Describe your business idea' : index === 2 ? 'Business name' : 'Comma-separated items, or leave blank'}/>
            <button className="primary">Continue</button>
          </form>}
          {index === 0 && custom && <button className="plain" onClick={() => setCustom(false)}>Show industries</button>}
          {[1,3,4].includes(index) && <div className="choices">{featureOptions.map(key => <button key={key} aria-pressed={index === 4 ? selected.includes(key) : undefined} onClick={() => index === 4 ? setSelected(selected.includes(key) ? selected.filter(item => item !== key) : [...selected,key]) : save(index,key)}>{features[key]?.label || key}<span>{index === 4 ? selected.includes(key) ? '✓' : '+' : '↗'}</span></button>)}</div>}
          {index === 4 && <button className="primary" disabled={!selected.length} onClick={() => save(index,selected)}>Continue</button>}
          {index === 6 && <div className="swatches">{featureOptions.map((color,i) => <button key={color} title={colorNames[i]} aria-label={colorNames[i]} style={{ background: color }} onClick={() => save(index,color)}/>)}</div>}
          {!q && (state.pending ? <p>Open the confirmation link in this browser, or <a href="/login">log in</a> after confirming.</p> : signedIn ? <button className="primary" onClick={openPreview}>Generate my preview</button> : <AccountForm signup/>)}
        </fieldset>}
        {error && <p className="error" role="alert">{error} {!state && <button className="plain" onClick={() => location.reload()}>Try again</button>}</p>}
        <div ref={end}/>
      </div>
    </section>
  </main></>;
}
