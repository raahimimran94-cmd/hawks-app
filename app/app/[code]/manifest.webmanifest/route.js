import { decodeApp } from '../../../../lib/templates';
export async function GET(request, { params }) {
  const { code } = await params;
  const cfg = decodeApp(code);
  if (!cfg) return new Response('Not found', { status: 404 });
  return Response.json({
    name: cfg.n, short_name: cfg.n.slice(0, 12), start_url: `/app/${code}?source=pwa`, scope: `/app/${code}`, display: 'standalone',
    background_color: '#f8fafc', theme_color: cfg.c,
    icons: [{ src: `/app/${code}/icon`, sizes: 'any', type: 'image/svg+xml', purpose: 'any' }, { src: `/app/${code}/icon?size=512`, sizes: '512x512', type: 'image/svg+xml', purpose: 'maskable' }],
  }, { headers: { 'Content-Type': 'application/manifest+json', 'Cache-Control': 'public, max-age=86400' } });
}
