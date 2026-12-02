import { contacts } from '../../../lib/leads';
export default async function Messages() {
  const rows = await contacts();
  return <>
    <header className="ad-head"><div><p className="ad-kicker">Messages</p><h1>Contact form</h1></div></header>
    <section className="ad-msgs">{rows.map(r => <div key={r.id} className="ad-card ad-msg"><span>{r.name[0]?.toUpperCase()}</span><div><b>{r.name}</b><small>{new Date(r.created_at).toUTCString()}</small><p><a href={'mailto:' + r.email}>{r.email}</a>{r.phone && <> · <a href={'tel:' + r.phone.replace(/[^0-9+]/g, '')}>{r.phone}</a></>}</p></div><a className="ad-btn" href={'mailto:' + r.email}>Reply</a></div>)}
      {!rows.length && <div className="ad-card ad-empty">No messages yet.</div>}</section>
  </>;
}
