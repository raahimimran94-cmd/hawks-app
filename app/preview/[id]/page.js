import { notFound, redirect } from 'next/navigation';
import { check, db, isAdmin, user } from '../../../lib/hawks';
import Preview from './preview';
import Opened from './opened';

export const metadata = { title: { absolute: 'Preview | Hawk Horizon Apps' }, robots: { index: false } };

export default async function PreviewPage({ params }) {
  const { id } = await params;
  const account = await user();
  if (!account) redirect('/login');
  if (!/^[a-f0-9-]{36}$/i.test(id)) notFound();
  const admin = await isAdmin(account);
  let query = db().from('hawks_drafts').select('owner,config,generated_at,opened_at').eq('id', id);
  if (!admin) query = query.eq('owner', account.id);
  const row = check(await query.maybeSingle());
  if (!row?.config || (!admin && !row.generated_at)) notFound();
  return <><Preview draft={row.config} signedIn/>{row.owner === account.id && row.generated_at && !row.opened_at && <Opened id={id}/>}</>;
}
