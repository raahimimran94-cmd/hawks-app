'use client';

import { GoogleTagManager } from '@next/third-parties/google';
import { usePathname } from 'next/navigation';

export default function SiteGoogleTagManager() {
  const pathname = usePathname();

  if (pathname === '/login' || pathname === '/admin' || pathname?.startsWith('/admin/')) return null;

  return <GoogleTagManager gtmId="GTM-WBK99N7G"/>;
}
