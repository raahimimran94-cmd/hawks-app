// Demo admin access. Works ONLY while Supabase is not configured (SUPABASE_URL unset),
// so it can never expose real leads. Once Supabase is connected, real accounts are used.
import { createHash, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';
import { encodeApp } from './templates';

export const DEMO = { email: 'admin@hawkhorizon.demo', password: 'HawkDemo#2026' };
const COOKIE = 'hh_demo';
const token = () => createHash('sha256').update('hh-demo:' + DEMO.email + ':' + DEMO.password).digest('hex');
// Demo mode stays on until the website can actually read its own leads table:
// Supabase not configured, misconfigured, or migrations not run yet.
let cached = { at: 0, value: true };
export async function demoMode() {
  if (!process.env.SUPABASE_URL) return true;
  if (Date.now() - cached.at < 60000) return cached.value;
  let value = false;
  try {
    const client = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
    const { error } = await client.from('hawks_leads').select('id', { head: true, count: 'exact' }).limit(1);
    // Any failure means the website cannot read real leads, so sample data is safe to show.
    value = Boolean(error);
  } catch { value = true; }
  cached = { at: Date.now(), value };
  return value;
}
export function demoCredentialsMatch(email, password) {
  const a = Buffer.from(String(email).toLowerCase() + '\n' + String(password));
  const b = Buffer.from(DEMO.email + '\n' + DEMO.password);
  return a.length === b.length && timingSafeEqual(a, b);
}
export async function demoUser() {
  if (!await demoMode()) return null;
  const value = (await cookies()).get(COOKIE)?.value;
  return value === token() ? { id: 'demo', email: DEMO.email, demo: true, user_metadata: { name: 'Demo Admin' } } : null;
}
export const demoCookie = secure => [COOKIE, token(), { httpOnly: true, sameSite: 'lax', secure, path: '/', maxAge: 60 * 60 * 8 }];
export const DEMO_COOKIE = COOKIE;

const ago = (h) => new Date(Date.now() - h * 3600e3).toISOString();
const lead = (id, first, email, phone, business, i, label, intent, features, color, style, step, hours, built) => ({
  id: '00000000-0000-4000-8000-' + String(id).padStart(12, '0'), first_name: first, email, phone, business_name: business, industry: label, idea: '', intent, features, color, style, step,
  app_code: built ? encodeApp({ i, n: business, f: features, c: color, s: style }) : '', completed_at: built ? ago(hours) : null, created_at: ago(hours + 0.3), updated_at: ago(hours),
});
export const DEMO_LEADS = [
  lead(1, 'Sarah', 'sarah@brightsmile.co', '+1 415 555 0142', 'Bright Smile Dental', 'dental', 'Dental Clinic', 'business', ['booking', 'services', 'loyalty', 'contact'], '#0b73b9', 'modern', 'built', 0.4, true),
  lead(2, 'Marco', 'marco@cornertable.com', '+44 7700 900123', 'The Corner Table', 'restaurant', 'Restaurant', 'real', ['menu', 'booking', 'loyalty', 'contact'], '#b45309', 'elegant', 'built', 2, true),
  lead(3, 'Aisha', 'aisha@ironoak.fit', '+971 50 123 4567', 'Iron & Oak Fitness', 'fitness', 'Fitness / Gym', 'business', ['classes', 'services', 'loyalty', 'contact'], '#111827', 'bold', 'built', 5, true),
  lead(4, 'Tom', 'tom@flowright.co', '', 'FlowRight Plumbing', 'plumbing', 'Plumbing Business', 'business', ['quote', 'services', 'booking', 'contact'], '#0f766e', 'modern', 'features', 7, false),
  lead(5, 'Priya', 'priya@riseandcrumb.com', '+92 300 1234567', 'Rise & Crumb', 'bakery', 'Bakery', 'explore', ['menu', 'loyalty', 'contact'], '#db2777', 'bold', 'built', 20, true),
  lead(6, 'Daniel', 'dan@keystonehomes.com', '+1 646 555 0199', 'Keystone Homes', 'estate', 'Estate Agency', 'real', ['listings', 'booking', 'contact'], '#0b73b9', 'elegant', 'built', 26, true),
  lead(7, '', '', '', 'Studio Luxe', 'salon', 'Hair Salon', 'business', [], '', '', 'business', 30, false),
  lead(8, 'Emma', 'emma@goldenhour.studio', '', 'Golden Hour Studio', 'wedding', 'Wedding Photography', 'explore', [], '', '', 'email', 49, false),
  lead(9, 'Leo', 'leo@sparklego.com', '+61 412 345 678', 'SparkleGo Car Wash', 'carwash', 'Car Wash', 'business', ['booking', 'services', 'loyalty', 'contact'], '#7c3aed', 'modern', 'built', 72, true),
  lead(10, '', '', '', '', 'other', 'Something Else', '', [], '', '', 'industry', 80, false),
];
export const DEMO_CONTACTS = [
  { id: 'c1', name: 'Olivia Hart', phone: '+1 212 555 0170', email: 'olivia@hartdesign.co', created_at: ago(3) },
  { id: 'c2', name: 'James Wu', phone: '', email: 'james@wuventures.com', created_at: ago(28) },
  { id: 'c3', name: 'Fatima Khan', phone: '+92 321 7654321', email: 'fatima@khanbeauty.pk', created_at: ago(55) },
];
