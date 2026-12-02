import { decodeApp } from '../../../../lib/templates';
export async function GET(request, { params }) {
  const { code } = await params;
  const cfg = decodeApp(code);
  if (!cfg) return new Response('Not found', { status: 404 });
  const letter = (cfg.n.trim()[0] || 'A').toUpperCase().replace(/[<&>"]/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="${cfg.c}"/><circle cx="420" cy="92" r="140" fill="#fff" opacity=".12"/><text x="256" y="330" text-anchor="middle" font-family="Poppins,Arial,sans-serif" font-size="260" font-weight="700" fill="#fff">${letter}</text></svg>`;
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=86400' } });
}
