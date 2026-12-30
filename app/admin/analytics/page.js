import Link from 'next/link';
import Icon from '../../home/icons';
import { ga4Dashboard } from '../../../lib/ga4';
import { ga4Issue } from '../../../lib/ga4-errors';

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
  const requestedDays = query?.days;
  const days = requestedDays === 'today' ? 'today' : [7, 30, 90].includes(Number(requestedDays)) ? Number(requestedDays) : 7;
  let report;
  let error = false;
  try {
    report = await ga4Dashboard(days);
  } catch (err) {
    const issue = ga4Issue(err);
    console.error('GA4 dashboard report failed', { code: issue.code, status: issue.status, stage: issue.stage, report: issue.report });
    error = ga4Issue(err);
  }
  if (!report?.configured && !error) return <>
    <header className="ad-head"><div><p className="ad-kicker">Analytics</p><h1>Google Analytics</h1></div></header>
    <SetupNotice/>
  </>;

  if (error) return <>
    <header className="ad-head"><div><p className="ad-kicker">Analytics</p><h1>Google Analytics</h1></div></header>
    <section className="ad-card" role="alert"><h2>{error.title}</h2><p className="ad-sub">{error.message}</p>
      {error.steps.length > 0 && <ol>{error.steps.map(step => <li key={step} style={{ marginBottom: 12, lineHeight: 1.7 }}>{step}</li>)}</ol>}
      <p className="ad-ga-note">Error: <code>{error.code}</code> · {error.stage === 'oauth' ? 'Google sign-in / token refresh' : error.report || 'Google Analytics request'}</p>
      <a className="ad-link" href={'/admin/analytics?days=' + days}>Retry reports</a>
    </section>
  </>;

  const rangeLabel = days === 'today' ? 'today' : `past ${days} days`;
  const kpis = [
    ['user', 'Active users', report.totals.activeUsers, days === 'today' ? 'Today' : `${days} day report`],
    ['chart', 'Views', report.totals.views, 'Page and screen views'],
    ['activity', 'Sessions', report.totals.sessions, 'Visits to your website'],
    ['sparkles', 'Key events', report.totals.keyEvents, 'Events marked as key events'],
  ];
  const maxViews = Math.max(1, ...report.trend.map(row => row.views));
  const minuteMap = new Map(report.realtimeMinutes.map(row => [row.minutesAgo, row.users]));
  const minuteBars = Array.from({ length: 30 }, (_, index) => {
    const minutesAgo = 29 - index;
    return { minutesAgo, users: minuteMap.get(minutesAgo) || 0 };
  });
  const maxMinuteUsers = Math.max(1, ...minuteBars.map(row => row.users));
  const maxCountryUsers = Math.max(1, ...report.realtimeCountries.map(row => row.users));

  return <>
    <header className="ad-head"><div><p className="ad-kicker">Analytics</p><h1>Google Analytics</h1></div>
      <nav className="ad-ga-range" aria-label="Report date range">{[['today', 'Today'], [7, '7 days'], [30, '30 days'], [90, '90 days']].map(([value, label]) => <Link key={value} href={'/admin/analytics?days=' + value} className={days === value ? 'on' : ''}>{label}</Link>)}</nav>
    </header>
    <section className="ad-kpis ad-ga-kpis">{kpis.map(([icon, label, value, sub]) => <div key={label} className="ad-kpi"><span><Icon name={icon} size={18}/></span><p>{label}</p><b>{number(value)}</b><small>{sub}</small></div>)}</section>
    <section className="ad-card ad-ga-realtime">
      <div>
        <p className="ad-ga-eyebrow">Active users in last 30 minutes</p>
        <strong className="ad-ga-realtime-total">{number(report.totals.realtime)}</strong>
        <p className="ad-ga-subhead">Active users per minute</p>
        <div className="ad-ga-minute-chart" role="img" aria-label="Active users per minute over the last 30 minutes">
          {minuteBars.map(row => <div key={row.minutesAgo} title={`${row.minutesAgo} min ago: ${number(row.users)} active users`}>
            <i style={{ height: row.users ? Math.max(5, row.users / maxMinuteUsers * 100) + '%' : '0%' }}/>
          </div>)}
        </div>
        <div className="ad-ga-minute-labels"><span>29 min ago</span><span>Now</span></div>
      </div>
      <div className="ad-ga-realtime-countries">
        <h2>Countries</h2>
        <div className="ad-ga-country-head"><span>Country</span><span>Active users</span></div>
        {report.realtimeCountries.length ? report.realtimeCountries.map(row => <div className="ad-ga-country-row" key={row.name}>
          <span>{row.name || '(not set)'}</span><b>{number(row.users)}</b>
          <i><span style={{ width: row.users / maxCountryUsers * 100 + '%' }}/></i>
        </div>) : <p className="ad-empty">No active users right now.</p>}
      </div>
    </section>
    <section className="ad-card">
      <div><h2>Traffic trend</h2><p className="ad-sub">Daily views · {rangeLabel}</p></div>
      {report.trend.length ? <div className="ad-ga-chart" role="img" aria-label={'Daily views for ' + rangeLabel}>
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
