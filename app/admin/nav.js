'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Icon from '../home/icons';
const items = [['/admin', 'chart', 'Dashboard'], ['/admin/leads', 'user', 'App builder leads'], ['/admin/enquiries', 'chat', 'Website enquiries']];
export default function AdminNav({ badge = 0 }) {
  const path = usePathname();
  return <nav className="ad-nav">{items.map(([href, icon, label]) => {
    const on = href === '/admin' ? path === '/admin' : path.startsWith(href);
    return <Link key={href} href={href} className={on ? 'on' : ''}><Icon name={icon} size={18}/>{label}{href === '/admin/enquiries' && badge > 0 && <em className="ad-badge">{badge}</em>}</Link>;
  })}</nav>;
}
