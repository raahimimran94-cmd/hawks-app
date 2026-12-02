import Link from 'next/link';
import { notFound } from 'next/navigation';
import { admin, business, filters, industry, list, status, statusFilters, step, totals } from '../../../lib/leads';
import { categories } from '../../../lib/model';
import Header from '../../header';

export const dynamic = 'force-dynamic';

export default async function Leads({ searchParams }) {
  if (!await admin()) notFound();
  const raw = await searchParams;
  const filter = filters(raw);
  const page = Math.min(100000, Math.max(1, parseInt(raw.page,10) || 1));
  const [counts, { rows, count }] = await Promise.all([totals(), list(filter,(page - 1) * 25,25)]);
  const query = new URLSearchParams(Object.entries(filter).filter(([, value]) => value));
  const labels = ['Started sessions','Anonymous drafts','Signups','Generated previews','Opened previews'];
  return <><Header signedIn/><main className="admin"><h1>Hawks leads</h1>
    <div className="metrics">{labels.map((label,i) => <div key={label}><strong>{counts[i]}</strong>{label}</div>)}</div>
    <form className="lead-filters">
      <label>Search<input name="q" defaultValue={filter.q} placeholder="Name, email or business"/></label>
      <label>Status<select name="status" defaultValue={filter.status}><option value="">All statuses</option>{Object.keys(statusFilters).map(value => <option key={value}>{value}</option>)}</select></label>
      <label>Industry<select name="industry" defaultValue={filter.industry}><option value="">All industries</option>{Object.keys(categories).map(value => <option key={value}>{value}</option>)}</select></label>
      <label>From (UTC)<input type="date" name="from" defaultValue={filter.from}/></label><label>To (UTC)<input type="date" name="to" defaultValue={filter.to}/></label>
      <button className="primary">Apply filters</button><a href={'/admin/leads/export?' + query}>Export CSV</a>
    </form>
    <div className="table-scroll"><table><thead><tr>{['Name','Email','Business','Industry','Status','Last step','Last activity (UTC)'].map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead><tbody>
      {rows.map(row => <tr key={row.id}><td><Link href={'/admin/leads/' + row.id}>{row.owner ? row.name || 'Customer' : 'Anonymous Draft'}</Link></td><td>{row.email || '—'}</td><td>{business(row) || '—'}</td><td>{industry(row) || '—'}</td><td>{status(row)}</td><td>{step(row) || '—'}</td><td>{new Date(row.updated_at).toISOString().slice(0,16).replace('T',' ')}</td></tr>)}
      {!rows.length && <tr><td colSpan={7}>No matching leads.</td></tr>}
    </tbody></table></div>
    <nav className="pager" aria-label="Lead pages">{page > 1 && <Link href={'?' + new URLSearchParams({ ...filter, page:page - 1 })}>← Previous</Link>}<span>Page {page} · {count} results</span>{page * 25 < count && <Link href={'?' + new URLSearchParams({ ...filter, page:page + 1 })}>Next →</Link>}</nav>
  </main></>;
}
