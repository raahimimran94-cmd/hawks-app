import Link from 'next/link';
import Icon from '../../home/icons';
import { ga4Dashboard } from '../../../lib/ga4';

export const dynamic = 'force-dynamic';

const number = value => new Intl.NumberFormat('en-US').format(value || 0);
const dateLabel = value => value ? new Date(value.slice(0, 4) + '-' + value.slice(4, 6) + '-' + value.slice(6, 8) + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';

function SetupNotice() {
  return <section className="ad-card ad-ga-setup">
    <span><Icon name="activity" size={20}/></span>
    <div><h2>Connect Google Analytics data</h2>
      <p className="ad-sub">Your Measurement ID collects events. To read reports here, authorize a Google account that has Viewer access to this GA4 property.</p>
      <ol>
        <li>In Google Cloud, enable the <b>Google Analytics Data API</b>, configure the OAuth consent screen, and create a Web application OAuth client with redirect URI <code>http://localhost:53682/oauth2callback</code>.</li>
        <li>In a local terminal, run <code>node scripts/ga4-oauth-token.mjs</code>. Enter the OAuth client details there, then authorize the account with Viewer access to your GA4 property. The script prints a refresh token locally.</li>
        <li>Get the numeric Property ID from GA4 → Admin → Property details. Add <code>GA4_PROPERTY_ID</code>, <code>GA4_OAUTH_CLIENT_ID</code>, <code>GA4_OAUTH_CLIENT_SECRET</code> and <code>GA4_REFRESH_TOKEN</code> to Vercel's Production environment, then redeploy.</li>
      </ol>
      <p className="ad-ga-note">Keep the OAuth client secret and refresh token private. Never expose them in browser code or commit them.</p>
      <p className="ad-ga-note">If the OAuth consent screen is in External testing mode, Google refresh tokens expire after 7 days. For ongoing use, move the app to production (or use an Internal app for a Workspace organization).</p>
    </div>
  </section>;
}

function ReportTable({ title, subtitle, headers, rows, empty, render }) {
  return <section className="ad-card">
    <div><h2>{title}</h2><p className="ad-sub">{subtitle}</p></div>
    {rows.length ? <div className="ad-table"><table><thead><tr>{headers.map(header => <th key={header}>{header}</th>)}</tr></thead><tbody>
      {rows.map((row, i) => <tr key={i}>{render(row)}</tr>)}
    </tbody></table></div> : <p className="ad-empty">{empty}</p>}
  </section>;
}

export default async function Analytics({ searchParams }) {
  const query = await searchParams;
  const requestedDays = Number(query?.days);
  const days = [7, 30, 90].includes(requestedDays) ? requestedDays : 7;
  let report;
  let error = false;
  try {
    report = await ga4Dashboard(days);
  } catch (err) {
    console.error('GA4 dashboard report failed', err.code || err.name);
    error = true;
  }
  if (!report?.configured && !error) return <>
    <header className="ad-head"><div><p className="ad-kicker">Analytics</p><h1>Google Analytics</h1></div></header>
    <SetupNotice/>
  </>;

  if (error) return <>
    <header className="ad-head"><div><p className="ad-kicker">Analytics</p><h1>Google Analytics</h1></div></header>
    <section className="ad-card"><h2>Could not load GA4 reports</h2><p className="ad-sub">Check that the Data API is enabled, the Google account authorized for the refresh token has Viewer access to this GA4 property, and the Vercel credentials are correct.</p></section>
  </>;

  const kpis = [
    ['user', 'Active users', report.totals.activeUsers, `${days} day report`],
    ['chart', 'Views', report.totals.views, 'Page and screen views'],
    ['activity', 'Sessions', report.totals.sessions, 'Visits to your website'],
    ['sparkles', 'Key events', report.totals.keyEvents, 'Events marked as key events'],
    ['activity', 'Active now', report.totals.realtime, 'Users in the last 30 minutes'],
  ];
  const maxViews = Math.max(1, ...report.trend.map(row => row.views));

  return <>
    <header className="ad-head"><div><p className="ad-kicker">Analytics</p><h1>Google Analytics</h1></div>
      <nav className="ad-ga-range" aria-label="Report date range">{[7, 30, 90].map(value => <Link key={value} href={'/admin/analytics?days=' + value} className={days === value ? 'on' : ''}>{value} days</Link>)}</nav>
    </header>
    <section className="ad-kpis ad-ga-kpis">{kpis.map(([icon, label, value, sub]) => <div key={label} className="ad-kpi"><span><Icon name={icon} size={18}/></span><p>{label}</p><b>{number(value)}</b><small>{sub}</small></div>)}</section>
    <section className="ad-card">
      <div><h2>Traffic trend</h2><p className="ad-sub">Daily views · past {days} days</p></div>
      {report.trend.length ? <div className="ad-ga-chart" role="img" aria-label={'Daily views for the past ' + days + ' days'}>
        {report.trend.map(row => <div key={row.date} title={`${dateLabel(row.date)}: ${number(row.views)} views, ${number(row.users)} users`}>
          <b>{number(row.views)}</b><i style={{ height: Math.max(4, row.views / maxViews * 100) + '%' }}/><small>{dateLabel(row.date)}</small>
        </div>)}
      </div> : <p className="ad-empty">No traffic data for this period.</p>}
    </section>
    <div className="ad-grid ad-ga-grid">
      <ReportTable title="Top pages" subtitle="Pages with the most views" headers={['Page', 'Views', 'Users']} rows={report.pages} empty="No page data for this period."
        render={row => <><td><b>{row.title || '(untitled)'}</b><small>{row.path}</small></td><td>{number(row.views)}</td><td>{number(row.users)}</td></>}/>
      <ReportTable title="Top countries" subtitle="By active users" headers={['Country', 'Users']} rows={report.countries} empty="No country data for this period."
        render={row => <><td>{row.name}</td><td>{number(row.users)}</td></>}/>
      <ReportTable title="Traffic channels" subtitle="Sessions and key events" headers={['Channel', 'Sessions', 'Key events']} rows={report.channels} empty="No channel data for this period."
        render={row => <><td>{row.name}</td><td>{number(row.sessions)}</td><td>{number(row.keyEvents)}</td></>}/>
    </div>
  </>;
}
