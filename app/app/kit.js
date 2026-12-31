'use client';
// Shared building blocks for generated apps.
import { useState } from 'react';
import Icon from '../home/icons';
import { INDUSTRIES, itemImg, img, gymProfile, sportsProfile } from '../../lib/templates';

import { restaurantMenu } from '../../lib/restaurant-menu';

export { Icon };

export function Img({ src, alt = '', className = '', style }) {
  const [failedSrc, setFailedSrc] = useState(null);
  if (!src || failedSrc === src) return <span className={'g-imgfb ' + className} style={style} aria-hidden="true"/>;
  return <img src={src} alt={alt} className={className} style={style} onError={() => setFailedSrc(src)} loading="lazy"/>;
}

export const money = (n, big) => n === 0 ? 'Free' : '$' + (big || n >= 10000 ? Math.round(n).toLocaleString('en-US') : n % 1 ? n.toFixed(2) : n.toLocaleString('en-US'));
const DUR = /\d+\s?(min|hr|hrs|hour|hours|day|days|week|weeks)\b|half day|per (visit|hour|day|session)|Grooming|Quote/i;
export const isService = item => DUR.test(item.m);
export const priceLabel = item => item.m === 'Quote' || (item.p === 0 && /Quote/.test(item.m)) ? 'Quote' : item.p === 0 && !/min|hr|week|day|month|term|year/.test(item.m) ? 'Enquire' : money(item.p);
const fitnessProfile = cfg => sportsProfile(cfg) || gymProfile(cfg);
export const heroImg = cfg => fitnessProfile(cfg)?.heroImage || img(cfg.i, 1);
export const itemPic = (cfg, i) => {
  const menu = restaurantMenu(cfg);
  if (menu) return menu[i % menu.length]?.image || itemImg(cfg.i, i % 4);
  const fitness = fitnessProfile(cfg);
  return fitness ? fitness.itemImages[i % fitness.itemImages.length] : itemImg(cfg.i, i % 4);
};
export const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };
export const nextDays = (n = 7, offset = 0) => Array.from({ length: n }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i + offset); return d; });
export const dayName = d => d.toLocaleDateString('en-US', { weekday: 'short' });
export const shortDate = d => d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
export const TIMES = ['9:00', '10:30', '11:15', '13:00', '14:30', '16:00', '17:15', '18:30'];

// Readable text colour on top of the accent.
export function onColor(hex) {
  const h = (hex || '#000000').replace('#', '');
  const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.45 ? '#0b0b0f' : '#ffffff';
}

const AV = ['av1', 'av2', 'av3', 'av4', 'av5', 'coach'];
const NAMES = ['Dr. Sarah Lane', 'Dr. Aisha Rahman', 'Dr. John Miller', 'Dr. Sofia Lindqvist', 'Dr. Marcus Chen'];
const ROLES = {
  doctors: [['Dr. Sarah Lane', 'Cardiologist'], ['Dr. Aisha Rahman', 'General practitioner'], ['Dr. John Miller', 'Dentist'], ['Dr. Sofia Lindqvist', 'Paediatrician']],
  vets: [['Dr. Emma Hart', 'Senior vet'], ['Dr. Leo Park', 'Surgeon'], ['Mia Collins', 'Vet nurse'], ['Dr. Ravi Shah', 'Exotics vet']],
  stylists: [['Chloé Martin', 'Senior stylist'], ['Jordan Blake', 'Colour expert'], ['Amara Okafor', 'Nail artist'], ['Lina Costa', 'Brow & lash']],
  coaches: [['Alex Morgan', 'Head coach'], ['Chris Walker', 'Strength coach'], ['Aleesh Arif', 'HIIT coach'], ['Sara Khan', 'Mobility coach']],
  lawyers: [['Eleanor Hartwell', 'Senior partner'], ['James Whitfield', 'Family law'], ['Priya Nair', 'Property law'], ['Tom Becker', 'Business law']],
  agents: [['Daniel Brooks', 'Senior agent'], ['Emma Clarke', 'Lettings'], ['Omar Haddad', 'Valuations'], ['Grace Kim', 'New homes']],
  vendors: [['FixerHub', 'Plumbing'], ['CleanSweep', 'Cleaning'], ['TechPros', 'IT support'], ['GreenThumb', 'Landscaping']],
  advisors: [['Natalie Ross', 'Wealth advisor'], ['Victor Lang', 'Mortgage advisor'], ['Hiro Tanaka', 'Business banking'], ['Ana Silva', 'Insurance specialist']],
  default: [['Alex Morgan', 'Founder'], ['Sam Rivera', 'Lead specialist'], ['Jo Patel', 'Project manager'], ['Chris Lee', 'Customer care']],
};
export function teamFor(cfg, key) {
  const arch = INDUSTRIES[cfg.i].arch;
  const set = key === 'doctors' ? ROLES.doctors : key === 'vendors' ? ROLES.vendors
    : cfg.i === 'vet' ? ROLES.vets : arch === 'beauty' ? ROLES.stylists : arch === 'fitness' ? ROLES.coaches : cfg.i === 'law' ? ROLES.lawyers
    : arch === 'property' ? ROLES.agents : arch === 'finance' ? ROLES.advisors : arch === 'health' ? ROLES.doctors : ROLES.default;
  const profile = fitnessProfile(cfg);
  const roles = profile?.practiceMode === 'mindbody' ? ['Lead instructor', 'Movement instructor', 'Practice instructor', 'Mobility instructor'] : profile?.practiceMode === 'nutrition' ? ['Nutrition coach', 'Habit coach', 'Planning coach', 'Wellbeing coach'] : arch === 'fitness' ? ['Head coach', 'Skills coach', 'Session coach', 'Movement coach'] : null;
  return set.map(([name, role], i) => ({ name, role: roles?.[i] || role, img: '/media/' + AV[(i + (cfg.i.length % 3)) % AV.length] + '.jpg', rating: (4.7 + (i % 3) / 10).toFixed(1), years: 4 + i * 3, rate: 40 + i * 15, vendor: key === 'vendors' }));
}
export { NAMES };

export const REVIEWS = [
  ['av5', 'Emily R.', 5, 'So easy to use. Booked in under a minute and got a reminder the day before.'],
  ['av2', 'Marcus T.', 5, 'Love having everything in one place. The rewards are a nice touch.'],
  ['av1', 'Sofia L.', 4, 'Friendly team and the app makes it effortless. Highly recommend!'],
  ['av4', 'Daniel K.', 5, 'Fast, clear and reliable. Exactly what I needed.'],
];

export const ARTICLES = cfg => {
  const t = INDUSTRIES[cfg.i];
  if (cfg.i === 'news') return t.items.slice(0, 3).map((x, i) => ({ title: x.n, tag: x.m.split(' · ')[0], mins: x.m.split(' · ')[1] || '4 min read', body: x.d, img: itemPic(cfg, i) }));
  return [
    { title: `5 things to know before choosing a ${t.noun}`, tag: 'Guide', mins: '4 min read', body: 'Our team shares what really matters, and the questions worth asking first.', img: itemPic(cfg, 3) },
    { title: `What's new at ${cfg.n} this month`, tag: 'Update', mins: '2 min read', body: 'New services, longer opening hours and a few surprises for regulars.', img: itemPic(cfg, 0) },
    { title: 'Behind the scenes with our team', tag: 'Story', mins: '6 min read', body: 'Meet the people who make it all happen every single day.', img: itemPic(cfg, 1) },
  ];
};

// Tiny charts (SVG, no libraries)
export function Bars({ values, labels, color, height = 110, max = 100, ghost = true }) {
  return <div className="g-bars" style={{ height }}>{values.map((v, i) => <div key={i} className="g-bar"><div className="g-bar-track">{ghost && <i className="g-bar-ghost"/>}<i className="g-bar-fill" style={{ height: Math.max(6, v / max * 100) + '%', background: color, animationDelay: i * 60 + 'ms' }}/></div>{labels && <small>{labels[i]}</small>}</div>)}</div>;
}
export function Ring({ value, size = 120, stroke = 12, color, track = 'rgba(127,127,127,.18)', children }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  return <div className="g-ring" style={{ width: size, height: size }}><svg width={size} height={size}><circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none"/><circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} transform={`rotate(-90 ${size / 2} ${size / 2})`} className="g-ring-arc"/></svg><div className="g-ring-in">{children}</div></div>;
}
export function Donut({ parts, size = 130, stroke = 18 }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, total = parts.reduce((a, p) => a + p[1], 0);
  let off = 0;
  return <svg width={size} height={size} className="g-donut">{parts.map(([, v, col], i) => { const len = v / total * c; const el = <circle key={i} cx={size / 2} cy={size / 2} r={r} stroke={col} strokeWidth={stroke} fill="none" strokeDasharray={`${Math.max(0, len - 3)} ${c}`} strokeDashoffset={-off} transform={`rotate(-90 ${size / 2} ${size / 2})`}/>; off += len; return el; })}</svg>;
}
export function Line({ points, color, height = 110 }) {
  const w = 300, max = Math.max(...points), min = Math.min(...points);
  const xy = points.map((p, i) => [i / (points.length - 1) * w, height - 10 - (p - min) / Math.max(1, max - min) * (height - 24)]);
  const d = xy.map(([x, y], i) => (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)).join(' ');
  return <svg viewBox={`0 0 ${w} ${height}`} className="g-line" preserveAspectRatio="none"><path d={d + ` L${w} ${height} L0 ${height} Z`} fill={color} opacity=".18"/><path d={d} fill="none" stroke={color} strokeWidth="3" strokeLinejoin="round"/>{xy.length && <circle cx={xy[xy.length - 2][0]} cy={xy[xy.length - 2][1]} r="5" fill="#fff" stroke={color} strokeWidth="3"/>}</svg>;
}

export function Stars({ n = 5 }) { return <span className="g-stars">{'★★★★★'.slice(0, n)}<span>{'★★★★★'.slice(n)}</span></span>; }

export function Qr({ seed = 7 }) {
  return <div className="g-qr">{Array.from({ length: 81 }, (_, i) => <i key={i} style={{ opacity: ((i * seed + (i >> 2) * 3) % 5) > 1 || [0, 1, 9, 10, 7, 8, 16, 17, 63, 64, 72, 73].includes(i) ? 1 : 0 }}/>)}</div>;
}

export function Empty({ icon = 'bag', text, children }) {
  return <div className="g-empty"><span><Icon name={icon} size={26}/></span><p>{text}</p>{children}</div>;
}
