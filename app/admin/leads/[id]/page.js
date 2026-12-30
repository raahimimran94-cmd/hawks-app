import DeleteRecord from '../../delete-record';
import { isSuperAdmin, user } from '../../../../lib/hawks';
import EmailLink from '../../../email-link';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getLead, status, step, STEP_ORDER, STEP_LABELS } from '../../../../lib/leads';
import { FEATURES, INTENTS, decodeApp } from '../../../../lib/templates';
import Icon from '../../../home/icons';
import GeneratedApp from '../../../app/generated';

export default async function Lead({ params }) {
  const { id } = await params;
  const canDelete = isSuperAdmin(await user());
  if (!/^[a-f0-9-]{36}$/i.test(id)) notFound();
  const row = await getLead(id);
  if (!row) notFound();
  const cfg = row.app_code ? decodeApp(row.app_code) : null;
  const reached = STEP_ORDER.indexOf(row.step);
  const d = row.details || {};
  const tel = row.phone?.replace(/[^0-9+]/g, '');
  const details = [['First name', row.first_name], ['Email', row.email], ['Phone', row.phone && (row.phone + (row.phone_verified ? ' ✓ verified by SMS' : ''))], ['Business', row.business_name], ['Industry', row.industry], ['Their idea', row.idea],
    ['Goal', INTENTS.find(([k]) => k === row.intent)?.[1]], ['Features', (row.features || []).map(k => FEATURES[k]?.label || k).join(', ')], ['Colour / style', [row.color, row.style].filter(Boolean).join(' · ')],
    [d.question || 'Business details', (d.answers || []).join(', ')], ['Discovery response', (d.discovery || []).join(', ')], ['Has a logo', d.logo === 'yes' ? 'Yes' : d.logo === 'no' ? 'Not yet' : ''],
    ['Started', row.created_at && new Date(row.created_at).toUTCString()], ['Last activity', new Date(row.updated_at).toUTCString()]];
  return <>
    <Link href="/admin/leads" className="ad-back">← All leads</Link>
    <header className="ad-head"><div className="ad-lead-title"><span>{(row.first_name || row.business_name || '?')[0].toUpperCase()}</span><div><p className="ad-kicker">{row.industry || 'Lead'}</p><h1>{row.business_name || 'Anonymous lead'}</h1><em className={'ad-pill ' + status(row).replace(/ /g, '-').toLowerCase()}>{status(row)}</em></div></div>
      <div className="ad-actions">{canDelete && <DeleteRecord id={row.id} type="lead" redirectTo="/admin/leads"/>}{row.email && <EmailLink className="ad-btn" email={row.email}><Icon name="chat" size={16}/>Email</EmailLink>}{tel && <a className="ad-btn" href={'tel:' + tel}><Icon name="phone" size={16}/>Call</a>}{tel && <a className="ad-btn green" href={'https://wa.me/' + tel.replace('+', '')} target="_blank" rel="noreferrer">WhatsApp</a>}{cfg && <a className="ad-btn dark" href={'/app/' + row.app_code} target="_blank">Open their app ↗</a>}</div></header>
    <section className="ad-detail">
      <div className="ad-col">
        <div className="ad-card"><h2>Progress</h2><ol className="ad-steps">{STEP_ORDER.map((s, i) => <li key={s} className={i <= reached ? 'done' : ''}><i>{i <= reached && <Icon name="check" size={11} stroke={3}/>}</i>{STEP_LABELS[s]}</li>)}</ol><p className="ad-sub">Last step: <b>{step(row) || '—'}</b></p></div>
        <div className="ad-card"><h2>Details</h2><dl className="ad-dl">{details.filter(([, v]) => v).map(([l, v]) => <div key={l}><dt>{l}</dt><dd>{v}</dd></div>)}</dl></div>
      </div>
      <div className="ad-card ad-preview"><h2>Their app</h2>{cfg ? <><div className="ad-phone"><div className="ad-notch"/><div className="ad-screen"><GeneratedApp cfg={cfg} splash={false}/></div></div><p className="ad-sub">Live and interactive, exactly what they saw.</p></> : <p className="ad-empty">They haven&apos;t finished building their app yet.</p>}</div>
    </section>
  </>;
}
