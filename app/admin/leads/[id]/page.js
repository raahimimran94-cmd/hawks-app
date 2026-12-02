import Link from 'next/link';
import { notFound } from 'next/navigation';
import { admin, business, industry, status, table } from '../../../../lib/leads';
import { check } from '../../../../lib/hawks';
import { answerLabel } from '../../../../lib/chat';
import Header from '../../../header';

export default async function Lead({ params }) {
  if (!await admin()) notFound();
  const { id } = await params;
  if (!/^[a-f0-9-]{36}$/i.test(id)) notFound();
  const row = check(await table().select('owner,name,email,business_name,industry,original_idea,answers,history,config,started_at,progress_at,signup_at,generated_at,opened_at').eq('id',id).maybeSingle());
  if (!row) notFound();
  const current = new Set(row.answers.map(answer => answer.sequence));
  const timeline = [['Started',row.started_at],['In Progress',row.progress_at],['Signed Up',row.signup_at],['Preview Generated',row.generated_at],['Preview Opened',row.opened_at]];
  return <><Header signedIn/><main className="admin lead-detail"><Link href="/admin/leads">← All leads</Link><h1>{business(row) || 'Anonymous Draft'}</h1>
    <p>{row.owner ? [row.name,row.email].filter(Boolean).join(' · ') : 'Anonymous Draft'} · {status(row)}</p>
    {row.config && <Link className="primary" href={'/preview/' + id}>Open admin preview ↗</Link>}
    <h2>Business details</h2><dl>{[['Industry',industry(row)],['Original idea',row.original_idea], ...row.answers.slice(1).map(entry => [entry.text,answerLabel(entry.value)])].filter(([,value]) => value).map(([label,value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    {!row.history.length && row.config && <p>Imported preview · {row.config.selected.map(answerLabel).join(', ')} · {row.config.color}</p>}
    <h2>Conversation</h2><ol>{row.history.map(entry => <li key={entry.sequence}><strong>{entry.text}</strong><div>{answerLabel(entry.value)}</div><small>{entry.at} · {current.has(entry.sequence) ? 'Current' : 'Superseded'}</small></li>)}</ol>
    <h2>Activity</h2><ol>{timeline.filter(([,at]) => at).map(([label,at]) => <li key={label}>{label} · <time>{at}</time></li>)}</ol>
  </main></>;
}
