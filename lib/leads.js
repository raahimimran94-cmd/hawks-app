import { categories } from './model';
import { check, db, isAdmin, user } from './hawks';

export const statusFilters = {
  Started: ['progress_at', 'is', null],
  'In Progress': ['progress_at', 'not', null, 'signup_at'],
  'Signed Up': ['signup_at', 'not', null, 'generated_at'],
  'Preview Generated': ['generated_at', 'not', null, 'opened_at'],
  'Preview Opened': ['opened_at', 'not', null],
  'Anonymous Draft': ['owner', 'is', null],
};
export function status(row) {
  if (row.opened_at) return 'Preview Opened';
  if (row.generated_at) return 'Preview Generated';
  if (row.signup_at) return 'Signed Up';
  if (row.progress_at) return 'In Progress';
  return 'Started';
}
export const admin = async () => isAdmin(await user());
export const table = () => db().from('hawks_drafts');
const columns = 'id,owner,name,email,business_name,industry,last_completed_step,started_at,progress_at,signup_at,generated_at,opened_at,updated_at';
export const business = row => row.business_name || '';
export const industry = row => row.industry || '';
export const step = row => row.last_completed_step || '';
export function filters(raw) {
  const string = key => typeof raw[key] === 'string' ? raw[key] : '';
  const date = key => /^\d{4}-\d{2}-\d{2}$/.test(string(key)) && Number.isFinite(Date.parse(string(key))) ? string(key) : '';
  return { q: string('q').trim().slice(0,100), status: Object.hasOwn(statusFilters,string('status')) ? string('status') : '', industry: Object.hasOwn(categories,string('industry')) ? string('industry') : '', from: date('from'), to: date('to') };
}
export async function list(filter, offset, size) {
  let query = table().select(columns, { count: 'exact' });
  if (filter.q) {
    const term = JSON.stringify('*' + filter.q.replace(/[*%_\\]/g,' ') + '*');
    query = query.or(['name','email','business_name','original_idea'].map(column => column + '.ilike.' + term).join(','));
  }
  if (filter.status) {
    const [column, op, value, excluded] = statusFilters[filter.status];
    query = op === 'is' ? query.is(column,value) : query.not(column,'is',value);
    if (excluded) query = query.is(excluded,null);
  }
  if (filter.industry) query = query.eq('industry', filter.industry);
  if (filter.from) query = query.gte('updated_at', filter.from + 'T00:00:00Z');
  if (filter.to) query = query.lte('updated_at', filter.to + 'T23:59:59.999999Z');
  const result = await query.order('updated_at',{ ascending:false }).order('id').range(offset,offset + size - 1);
  return { rows: check(result), count: result.count };
}
export async function totals() {
  const count = column => {
    const query = table().select('id', { count:'exact', head:true });
    return column === 'owner' ? query.is(column,null) : column ? query.not(column,'is',null) : query;
  };
  return Promise.all([null,'owner','signup_at','generated_at','opened_at'].map(async column => {
    const result = await count(column);
    check(result);
    return result.count;
  }));
}
