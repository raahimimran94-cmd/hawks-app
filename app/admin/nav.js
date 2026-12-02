'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Icon from '../home/icons';
const items = [['/admin', 'chart', 'Dashboard'], ['/admin/leads', 'user', 'Leads'], ['/admin/messages', 'chat', 'Messages']];
export default function AdminNav() {
  const path = usePathname();
  return <nav className="ad-nav">{items.map(([href, icon, label]) => {
    const on = href === '/admin' ? path === '/admin' : path.startsWith(href);
    return <Link key={href} href={href} className={on ? 'on' : ''}><Icon name={icon} size={18}/>{label}</Link>;
  })}</nav>;
}
