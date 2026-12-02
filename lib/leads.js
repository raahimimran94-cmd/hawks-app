import { check, db, isAdmin, user } from './hawks';
import { INDUSTRIES } from './templates';
import { DEMO_CONTACTS, DEMO_LEADS, demoMode } from './demo';

export const STEP_ORDER = ['industry', 'intent', 'first', 'business', 'email', 'features', 'style', 'built'];
export const STEP_LABELS = { industry: 'Chose industry', intent: 'Set goal', first: 'Gave name', business: 'Named business', email: 'Gave email', features: 'Picked features', style: 'Picked style', built: 'App built' };
export const statusFilters = { 'In progress': 'progress', 'Email captured': 'email', 'App built': 'built' };
export const industries = Object.values(INDUSTRIES).map(t => t.label);
export const admin = async () => isAdmin(await user());
export const table = () => db().from('hawks_leads');
const columns = 'id,first_name,email,phone,business_name,industry,intent,step,app_code,completed_at,created_at,updated_at';
export const status = row => row.completed_at ? 'App built' : row.email ? 'Email captured' : 'In progress';
export const business = row => row.business_name || '';
export const industry = row => row.industry || '';
export const step = row => STEP_LABELS[row.step] || '';

export function filters(raw) {
  const string = key => typeof raw[key] === 'string' ? raw[key] : '';
  const date = key => /^\d{4}-\d{2}-\d{2}$/.test(string(key)) && Number.isFinite(Date.parse(string(key))) ? string(key) : '';
  return { q: string('q').trim().slice(0, 100), status: Object.hasOwn(statusFilters, string('status')) ? string('status') : '', industry: industries.includes(string('industry')) ? string('industry') : '', from: date('from'), to: date('to') };
}
function demoList(filter) {
  const q = filter.q.toLowerCase(), st = statusFilters[filter.status];
  return DEMO_LEADS.filter(r => (!q || [r.first_name, r.email, r.business_name, r.phone].join(' ').toLowerCase().includes(q))
    && (!st || (st === 'built' ? r.completed_at : st === 'email' ? r.email && !r.completed_at : !r.email && !r.completed_at))
    && (!filter.industry || r.industry === filter.industry)
    && (!filter.from || r.updated_at >= filter.from) && (!filter.to || r.updated_at <= filter.to + 'T23:59:59Z'));
}
export async function list(filter, offset, size) {
  if (await demoMode()) { const rows = demoList(filter); return { rows: rows.slice(offset, offset + size), count: rows.length }; }
  let query = table().select(columns, { count: 'exact' });
  if (filter.q) {
    const term = JSON.stringify('*' + filter.q.replace(/[*%_\\,()]/g, ' ') + '*');
    query = query.or(['first_name', 'email', 'business_name', 'phone', 'idea'].map(c => c + '.ilike.' + term).join(','));
  }
  const st = statusFilters[filter.status];
  if (st === 'built') query = query.not('completed_at', 'is', null);
  if (st === 'email') query = query.neq('email', '').is('completed_at', null);
  if (st === 'progress') query = query.eq('email', '').is('completed_at', null);
  if (filter.industry) query = query.eq('industry', filter.industry);
  if (filter.from) query = query.gte('updated_at', filter.from + 'T00:00:00Z');
  if (filter.to) query = query.lte('updated_at', filter.to + 'T23:59:59.999999Z');
  const result = await query.order('updated_at', { ascending: false }).order('id').range(offset, offset + size - 1);
  return { rows: check(result), count: result.count };
}
export async function getLead(id) {
  if (await demoMode()) return DEMO_LEADS.find(r => r.id === id) || null;
  return check(await table().select('*').eq('id', id).maybeSingle());
}
// Dashboard numbers: uses the latest 1000 leads.
export async function overview() {
  const rows = await demoMode() ? DEMO_LEADS : check(await table().select('step,email,phone,industry,completed_at,created_at').order('created_at', { ascending: false }).limit(1000));
  const reached = s => rows.filter(r => STEP_ORDER.indexOf(r.step) >= STEP_ORDER.indexOf(s)).length;
  const byIndustry = Object.entries(rows.reduce((m, r) => (r.industry && (m[r.industry] = (m[r.industry] || 0) + 1), m), {})).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); const key = d.toISOString().slice(0, 10); return [d.toLocaleDateString('en-US', { weekday: 'short' }), rows.filter(r => r.created_at.slice(0, 10) === key).length]; });
  return {
    total: rows.length, emails: rows.filter(r => r.email).length, phones: rows.filter(r => r.phone).length, built: rows.filter(r => r.completed_at).length,
    funnel: [['Started chat', rows.length], ['Named business', reached('business')], ['Gave email', reached('email')], ['Picked features', reached('features')], ['App built', reached('built')]],
    byIndustry, week,
  };
}
export async function contacts() {
  if (await demoMode()) return DEMO_CONTACTS;
  const r = await db().from('hawks_contacts').select('*').order('created_at', { ascending: false }).limit(200);
  if (r.error?.code === '42P01') return [];
  return check(r);
}
