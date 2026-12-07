// ---------- colour system for the style step ----------
const hx = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const toHex = rgb => '#' + rgb.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => toHex(hx(a).map((v, i) => v + (hx(b)[i] - v) * t));
function hsl(c) {
  let [r, g, b] = hx(c).map(v => v / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s2 = 0; const l = (mx + mn) / 2;
  if (mx !== mn) { const d = mx - mn; s2 = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
  return [h, s2, l];
}
function fromHsl(h, s2, l) {
  h = ((h % 360) + 360) % 360; const c = (1 - Math.abs(2 * l - 1)) * s2, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return toHex([(r + m) * 255, (g + m) * 255, (b + m) * 255]);
}
const lum = c => { const [r, g, b] = hx(c).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
export const contrastWhite = c => /^#[0-9a-f]{6}$/i.test(c || '') ? 1.05 / (lum(c) + .05) : 1;
export const shades = c => /^#[0-9a-f]{6}$/i.test(c || '') ? [.85, .65, .4, .2, 0, -.2, -.4, -.6].map(t => t >= 0 ? mix(c, '#ffffff', t) : mix(c, '#000000', -t)) : [];
export function paletteMoods(base) {
  const [h, s2, l] = hsl(base);
  const rec = [[base, 'Recommended'], [fromHsl(h, Math.min(1, s2 * 1.1), Math.max(.2, l - .14)), 'Deeper'], [fromHsl(h + 28, s2, l), 'Warm shift'], [fromHsl(h - 28, s2, l), 'Cool shift'],
    [fromHsl(h + 180, Math.min(.75, s2), Math.min(.5, l)), 'Complement'], [fromHsl(h + 150, s2 * .8, .42), 'Split'], [fromHsl(h, .25, .28), 'Muted'], ['#111827', 'Midnight']];
  return [
    ['rec', 'Made for you', rec],
    ['classic', 'Classic', [['#0b73b9', 'Horizon blue'], ['#1e3a8a', 'Navy'], ['#0f766e', 'Teal'], ['#166534', 'Forest'], ['#7c2d12', 'Rust'], ['#6d28d9', 'Royal'], ['#be123c', 'Crimson'], ['#111827', 'Midnight']]],
    ['vibrant', 'Vibrant', [['#ef4723', 'Tomato'], ['#f97316', 'Tangerine'], ['#eab308', 'Sunflower'], ['#16a34a', 'Fresh green'], ['#06b6d4', 'Aqua'], ['#2563eb', 'Electric'], ['#9333ea', 'Grape'], ['#db2777', 'Berry']]],
    ['earthy', 'Earthy', [['#8b5e34', 'Walnut'], ['#a16207', 'Ochre'], ['#b45309', 'Amber'], ['#65743a', 'Olive'], ['#3f6212', 'Moss'], ['#9a3412', 'Terracotta'], ['#78716c', 'Stone'], ['#4b3b2f', 'Espresso']]],
    ['luxe', 'Luxe', [['#b08d57', 'Gold'], ['#8a6d3b', 'Bronze'], ['#5b4636', 'Mocha'], ['#1f2937', 'Graphite'], ['#4c1d95', 'Velvet'], ['#831843', 'Merlot'], ['#0f3d3e', 'Emerald'], ['#000000', 'Onyx']]],
    ['soft', 'Soft', [['#b0736a', 'Rose clay'], ['#c2847a', 'Blush'], ['#7c9a92', 'Sage'], ['#6b8cae', 'Dusty blue'], ['#9b87b5', 'Lavender'], ['#c08552', 'Caramel'], ['#8a9a5b', 'Pistachio'], ['#a3736e', 'Mauve']]],
    ['neon', 'Neon', [['#c6f432', 'Electric lime'], ['#22d3ee', 'Cyber'], ['#f472b6', 'Hot pink'], ['#a3e635', 'Volt'], ['#facc15', 'Laser'], ['#fb7185', 'Coral glow'], ['#818cf8', 'Ultraviolet'], ['#34d399', 'Mint']]],
  ];
}
