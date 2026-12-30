import DeleteRecord from '../delete-record';
import { isSuperAdmin, user } from '../../../lib/hawks';
import EmailLink from '../../email-link';
import ExpertLeadStatus from './status';
import { expertLeads } from '../../../lib/leads';

export const metadata = { title: { absolute: 'Talk to an expert | Admin | Hawk Horizon Apps' } };

const labels = {
  'real-estate': 'Real estate',
  'salon-beauty': 'Salon, spa & beauty',
  fitness: 'Fitness & wellness',
  restaurant: 'Restaurant & food',
  healthcare: 'Healthcare & clinics',
  ecommerce: 'E-commerce & retail',
  'home-services': 'Home services',
  education: 'Education & coaching',
  exploring: 'Just exploring',
  'have-preview': 'Built a free preview',
  'ready-to-build': 'Ready to build',
  'existing-app': 'Improving an existing app',
  asap: 'As soon as possible',
  '1-3-months': '1–3 months',
  '3-6-months': '3–6 months',
  '6-plus-months': '6+ months',
  'under-5k': 'Under $5,000',
  '5k-15k': '$5,000–$15,000',
  '15k-30k': '$15,000–$30,000',
  '30k-plus': '$30,000+',
  email: 'Email',
  call: 'Phone call',
  video: 'Video call',
  other: 'Other',
};
const label = value => labels[value] || (value ? value.replaceAll('-', ' ') : '—');
const tel = value => value.replace(/[^0-9+]/g, '');

export default async function ExpertLeadsPage({ searchParams }) {
  const raw = await searchParams;
  const canDelete = isSuperAdmin(await user());
  const q = typeof raw.q === 'string' ? raw.q.trim().slice(0, 100) : '';
  const status = ['new', 'contacted'].includes(raw.status) ? raw.status : '';
  const rows = await expertLeads({ q, status });

  return <>
    <header className="ad-head">
      <div><p className="ad-kicker">Production app enquiries</p><h1>Talk to an expert</h1><p className="ad-sub">{rows.length} matching request{rows.length === 1 ? '' : 's'}</p></div>
    </header>
    <form className="ad-filters">
      <label className="grow"><input name="q" defaultValue={q} placeholder="Search name, company, email or message" aria-label="Search expert leads"/></label>
      <select name="status" defaultValue={status} aria-label="Lead status"><option value="">All statuses</option><option value="new">New</option><option value="contacted">Contacted</option></select>
      <button className="ad-btn dark">Filter</button>
    </form>
    <section className="ad-card flush">
      <div className="ad-table">
        <table className="ad-expert-table">
          <thead><tr><th>Lead</th><th>Project</th><th>App details</th><th>Preference</th><th>Received</th><th>Status</th><th>Contact</th></tr></thead>
          <tbody>{rows.map(row => <tr key={row.id} className={row.status === 'new' ? 'ad-new' : ''}>
            <td><b>{row.name}</b><small>{row.company || 'No company provided'}</small><small><EmailLink email={row.email}>{row.email}</EmailLink></small></td>
            <td><b>{label(row.industry)}</b><small>{label(row.stage)}</small>{row.preview_url && <a className="ad-expert-preview" href={row.preview_url} target="_blank" rel="noreferrer">Open preview ↗</a>}</td>
            <td className="ad-expert-details"><p>{row.message}</p><small>Timeline: {label(row.timeline)} · Budget: {label(row.budget)}</small>{row.source_page && <small>From: {row.source_page}</small>}{row.utm_source && <small>Campaign: {row.utm_source}{row.utm_campaign ? ' / ' + row.utm_campaign : ''}</small>}</td>
            <td>{label(row.contact_pref)}{row.phone && <small>{row.phone}</small>}</td>
            <td>{new Date(row.created_at).toISOString().slice(0, 16).replace('T', ' ')}</td>
            <td><ExpertLeadStatus id={row.id} status={row.status}/></td>
            <td className="ad-acts"><EmailLink className="ad-btn sm" email={row.email}>Email</EmailLink>{row.phone && <a className="ad-btn sm" href={'tel:' + tel(row.phone)}>Call</a>}{canDelete && <DeleteRecord id={row.id} type="expert"/>}</td>
          </tr>)}
          {!rows.length && <tr><td colSpan={7} className="ad-empty">No expert requests found.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  </>;
}
