// Sends the "your app is ready" email through Resend when RESEND_API_KEY and EMAIL_FROM are set.
const esc = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const canEmail = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
export async function sendAppEmail({ to, first, business, link }) {
  if (!canEmail()) return false;
  const html = `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#0f172a">
    <h1 style="font-weight:400;font-size:26px">${esc(business)} is ready${first ? ', ' + esc(first) : ''} 🎉</h1>
    <p style="color:#475569;line-height:1.6">Your interactive app is built. Open it on your phone, tap through every screen, then add it to your home screen.</p>
    <p><a href="${esc(link)}" style="display:inline-block;background:#0b73b9;color:#fff;padding:12px 22px;border-radius:999px;text-decoration:none">Open my app</a></p>
    <p style="color:#475569;font-size:14px;line-height:1.6"><b>Install it:</b> iPhone: tap Share → Add to Home Screen. Android: tap ⋮ → Install app.</p>
    <p style="color:#94a3b8;font-size:12px">Your link: ${esc(link)}<br>Hawk Horizon Digital</p></div>`;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST', headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [to], subject: `Your ${business} app is ready`, html }),
  });
  return res.ok;
}
