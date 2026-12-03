import { admin, live } from '../../../../lib/leads';
export const dynamic = 'force-dynamic';
export async function GET(request) {
  if (!await admin()) return Response.json({ message: 'Not allowed.' }, { status: 403 });
  try {
    return Response.json(await live(new URL(request.url).searchParams.get('since')), { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return Response.json({ message: 'Live feed unavailable.' }, { status: 503 });
  }
}
