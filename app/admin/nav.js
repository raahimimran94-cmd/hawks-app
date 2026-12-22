'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Icon from '../home/icons';
const items = [['/admin', 'chart', 'Dashboard'], ['/admin/analytics', 'activity', 'Google Analytics'], ['/admin/leads', 'user', 'App builder leads'], ['/admin/enquiries', 'chat', 'Website enquiries'], ['/admin/expert-leads', 'headset', 'Talk to an expert']];
export default function AdminNav({ badge = 0, expertBadge = 0 }) {
  const path = usePathname();
  return <nav className="ad-nav">{items.map(([href, icon, label]) => {
    const on = href === '/admin' ? path === '/admin' : path.startsWith(href);
    const count = href === '/admin/enquiries' ? badge : href === '/admin/expert-leads' ? expertBadge : 0;
    return <Link key={href} href={href} className={on ? 'on' : ''}><Icon name={icon} size={18}/>{label}{count > 0 && <em className="ad-badge">{count}</em>}</Link>;
  })}</nav>;
}
