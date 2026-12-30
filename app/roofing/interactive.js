'use client';
import { useEffect,useId,useRef,useState } from 'react';
import Link from 'next/link';
import Icon from '../home/icons';
import { Logo } from '../home/interactive';
import { Phone } from '../home/phones';
import { brand } from '../home/content';
import GeneratedApp from '../app/generated';
import { normalizeApp } from '../../lib/templates';
import { ROOF_SPECIALTIES,ROOF_GROUPS,ROOF_FEATURE_LABELS,roofSpecialty,roofingConfig,roofingProfile } from '../../lib/roofing';

export function RoofingPhone({specialty='residential',eager=false}){
 const ref=useRef(null),[show,setShow]=useState(eager);
 useEffect(()=>{if(show||!ref.current)return;const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){setShow(true);observer.disconnect();}},{rootMargin:'250px'});observer.observe(ref.current);return()=>observer.disconnect();},[show]);
 const cfg=normalizeApp(roofingConfig({specialty,area:'Austin, TX',operations:['photos','inspect','estimate','updates','portfolio']}));
 return <div ref={ref} className="hx-phone-wrap"><Phone><div className="hx-app-fit">{show?<GeneratedApp key={specialty} cfg={cfg} splash={false} compact/>:<div className="hx-app-skel"/>}</div></Phone></div>;
}
export function HeroForm(){const id=useId();return <><form className="hx-ask" action="/roofing/build"><label className="sr" htmlFor={id}>Describe your roofing business</label><div className="hx-askbox"><input id={id} name="idea" placeholder="Metal roofs and storm repairs in Dallas..." required minLength={3} maxLength={300}/><button type="submit" className="ready" aria-label="Build my roofing app">Build my app<Icon name="arrowRight" size={15}/></button></div></form><div className="rf-examples">Start with <Link href="/roofing/build?category=residential">Residential</Link><Link href="/roofing/build?category=commercial">Commercial</Link><Link href="/roofing/build?category=storm">Storm restoration</Link></div></>;}
export function HeroPhone(){
 const demos=['residential','commercial','storm','metal','gutters'],[i,setI]=useState(0),t=roofSpecialty(demos[i]);
 return <div className="hx-hp"><div className="hx-hp-phone"><RoofingPhone specialty={t.id} eager/></div><div className="hx-glass hx-hp-chat"><header><span className="hx-chip"><Icon name="roof" size={14}/></span><small>Your roofing business</small></header><p>{t.label}, with your services and your brand.</p></div><div className="hx-glass hx-hp-log"><header><span className="hx-chip"><Icon name="check" size={14}/></span><small>Roofing app preview</small></header><ul>{['Your roofing services','Inspection & estimate requests','Customer project milestones'].map(x=><li key={x}><Icon name="check" size={12}/>{x}</li>)}</ul></div><div className="hx-hp-dots">{demos.map((id,n)=><button key={id} aria-label={roofSpecialty(id).label} aria-pressed={n===i} className={n===i?'on':''} onClick={()=>setI(n)}/>)}</div></div>;
}
export function AppRail(){const demos=['residential','commercial','storm','metal','tile','gutters','maintenance','flat'];return <div className="hx-rail-wrap swipe"><div className="hx-rail-sticky"><div className="hx-rail rf-rail">{demos.map(id=>{const t=roofSpecialty(id);return <article key={id} className="hx-rail-card"><div className="hx-rail-stage" style={{'--c':t.color}}><RoofingPhone specialty={id}/></div><div className="hx-rail-cap"><small>Interactive sample · {t.label}</small><b>{t.name}</b><p>{t.tagline}</p><Link href={'/roofing/build?category='+id}>Build my {t.label.toLowerCase()} app<Icon name="arrowRight" size={14}/></Link></div></article>;})}</div></div></div>;}
export function Explorer(){
 const [group,setGroup]=useState(0),[id,setId]=useState('residential'),t=roofSpecialty(id),cfg=roofingConfig({specialty:id}),p=roofingProfile(cfg);
 return <div className="hx-cfg"><div className="hx-cfg-tabs-wrap"><div className="hx-cfg-tabs" aria-label="Roofing groups">{ROOF_GROUPS.map(([label,keys],i)=><button key={label} aria-pressed={group===i} className={group===i?'on':''} onClick={()=>{setGroup(i);setId(keys[0]);}}>{label}</button>)}</div></div><div className="hx-cfg-grid"><div className="hx-cfg-list" aria-label="Roofing specialties"><p className="hx-cfg-h">{ROOF_GROUPS[group][0]}</p>{ROOF_GROUPS[group][1].map(key=><button key={key} aria-pressed={id===key} className={id===key?'on':''} style={{'--c':roofSpecialty(key).color}} onClick={()=>setId(key)}><span className="hx-cfg-ico"><Icon name="roof" size={15}/></span><b>{roofSpecialty(key).label}</b></button>)}</div><div className="hx-cfg-stage"><div className="hx-cfg-phone"><RoofingPhone specialty={id}/></div></div><div className="hx-cfg-info"><p className="hx-cfg-h">Sample roofing app</p><h3>{t.name}</h3><p className="hx-cfg-tag">{t.tagline}</p><p className="hx-cfg-sub">Roof systems</p><p className="rf-system-list">{p.materialLabels.join(' · ')}</p><ul>{cfg.f.map(f=><li key={f}><Icon name="check" size={13}/>{ROOF_FEATURE_LABELS[f]}</li>)}</ul><Link className="hx-btn-dark" href={'/roofing/build?category='+id}>Build this roofing app<Icon name="arrowRight" size={15}/></Link></div></div></div>;
}
export function HowItWorks(){const [step,setStep]=useState(0),steps=[['Your roofing business','Pick a roofing specialty, services, materials and property types.'],['Your customer journey','Choose estimates, storm intake, project updates and the look of your app.'],['Open your roofing app','Add your US mobile number and email. Verify when enabled, then open and install.']];return <div className="hx-how rf-how"><ol className="hx-how-steps">{steps.map(([title,copy],i)=><li key={title} className={i===step?'on':''}><button onClick={()=>setStep(i)} aria-current={i===step?'step':undefined}><span className="hx-how-top"><span className="hx-how-ico"><Icon name={i===0?'roof':i===1?'layers':'mobile'} size={16}/></span><span className="hx-num">0{i+1}</span></span><b>{title}</b><p>{copy}</p></button></li>)}</ol><div className="hx-win"><div className="hx-win-bar"><span/><span/><span/><p>hawkhorizon.app/roofing/build</p></div><div className={'hx-win-body s'+step}><div className="hx-win-chat"><p className="bot">Which roofing work do you specialize in?</p><p className="me">Residential roofs and storm restoration</p>{step>=1&&<><p className="bot">Which systems and services do you offer?</p><p className="me">Architectural shingles, leak repair and roof replacement</p></>}{step===2&&<p className="bot ok">Your roofing prototype is ready to explore.</p>}<Link className="hx-win-input" href="/roofing/build">Build my roofing app →</Link></div><div className="hx-win-app"><div className="hx-win-phone"><RoofingPhone specialty={step===1?'storm':'residential'}/></div></div></div></div></div>;}
export function LeadsTile(){return <div className="hx-tile-demo hx-leads">{[['J','Roof replacement','Estimate requested'],['M','Commercial roof','Inspection details'],['S','Storm damage','Property photos']].map(([letter,title,sub])=><div key={title}><span>{letter}</span><p><b>{title}</b><small>{sub} · sample</small></p></div>)}</div>;}
export function BrandTile(){const [color,setColor]=useState('#b45309');return <div className="hx-tile-demo"><div className="hx-swatch-row">{['#b45309','#174b6b','#b93535','#376544','#334155'].map(c=><button key={c} aria-label={'Roofing brand color '+c} aria-pressed={color===c} className={color===c?'on':''} style={{background:c}} onClick={()=>setColor(c)}/>)}</div><div className="hx-mini-app" style={{'--c':color}}><div><span>R</span><i/><i/></div><button>Request roof estimate</button><nav><i/><i/><i/></nav></div></div>;}

export function SiteHeader({ variant = 'home' }) {
  const blogMode = variant === 'blog';
  const [dark, setDark] = useState(!blogMode);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const check = () => {
      if (blogMode) { setDark(false); return; }
      const probe = 30;
      setDark([...document.querySelectorAll('[data-header="dark"]')].some(el => { const r = el.getBoundingClientRect(); return r.top <= probe && r.bottom > probe; }));
    };
    check();
    addEventListener('scroll', check, { passive: true });
    addEventListener('resize', check);
    return () => { removeEventListener('scroll', check); removeEventListener('resize', check); };
  }, [blogMode]);
  return <header className={'hx-header' + (dark ? ' dark' : '') + (open ? ' open' : '')}>
    <div className="hx-hrow">
      <div className="hx-hleft">
        <a className="hx-pill hx-brand" href={blogMode ? '/' : '#top'} aria-label={brand.name + ' home'}><Logo light={dark}/></a>
        <nav className="hx-pill hx-nav" aria-label="Main navigation">
          {blogMode ? <>
            <Link href="/#how">How it works</Link><Link href="/#examples">Examples</Link><Link href="/blog">Blog</Link>
          </> : <>
            <a href="#how">How it works</a><a href="#industries">Roofing types</a><a href="#examples">Examples</a><a href="#faq">FAQ</a><Link href="/blog">Blog</Link>
          </>}
        </nav>
      </div>
      <div className="hx-hright">
        <a className="hx-pill hx-call" href={brand.phoneHref}><Icon name="headset" size={24}/><span><small>{brand.phoneLabel}</small><b>{brand.phone}</b></span></a>
        <Link className="hx-cta" href="/roofing/build" data-cta={blogMode ? 'blog_header_build' : undefined}>Build my roofing app</Link>
        <button className="hx-pill hx-burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}><Icon name={open ? 'x' : 'menu'} size={16}/></button>
      </div>
    </div>
    {open && <div className="hx-mobile" onClick={() => setOpen(false)}>
      {blogMode ? <>
        <Link href="/#how">How it works</Link><Link href="/#examples">Examples</Link><Link href="/blog">Blog</Link>
      </> : <>
        <a href="#how">How it works</a><a href="#industries">Roofing types</a><a href="#examples">Examples</a><a href="#faq">FAQ</a><Link href="/blog">Blog</Link>
      </>}
      <a href={brand.phoneHref}>{brand.phoneLabel}: {brand.phone}</a><Link href="/roofing/build" data-cta={blogMode ? 'blog_mobile_build' : undefined}>Build my roofing app</Link>
    </div>}
  </header>;
}


export function BookingTile(){const [day,setDay]=useState(0),[time,setTime]=useState('10:30 AM');const days=Array.from({length:4},(_,i)=>{const d=new Date();d.setDate(d.getDate()+i+1);return d;});return <div className="hx-tile-demo"><div className="hx-days">{days.map((d,i)=><button key={i} className={i===day?'on':''} aria-pressed={i===day} onClick={()=>setDay(i)}><small>{d.toLocaleDateString('en-US',{weekday:'short'})}</small><b>{d.getDate()}</b></button>)}</div><div className="hx-times">{['9:00 AM','10:30 AM','1:00 PM','3:30 PM'].map(t=><button key={t} className={time===t?'on':''} aria-pressed={time===t} onClick={()=>setTime(t)}>{t}</button>)}</div><p className="hx-booked"><Icon name="roof" size={14}/>Sample inspection · {days[day].toLocaleDateString('en-US',{month:'short',day:'numeric'})}, {time}</p></div>;}
