import { notFound } from 'next/navigation';
import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import '../generated.css';
import '../shell.css';
import { decodeApp, INDUSTRIES } from '../../../lib/templates';
import Shell from '../shell';
import { user } from '../../../lib/hawks';

export async function generateMetadata({ params }) {
  const { code } = await params;
  const cfg = decodeApp(code);
  if (!cfg) return {};
  return {
    title: cfg.n,
    description: INDUSTRIES[cfg.i].tagline,
    manifest: `/app/${code}/manifest.webmanifest`,
    appleWebApp: { capable: true, title: cfg.n, statusBarStyle: 'default' },
    icons: { icon: `/app/${code}/icon`, apple: { url: `/app/${code}/icon?format=png`, sizes: '180x180', type: 'image/png' } },
  };
}
export async function generateViewport({ params }) {
  const cfg = decodeApp((await params).code);
  return { themeColor: cfg?.c || '#0b73b9', width: 'device-width', initialScale: 1, viewportFit: 'cover' };
}
export default async function AppPage({ params }) {
  const { code } = await params;
  const cfg = decodeApp(code);
  if (!cfg) notFound();
  const account = await user().catch(() => null);
  return <Shell cfg={cfg} code={code} meetingContact={{
    name: account?.user_metadata?.name || cfg.first || '',
    email: account?.email || '',
  }}/>;
}
