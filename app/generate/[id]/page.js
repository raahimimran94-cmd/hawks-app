import { notFound, redirect } from 'next/navigation';
import { check, db, user } from '../../../lib/hawks';
import Header from '../../header';
import Generate from './progress';

export const metadata = { title: { absolute: 'Generating app | Hawk Horizon Apps' }, robots: { index: false } };

export default async function GeneratePage({ params }) {
  const { id } = await params;
  const account = await user();
  if (!account) redirect('/login');
  if (!/^[a-f0-9-]{36}$/i.test(id)) notFound();
  const row = check(await db().from('hawks_drafts').select('generated_at').eq('id', id).eq('owner', account.id).not('config','is',null).maybeSingle());
  if (!row) notFound();
  if (row.generated_at) redirect('/preview/' + id);
  return <><Header signedIn/><Generate id={id}/></>;
}
