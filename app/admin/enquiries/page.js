import DeleteRecord from '../delete-record';
import { isSuperAdmin, user } from '../../../lib/hawks';
import EmailLink from '../../email-link';
import Link from 'next/link';
import { contacts } from '../../../lib/leads';
import Icon from '../../home/icons';
import StatusToggle from './status';
import { MeetingAppLink, MeetingDetails } from '../meeting-details';

export default async function Enquiries({ searchParams }) {
  const raw = await searchParams;
  const canDelete = isSuperAdmin(await user());
  const q = typeof raw.q === 'string' ? raw.q.trim().slice(0, 100) : '';
  const status = ['new', 'contacted'].includes(raw.status) ? raw.status : '';
  const type = raw.type === 'meeting' ? 'meeting' : '';
  const rows = await contacts({ q, status, type });
  const tel = p => p.replace(/[^0-9+]/g, '');
  return <>
    <header className="ad-head"><div><p className="ad-kicker">Website enquiries</p><h1>{type ? 'Meeting requests' : 'Enquiries'}</h1><p className="ad-sub">Website messages and callback requests from the app builder.</p></div>
      <a className="ad-btn" href={'/admin/enquiries/export?' + new URLSearchParams(Object.entries({ q, status, type }).filter(([, v]) => v))}><Icon name="download" size={16}/>Export CSV</a></header>
    <form className="ad-filters">
      <label className="grow"><Icon name="search" size={16}/><input name="q" defaultValue={q} placeholder="Search name, email or phone"/></label>
      <select name="status" defaultValue={status} aria-label="Status"><option value="">All enquiries</option><option value="new">New</option><option value="contacted">Contacted</option></select>
      <select name="type" defaultValue={type} aria-label="Request type"><option value="">All request types</option><option value="meeting">Meeting requests</option></select>
      <button className="ad-btn dark">Filter</button>{(q || status || type) && <Link href="/admin/enquiries" className="ad-link">Clear</Link>}
    </form>
    <section className="ad-card flush"><div className="ad-table"><table><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Received</th><th>Meeting</th><th>Status</th><th>Actions</th></tr></thead><tbody>
      {rows.map(r => <tr key={r.id} className={r.status === 'new' ? 'ad-new' : ''}>
        <td><span className="ad-person"><span>{r.name[0]?.toUpperCase()}</span>{r.name}</span></td>
        <td>{r.email ? <EmailLink email={r.email}>{r.email}</EmailLink> : <span>Not provided</span>}</td>
        <td>{r.phone ? <a href={'tel:' + tel(r.phone)}>{r.phone}</a> : '—'}</td>
        <td>{new Date(r.created_at).toISOString().slice(0, 16).replace('T', ' ')}</td>
        <td>{r.meeting_date ? <MeetingDetails request={r}/> : '—'}</td>
        <td><StatusToggle id={r.id} status={r.status || 'new'}/></td>
        <td className="ad-acts"><MeetingAppLink code={r.app_code}/>{r.phone && <a className="ad-btn sm" href={'tel:' + tel(r.phone)}><Icon name="phone" size={14}/>Call</a>}{r.phone && <a className="ad-btn sm green" href={'https://wa.me/' + tel(r.phone).replace('+', '')} target="_blank" rel="noreferrer">WhatsApp</a>}{r.email && <EmailLink className="ad-btn sm" email={r.email}><Icon name="chat" size={14}/>Email</EmailLink>}{canDelete && <DeleteRecord id={r.id} type="enquiry"/>}</td>
      </tr>)}
      {!rows.length && <tr><td colSpan={7} className="ad-empty">No matching enquiries.</td></tr>}
    </tbody></table></div></section>
  </>;
}
