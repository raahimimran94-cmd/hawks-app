import { check, db, isAdmin, user } from './hawks';
import { INDUSTRIES } from './templates';

export const STEP_LABELS = { industry: 'Chose industry', intent: 'Set goal', first: 'Gave name', business: 'Named business', email: 'Gave email', features: 'Picked features', style: 'Picked style', built: 'App built' };
export const statusFilters = { 'In progress': 'progress', 'Email captured': 'email', 'App built': 'built' };
export const industries = Object.values(INDUSTRIES).map(t => t.label);
export const admin = async () => isAdmin(await user());
export const table = () => db().from('hawks_leads');
const columns = 'id,first_name,email,business_name,industry,intent,step,app_code,completed_at,created_at,updated_at';
export const status = row => row.completed_at ? 'App built' : row.email ? 'Email captured' : 'In progress';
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
    query = query.or(['first_name', 'email', 'business_name', 'idea'].map(c => c + '.ilike.' + term).join(','));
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
export async function totals() {
  const head = () => table().select('id', { count: 'exact', head: true });
  const results = await Promise.all([head(), head().neq('email', ''), head().not('completed_at', 'is', null), db().from('hawks_contacts').select('id', { count: 'exact', head: true })]);
  return results.map(r => { if (r.error && r.error.code !== '42P01') check(r); return r.count || 0; });
}
