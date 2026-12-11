import EmailLink from '../email-link';
import Link from 'next/link';
import { contacts, list, overview, status, step } from '../../lib/leads';
import Icon from '../home/icons';
import { LiveNow } from './live';
import { MeetingAppLink, MeetingDetails } from './meeting-details';

const ago = iso => { const m = Math.round((Date.now() - new Date(iso)) / 60000); return m < 60 ? m + 'm ago' : m < 1440 ? Math.round(m / 60) + 'h ago' : Math.round(m / 1440) + 'd ago'; };
export default async function Dashboard() {
  const [o, { rows }, contactsList] = await Promise.all([overview(), list({ q: '', status: '', industry: '', from: '', to: '' }, 0, 6), contacts()]);
  const meetings = contactsList.filter(row => row.meeting_date);
  const enquiries = contactsList.filter(row => !row.meeting_date);
  const fresh = enquiries.filter(e => e.status === 'new').length;
  const rate = o.total ? Math.round(o.built / o.total * 100) : 0;
  const kpis = [['user', 'Build page visitors', o.total, 'Everyone who opened /build'], ['chat', 'Emails captured', o.emails, (o.total ? Math.round(o.emails / o.total * 100) : 0) + '% of chats'], ['phone', 'Phone numbers', o.phones, 'Ready to call'], ['sparkles', 'Apps built', o.built, rate + '% conversion'], ['chat', 'Website enquiries', enquiries.length, fresh + ' new, not yet contacted']];
  const maxF = Math.max(1, o.funnel[0][1]), maxW = Math.max(1, ...o.week.map(w => w[1])), maxI = Math.max(1, ...o.byIndustry.map(i => i[1]));
  return <>
    <header className="ad-head"><div><p className="ad-kicker">Overview</p><h1>Good to see you 👋</h1></div><Link className="ad-btn" href="/admin/leads/export"><Icon name="download" size={16}/>Export CSV</Link></header>
    <section className="ad-kpis">{kpis.map(([icon, label, value, sub], i) => <div key={label} className={'ad-kpi' + (i === 3 ? ' blue' : '')}><span><Icon name={icon} size={18}/></span><p>{label}</p><b>{value}</b><small>{sub}</small></div>)}</section>
    <LiveNow/>
    <section className="ad-card">
      <div className="ad-row"><h2>Meeting requests</h2><Link href="/admin/enquiries?type=meeting" className="ad-link">View all →</Link></div>
      {meetings.length ? <div className="ad-table"><table>
        <thead><tr><th>Lead</th><th>Request</th><th>App</th></tr></thead>
        <tbody>{meetings.slice(0, 5).map(request => <tr key={request.id}>
          <td><b>{request.name}</b><small><EmailLink email={request.email}>{request.email}</EmailLink></small></td>
          <td><MeetingDetails request={request}/></td>
          <td><MeetingAppLink code={request.app_code}/></td>
        </tr>)}</tbody>
      </table></div> : <p className="ad-empty">No meeting requests yet.</p>}
    </section>
    <section className="ad-grid">
      <div className="ad-card"><h2>Builder funnel</h2><p className="ad-sub">Where people drop off in the chat</p>
        <div className="ad-funnel">{o.funnel.map(([l, v]) => <div key={l}><span>{l}</span><div><i style={{ width: Math.max(4, v / maxF * 100) + '%' }}/></div><b>{v}</b></div>)}</div></div>
      <div className="ad-card"><h2>New chats this week</h2><p className="ad-sub">Daily starts, last 7 days</p>
        <div className="ad-bars">{o.week.map(([d, v]) => <div key={d}><b>{v}</b><i style={{ height: Math.max(4, v / maxW * 100) + '%' }}/><span>{d}</span></div>)}</div></div>
      <div className="ad-card"><h2>Top industries</h2><p className="ad-sub">What people are building</p>
        <div className="ad-funnel ind">{o.byIndustry.map(([l, v]) => <div key={l}><span>{l}</span><div><i style={{ width: v / maxI * 100 + '%' }}/></div><b>{v}</b></div>)}{!o.byIndustry.length && <p className="ad-empty">No data yet.</p>}</div></div>
    </section>
    <section className="ad-card"><div className="ad-row"><div><h2>Latest website enquiries</h2><p className="ad-sub">From the contact form on your home page</p></div><Link href="/admin/enquiries" className="ad-link">View all →</Link></div>
      <div className="ad-enq">{enquiries.slice(0, 4).map(e => <Link key={e.id} href="/admin/enquiries" className={'ad-enq-item' + (e.status === 'new' ? ' new' : '')}><span>{e.name[0]?.toUpperCase()}</span><div><b>{e.name}</b><small>{e.email}{e.phone && ' · ' + e.phone}</small></div><em>{ago(e.created_at)}</em></Link>)}{!enquiries.length && <p className="ad-empty">No enquiries yet.</p>}</div></section>
    <section className="ad-card"><div className="ad-row"><div><h2>Latest leads</h2><p className="ad-sub">Most recent activity in the app builder</p></div><Link href="/admin/leads" className="ad-link">View all →</Link></div>
      <div className="ad-table"><table><thead><tr><th>Lead</th><th>Business</th><th>Contact</th><th>Status</th><th>Last step</th><th>When</th></tr></thead><tbody>
        {rows.map(r => <tr key={r.id}><td><Link href={'/admin/leads/' + r.id} className="ad-person"><span>{(r.first_name || r.business_name || '?')[0].toUpperCase()}</span>{r.first_name || 'Anonymous'}</Link></td><td>{r.business_name || '—'}<small>{r.industry}</small></td><td>{r.email || '—'}<small>{r.phone}</small></td><td><em className={'ad-pill ' + status(r).replace(/ /g, '-').toLowerCase()}>{status(r)}</em></td><td>{step(r)}</td><td>{ago(r.updated_at)}</td></tr>)}
        {!rows.length && <tr><td colSpan={6} className="ad-empty">No leads yet. Share your site to get started.</td></tr>}
      </tbody></table></div></section>
  </>;
}
