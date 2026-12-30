import { check, db, isAdmin, user } from './hawks';
import { INDUSTRIES } from './templates';

export const STEP_ORDER = ['visit', 'industry', 'intent', 'detail', 'business', 'features', 'style', 'first', 'discover', 'phone', 'email', 'logo', 'built'];
export const STEP_LABELS = { visit: 'Opened build page', industry: 'Chose industry', intent: 'Set goal', first: 'Gave name', business: 'Named business', email: 'Gave email', detail: 'Business details', features: 'Picked features', style: 'Picked style', discover: 'How they found us', phone: 'Gave phone number', logo: 'Logo question', built: 'App built' };
export const statusFilters = { 'Visitor': 'visit', 'In progress': 'progress', 'Email captured': 'email', 'App built': 'built', 'Email captured + App built': 'email-built' };
export const industries = Object.values(INDUSTRIES).map(t => t.label);
export const admin = async () => isAdmin(await user());
export const table = () => db().from('hawks_leads');
const columns = 'id,first_name,email,phone,business_name,industry,intent,features,step,app_code,completed_at,created_at,updated_at';
export const status = row => row.completed_at ? 'App built' : row.email ? 'Email captured' : row.step === 'visit' ? 'Visitor' : 'In progress';
export const business = row => row.business_name || '';
export const industry = row => row.industry || '';
export const step = row => STEP_LABELS[row.step] || '';

export function filters(raw) {
  const string = key => typeof raw[key] === 'string' ? raw[key] : '';
  const date = key => /^\d{4}-\d{2}-\d{2}$/.test(string(key)) && Number.isFinite(Date.parse(string(key))) ? string(key) : '';
  return { q: string('q').trim().slice(0, 100), status: Object.hasOwn(statusFilters, string('status')) ? string('status') : '', industry: industries.includes(string('industry')) ? string('industry') : '', from: date('from'), to: date('to') };
}
export async function list(filter, offset, size) {
  let query = table().select(columns, { count: 'exact' });
  if (filter.q) {
    const term = JSON.stringify('*' + filter.q.replace(/[*%_\\,()]/g, ' ') + '*');
    query = query.or(['first_name', 'email', 'business_name', 'phone', 'idea'].map(c => c + '.ilike.' + term).join(','));
  }
  const st = statusFilters[filter.status];
  if (st === 'built') query = query.not('completed_at', 'is', null);
  if (st === 'email') query = query.neq('email', '').is('completed_at', null);
  if (st === 'email-built') query = query.or('completed_at.not.is.null,email.neq.');
  if (st === 'progress') query = query.eq('email', '').is('completed_at', null).neq('step', 'visit');
  if (st === 'visit') query = query.eq('step', 'visit');
  if (filter.industry) query = query.eq('industry', filter.industry);
  if (filter.from) query = query.gte('updated_at', filter.from + 'T00:00:00Z');
  if (filter.to) query = query.lte('updated_at', filter.to + 'T23:59:59.999999Z');
  const result = await query.order('updated_at', { ascending: false }).order('id').range(offset, offset + size - 1);
  return { rows: check(result), count: result.count };
}
export async function getLead(id) {
  return check(await table().select('*').eq('id', id).maybeSingle());
}
// Dashboard numbers: uses the latest 1000 leads.
export async function overview() {
  const rows = check(await table().select('step,email,phone,industry,completed_at,created_at').order('created_at', { ascending: false }).limit(1000));
  const reached = s => rows.filter(r => STEP_ORDER.indexOf(r.step) >= STEP_ORDER.indexOf(s)).length;
  const byIndustry = Object.entries(rows.reduce((m, r) => (r.industry && (m[r.industry] = (m[r.industry] || 0) + 1), m), {})).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); const key = d.toISOString().slice(0, 10); return [d.toLocaleDateString('en-US', { weekday: 'short' }), rows.filter(r => r.created_at.slice(0, 10) === key).length]; });
  return {
    total: rows.length, emails: rows.filter(r => r.email).length, phones: rows.filter(r => r.phone).length, built: rows.filter(r => r.completed_at).length,
    funnel: [['Opened build page', rows.length], ['Chose industry', reached('industry')], ['Named business', reached('business')], ['Gave email', reached('email')], ['Picked features', reached('features')], ['App built', reached('built')]],
    byIndustry, week,
  };
}
export async function contacts({ q = '', status = '', type = '' } = {}) {
  let query = db().from('hawks_contacts').select('*').order('created_at', { ascending: false }).limit(500);
  if (q) { const term = JSON.stringify('*' + q.replace(/[*%_\\,()]/g, ' ') + '*'); query = query.or(['name', 'email', 'phone'].map(c => c + '.ilike.' + term).join(',')); }
  if (status === 'new' || status === 'contacted') query = query.eq('status', status);
  if (type === 'meeting') query = query.not('meeting_date', 'is', null);
  const r = await query;
  if (r.error?.code === '42P01' || r.error?.code === 'PGRST205' || (type === 'meeting' && r.error?.code === '42703')) return [];
  return check(r);
}
export async function expertLeads({ q = '', status = '' } = {}) {
  let query = db().from('hawks_expert_leads').select('*').order('created_at', { ascending: false }).limit(500);
  if (q) {
    const term = JSON.stringify('*' + q.replace(/[*%_\\,()]/g, ' ') + '*');
    query = query.or(['name', 'email', 'phone', 'company', 'industry', 'message'].map(c => c + '.ilike.' + term).join(','));
  }
  if (status === 'new' || status === 'contacted') query = query.eq('status', status);
  return check(await query);
}
export async function newExpertLeads() {
  const result = await db().from('hawks_expert_leads').select('id', { count: 'exact', head: true }).eq('status', 'new');
  if (result.error?.code === '42P01' || result.error?.code === 'PGRST205') return 0;
  if (result.error) throw result.error;
  return result.count || 0;
}
export async function newEnquiries() {
  const r = await db().from('hawks_contacts').select('id', { count: 'exact', head: true }).eq('status', 'new');
  return r.error ? 0 : r.count || 0;
}

// Live feed for the admin alarm: leads and enquiries that changed since `since`, plus who is online now.
export async function live(since) {
  const now = new Date();
  const from = since && !Number.isNaN(Date.parse(since)) ? new Date(Math.max(Date.parse(since), now - 15 * 60e3)) : new Date(now - 10 * 60e3);
  const [leads, enquiries, online] = await Promise.all([
    db().from('hawks_leads').select('id,first_name,email,phone,business_name,industry,step,created_at,updated_at,completed_at').gt('updated_at', from.toISOString()).order('updated_at', { ascending: true }).limit(200),
    db().from('hawks_contacts').select('id,name,email,phone,created_at').gt('created_at', from.toISOString()).order('created_at', { ascending: true }).limit(50),
    db().from('hawks_leads').select('id,first_name,business_name,industry,step,updated_at').gt('updated_at', new Date(now - 90e3).toISOString()).is('completed_at', null).order('updated_at', { ascending: false }).limit(20),
  ]);
  return { now: now.toISOString(), leads: check(leads), enquiries: enquiries.error ? [] : enquiries.data, online: check(online) };
}
