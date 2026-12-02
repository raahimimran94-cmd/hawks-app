import Link from 'next/link';
import { notFound } from 'next/navigation';
import { admin, status, step, table } from '../../../../lib/leads';
import { check } from '../../../../lib/hawks';
import { FEATURES, INTENTS } from '../../../../lib/templates';
import Header from '../../../header';

export default async function Lead({ params }) {
  if (!await admin()) notFound();
  const { id } = await params;
  if (!/^[a-f0-9-]{36}$/i.test(id)) notFound();
  const row = check(await table().select('*').eq('id', id).maybeSingle());
  if (!row) notFound();
  const details = [['First name', row.first_name], ['Email', row.email], ['Business', row.business_name], ['Industry', row.industry], ['Their idea', row.idea],
    ['Goal', INTENTS.find(([k]) => k === row.intent)?.[1]], ['Features', row.features.map(k => FEATURES[k]?.label || k).join(', ')], ['Colour / style', [row.color, row.style].filter(Boolean).join(' · ')],
    ['Last step', step(row)], ['Started', row.created_at], ['Last activity', row.updated_at], ['App built', row.completed_at]];
  return <><Header signedIn/><main className="admin lead-detail"><Link href="/admin/leads">← All leads</Link><h1>{row.business_name || 'Anonymous lead'}</h1>
    <p>{status(row)}</p>
    {row.app_code && <Link className="primary" href={'/app/' + row.app_code} target="_blank">Open their app ↗</Link>}
    <h2>Details</h2><dl>{details.filter(([, v]) => v).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
  </main></>;
}
