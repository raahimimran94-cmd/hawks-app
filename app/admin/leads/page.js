import DeleteRecord from '../delete-record';
import { isSuperAdmin, user } from '../../../lib/hawks';
import EmailLink from '../../email-link';
import Link from 'next/link';
import { filters, industries, list, status, statusFilters, step } from '../../../lib/leads';
import Icon from '../../home/icons';

export default async function Leads({ searchParams }) {
  const raw = await searchParams;
  const canDelete = isSuperAdmin(await user());
  const filter = filters(raw);
  const page = Math.min(100000, Math.max(1, parseInt(raw.page, 10) || 1));
  const { rows, count } = await list(filter, (page - 1) * 25, 25);
  const query = new URLSearchParams(Object.entries(filter).filter(([, v]) => v));
  return <>
    <header className="ad-head"><div><p className="ad-kicker">Leads</p><h1>Everyone who used the builder</h1></div><a className="ad-btn" href={'/admin/leads/export?' + query}><Icon name="download" size={16}/>Export CSV</a></header>
    <form className="ad-filters">
      <label className="grow"><Icon name="search" size={16}/><input name="q" defaultValue={filter.q} placeholder="Search name, email, phone or business"/></label>
      <select name="status" defaultValue={filter.status} aria-label="Status"><option value="">All statuses</option>{Object.keys(statusFilters).map(v => <option key={v}>{v}</option>)}</select>
      <select name="industry" defaultValue={filter.industry} aria-label="Industry"><option value="">All industries</option>{industries.map(v => <option key={v}>{v}</option>)}</select>
      <input type="date" name="from" defaultValue={filter.from} aria-label="From"/><input type="date" name="to" defaultValue={filter.to} aria-label="To"/>
      <button className="ad-btn dark">Filter</button>{query.toString() && <Link href="/admin/leads" className="ad-link">Clear</Link>}
    </form>
    <section className="ad-card flush"><div className="ad-table"><table><thead><tr><th>Lead</th><th>Business</th><th>Email</th><th>Phone</th><th>Status</th><th>Last step</th><th>Last activity</th><th/></tr></thead><tbody>
      {rows.map(r => <tr key={r.id}><td><Link href={'/admin/leads/' + r.id} className="ad-person"><span>{(r.first_name || r.business_name || '?')[0].toUpperCase()}</span>{r.first_name || 'Anonymous'}</Link></td><td>{r.business_name || '—'}<small>{r.industry}</small></td><td>{r.email ? <EmailLink email={r.email}>{r.email}</EmailLink> : '—'}</td><td>{r.phone ? <a href={'tel:' + r.phone.replace(/[^0-9+]/g, '')}>{r.phone}</a> : '—'}</td><td><em className={'ad-pill ' + status(r).replace(/ /g, '-').toLowerCase()}>{status(r)}</em></td><td>{step(r)}</td><td>{new Date(r.updated_at).toISOString().slice(0, 16).replace('T', ' ')}</td><td><Link href={'/admin/leads/' + r.id} className="ad-link">Open →</Link>{canDelete && <DeleteRecord id={r.id} type="lead"/>}</td></tr>)}
      {!rows.length && <tr><td colSpan={8} className="ad-empty">No matching leads.</td></tr>}
    </tbody></table></div>
    <nav className="ad-pager">{page > 1 ? <Link href={'?' + new URLSearchParams({ ...filter, page: page - 1 })}>← Previous</Link> : <span/>}<span>Page {page} · {count || 0} leads</span>{page * 25 < count ? <Link href={'?' + new URLSearchParams({ ...filter, page: page + 1 })}>Next →</Link> : <span/>}</nav></section>
  </>;
}
