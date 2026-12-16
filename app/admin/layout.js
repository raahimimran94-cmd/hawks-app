import Link from 'next/link';
import { redirect } from 'next/navigation';
import '@fontsource/poppins/300.css';
import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import './admin.css';
import '../app/generated.css';
import AdminNav from './nav';
import AdminLive from './live';
import Icon from '../home/icons';
import { user, isAdmin } from '../../lib/hawks';
import { newEnquiries, newExpertLeads } from '../../lib/leads';

export const dynamic = 'force-dynamic';
export const metadata = { title: { absolute: 'Admin | Hawk Horizon Apps' }, robots: { index: false } };

export default async function AdminLayout({ children }) {
  const account = await user();
  if (!await isAdmin(account)) redirect('/login');
  const name = account.user_metadata?.name || account.email;
  const [enquiryBadge, expertBadge] = await Promise.all([newEnquiries(), newExpertLeads()]);
  return <div className="ad">
    <aside className="ad-side">
      <Link href="/admin" className="ad-logo"><img src="/brand/logo-white.png" alt="Hawk Horizon Apps"/></Link>
      <AdminNav badge={enquiryBadge} expertBadge={expertBadge}/>
      <AdminLive/>
      <div className="ad-side-foot">
        <a href="/" target="_blank"><Icon name="arrowRight" size={16}/>View website</a>
        <a href="/build" target="_blank"><Icon name="sparkles" size={16}/>Open app builder</a>
        <div className="ad-user"><span>{name[0]?.toUpperCase()}</span><div><b>{name}</b><small>{account.email}</small></div></div>
        <form action="/api/logout" method="post"><button>Log out</button></form>
      </div>
    </aside>
    <div className="ad-main">
      {children}
    </div>
  </div>;
}
