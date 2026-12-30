import { OAuth2Client } from 'google-auth-library';
import { Ga4Error, ga4OAuthError, ga4ReportError } from './ga4-errors.js';

const credentials = () => {
  const { GA4_PROPERTY_ID: propertyId, GA4_OAUTH_CLIENT_ID: clientId, GA4_OAUTH_CLIENT_SECRET: clientSecret, GA4_REFRESH_TOKEN: refreshToken } = process.env;
  if (!propertyId || !/^\d+$/.test(propertyId) || !clientId || !clientSecret || !refreshToken) return null;
  return { propertyId, clientId, clientSecret, refreshToken };
};

const metric = (row, index = 0) => Number(row?.metricValues?.[index]?.value || 0);
const dimension = (row, index = 0) => row?.dimensionValues?.[index]?.value || '';
const publicPageFilter = {
  notExpression: {
    filter: {
      fieldName: 'pagePath',
      stringFilter: { matchType: 'FULL_REGEXP', value: '^/(admin|login|preview|generate|app)(/|$)' },
    },
  },
};
const publicRealtimeFilter = {
  andGroup: {
    expressions: [
      { filter: { fieldName: 'unifiedScreenName', stringFilter: { matchType: 'CONTAINS', value: 'Hawk Horizon Apps' } } },
      ...['Admin |', 'Log in |', 'Preview |', 'Generating app |'].map(value => ({
        notExpression: {
          filter: { fieldName: 'unifiedScreenName', stringFilter: { matchType: 'BEGINS_WITH', value } },
        },
      })),
    ],
  },
};

async function getAccessToken(config) {
  const oauth = new OAuth2Client(config.clientId, config.clientSecret);
  oauth.setCredentials({ refresh_token: config.refreshToken });
  try {
    const { token } = await oauth.getAccessToken();
    if (!token) throw new Ga4Error({ stage: 'oauth', reason: 'missing_token' });
    return token;
  } catch (error) {
    throw error instanceof Ga4Error ? error : ga4OAuthError(error);
  }
}

async function report(propertyId, method, accessToken, body) {
  const response = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:${method}`, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + accessToken, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    cache: 'no-store',
  }).catch(() => { throw new Ga4Error({ reason: 'network', report: method }); });
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw ga4ReportError(response.status, payload, method);
  }
  return response.json();
}

export async function ga4Dashboard(days = 7) {
  const config = credentials();
  if (!config) return { configured: false };

  const accessToken = await getAccessToken(config);
  const property = config.propertyId;
  const dateRanges = [{ startDate: days === 'today' ? 'today' : days + 'daysAgo', endDate: 'today' }];
  const [overview, trend, pages, channels, countries, realtime, realtimeCountries, realtimeMinutes] = await Promise.all([
    report(property, 'runReport', accessToken, {
      dateRanges, dimensionFilter: publicPageFilter,
      metrics: ['activeUsers', 'screenPageViews', 'sessions', 'keyEvents'].map(name => ({ name })),
    }),
    report(property, 'runReport', accessToken, {
      dateRanges, dimensionFilter: publicPageFilter, dimensions: [{ name: 'date' }],
      metrics: [{ name: 'screenPageViews' }, { name: 'activeUsers' }],
      orderBys: [{ dimension: { dimensionName: 'date' } }],
    }),
    report(property, 'runReport', accessToken, {
      dateRanges, dimensionFilter: publicPageFilter, dimensions: [{ name: 'pageTitle' }, { name: 'pagePath' }],
      metrics: [{ name: 'screenPageViews' }, { name: 'activeUsers' }],
      orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }],
      limit: 10,
    }),
    report(property, 'runReport', accessToken, {
      dateRanges, dimensionFilter: publicPageFilter, dimensions: [{ name: 'sessionDefaultChannelGroup' }],
      metrics: [{ name: 'sessions' }, { name: 'keyEvents' }],
      orderBys: [{ metric: { metricName: 'sessions' }, desc: true }],
      limit: 6,
    }),
    report(property, 'runReport', accessToken, {
      dateRanges, dimensionFilter: publicPageFilter, dimensions: [{ name: 'country' }],
      metrics: [{ name: 'activeUsers' }],
      orderBys: [{ metric: { metricName: 'activeUsers' }, desc: true }],
      limit: 6,
    }),
    report(property, 'runRealtimeReport', accessToken, {
      dimensionFilter: publicRealtimeFilter,
      metrics: [{ name: 'activeUsers' }],
    }),
    report(property, 'runRealtimeReport', accessToken, {
      dimensionFilter: publicRealtimeFilter,
      dimensions: [{ name: 'country' }],
      metrics: [{ name: 'activeUsers' }],
      orderBys: [{ metric: { metricName: 'activeUsers' }, desc: true }],
      limit: 10,
    }),
    report(property, 'runRealtimeReport', accessToken, {
      dimensionFilter: publicRealtimeFilter,
      dimensions: [{ name: 'minutesAgo' }],
      metrics: [{ name: 'activeUsers' }],
      limit: 30,
    }),
  ]);
  const totals = overview.rows?.[0];

  return {
    configured: true,
    days,
    totals: {
      activeUsers: metric(totals, 0),
      views: metric(totals, 1),
      sessions: metric(totals, 2),
      keyEvents: metric(totals, 3),
      realtime: metric(realtime.rows?.[0]),
    },
    realtimeCountries: (realtimeCountries.rows || []).map(row => ({
      name: dimension(row),
      users: metric(row),
    })),
    realtimeMinutes: (realtimeMinutes.rows || []).map(row => ({
      minutesAgo: Number(dimension(row)),
      users: metric(row),
    })),
    trend: (trend.rows || []).map(row => ({
      date: dimension(row),
      views: metric(row, 0),
      users: metric(row, 1),
    })),
    pages: (pages.rows || []).map(row => ({
      title: dimension(row),
      path: dimension(row, 1),
      views: metric(row, 0),
      users: metric(row, 1),
    })),
    channels: (channels.rows || []).map(row => ({
      name: dimension(row),
      sessions: metric(row, 0),
      keyEvents: metric(row, 1),
    })),
    countries: (countries.rows || []).map(row => ({
      name: dimension(row),
      users: metric(row, 0),
    })),
  };
}
