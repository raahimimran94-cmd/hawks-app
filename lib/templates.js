// Industry templates for the rule-based app builder (no AI).
// Each feature key maps to a screen in the generated app.
export const FEATURES = {
  booking: { label: 'Online booking', hint: 'Customers pick a service, date and time', tab: 'Book', icon: 'calendar' },
  services: { label: 'Services & prices', hint: 'Show what you offer and what it costs', tab: 'Services', icon: 'layers' },
  menu: { label: 'Menu & ordering', hint: 'Browse the menu and order ahead', tab: 'Menu', icon: 'bag' },
  shop: { label: 'Online shop', hint: 'Products, basket and checkout', tab: 'Shop', icon: 'cart' },
  quote: { label: 'Quote requests', hint: 'Customers describe the job and get a quote', tab: 'Quote', icon: 'chat' },
  listings: { label: 'Property listings', hint: 'Browse homes with photos and prices', tab: 'Homes', icon: 'home' },
  classes: { label: 'Class timetable', hint: 'See the schedule and reserve a spot', tab: 'Classes', icon: 'calendar' },
  gallery: { label: 'Portfolio gallery', hint: 'Show off your best work', tab: 'Gallery', icon: 'sparkles' },
  loyalty: { label: 'Loyalty rewards', hint: 'Stamp card that brings people back', tab: 'Rewards', icon: 'star' },
  contact: { label: 'Contact & directions', hint: 'Call, message and find you', tab: 'Contact', icon: 'pin' },
};

const svc = (name, price, duration, desc) => ({ name, price, duration, desc });

export const INDUSTRIES = {
  dental: {
    emoji: '🦷', label: 'Dental Clinic', noun: 'dental clinic', image: 'i-dental', suggestedName: 'Bright Smile Dental',
    tagline: 'Healthy smiles for the whole family', cta: 'Book a check-up', features: ['booking', 'services', 'loyalty', 'contact'],
    items: [svc('Check-up & clean', 65, '45 min', 'Full exam, scale and polish'), svc('Teeth whitening', 249, '60 min', 'In-chair professional whitening'), svc('Invisalign consultation', 0, '30 min', 'Free scan and treatment plan'), svc('Emergency appointment', 95, '30 min', 'Same-day pain relief')],
  },
  restaurant: {
    emoji: '🍽️', label: 'Restaurant', noun: 'restaurant', image: 'i-restaurant', suggestedName: 'The Corner Table',
    tagline: 'Seasonal plates, made fresh daily', cta: 'Reserve a table', features: ['menu', 'booking', 'loyalty', 'contact'],
    items: [svc('Burrata & heirloom tomato', 12, 'Starter', 'Basil oil, sourdough crumb'), svc('Slow-cooked short rib', 24, 'Main', 'Mash, glazed carrots, jus'), svc('Wild mushroom risotto', 18, 'Main', 'Parmesan, truffle oil'), svc('Dark chocolate tart', 8, 'Dessert', 'Salted caramel, crème fraîche')],
  },
  plumbing: {
    emoji: '🔧', label: 'Plumbing Business', noun: 'plumbing business', image: 'i-plumbing', suggestedName: 'FlowRight Plumbing',
    tagline: 'Fast, fixed-price plumbing you can trust', cta: 'Get a quote', features: ['quote', 'services', 'booking', 'contact'],
    items: [svc('Leak repair', 89, '1 hr', 'Find and fix leaks fast'), svc('Boiler service', 79, '1 hr', 'Annual safety check'), svc('Blocked drain', 99, '1 hr', 'Jetting and clearance'), svc('Bathroom fitting', 0, 'Quote', 'Full design and install')],
  },
  estate: {
    emoji: '🏠', label: 'Estate Agency', noun: 'estate agency', image: 'house1', suggestedName: 'Keystone Homes',
    tagline: 'Find a place that feels like home', cta: 'Book a viewing', features: ['listings', 'booking', 'contact'],
    items: [svc('Willow House', 485000, '3 bed · 2 bath', '12 Willow Lane, Riverside'), svc('Cedar View', 392000, '2 bed · 1 bath', '4 Cedar Close, Northgate'), svc('Oak Terrace', 615000, '4 bed · 3 bath', '27 Oak Terrace, Hillside')],
  },
  driving: {
    emoji: '🎓', label: 'Driving School', noun: 'driving school', image: 'i-driving', suggestedName: 'Green Light Driving',
    tagline: 'Pass first time with patient instructors', cta: 'Book a lesson', features: ['booking', 'services', 'contact'],
    items: [svc('Single lesson', 38, '60 min', 'Manual or automatic'), svc('Beginner block', 340, '10 hrs', 'Save $40 on 10 lessons'), svc('Intensive course', 899, '1 week', 'Fast-track to test day'), svc('Mock test', 45, '60 min', 'Real test route practice')],
  },
  wedding: {
    emoji: '📸', label: 'Wedding Photography', noun: 'wedding photography business', image: 'i-wedding', suggestedName: 'Golden Hour Studio',
    tagline: 'Your day, beautifully remembered', cta: 'Check my date', features: ['gallery', 'services', 'quote', 'contact'],
    items: [svc('Intimate', 950, '4 hrs', 'Ceremony and portraits'), svc('Classic', 1650, '8 hrs', 'Prep to first dance'), svc('Full day', 2250, '12 hrs', 'Everything plus album')],
  },
  store: {
    emoji: '🛍️', label: 'Online Store', noun: 'online store', image: 'shop', suggestedName: 'Nova Goods',
    tagline: 'Everyday essentials, beautifully made', cta: 'Shop new arrivals', features: ['shop', 'loyalty', 'contact'],
    items: [svc('Everyday tote', 39, 'Bags', 'Organic canvas'), svc('Ceramic mug', 18, 'Home', 'Hand-glazed stoneware'), svc('Linen shirt', 59, 'Clothing', 'Relaxed fit'), svc('Scented candle', 24, 'Home', '40-hour burn')],
  },
  fitness: {
    emoji: '💪', label: 'Fitness / Gym', noun: 'gym', image: 'i-gym', suggestedName: 'Iron & Oak Fitness',
    tagline: 'Stronger every week', cta: 'Book a class', features: ['classes', 'services', 'loyalty', 'contact'],
    items: [svc('HIIT Blast', 0, '45 min', 'Mon & Wed · 7:00 AM'), svc('Strength Club', 0, '60 min', 'Tue & Thu · 6:30 PM'), svc('Spin', 0, '45 min', 'Fri · 12:15 PM'), svc('Monthly membership', 49, 'per month', 'Unlimited classes and gym')],
  },
  other: {
    emoji: '💡', label: 'Something Else', noun: 'business', image: 'i-office', suggestedName: '',
    tagline: 'Everything you need, in one app', cta: 'Book now', features: ['services', 'booking', 'contact'],
    items: [svc('Consultation', 0, '30 min', 'Tell us what you need'), svc('Standard service', 60, '60 min', 'Our most popular option'), svc('Premium service', 120, '90 min', 'The full experience')],
  },
  coffee: {
    emoji: '☕', label: 'Coffee Shop', noun: 'coffee shop', image: 'i-coffee', suggestedName: 'Daybreak Coffee', more: true,
    tagline: 'Order ahead, skip the queue', cta: 'Order ahead', features: ['menu', 'loyalty', 'contact'],
    items: [svc('Flat white', 3.4, 'Coffee', 'Double ristretto, silky milk'), svc('Iced oat latte', 3.9, 'Coffee', 'Oat milk over ice'), svc('Almond croissant', 3.2, 'Bakery', 'Baked every morning'), svc('Avocado toast', 7.5, 'Brunch', 'Sourdough, chilli, lime')],
  },
  salon: {
    emoji: '💇', label: 'Hair Salon', noun: 'hair salon', image: 'i-salon', suggestedName: 'Studio Luxe', more: true,
    tagline: 'Look good, feel better', cta: 'Book an appointment', features: ['booking', 'services', 'gallery', 'loyalty'],
    items: [svc('Cut & blow-dry', 45, '60 min', 'Wash, cut and style'), svc('Full colour', 85, '2 hrs', 'Root to tip colour'), svc('Balayage', 140, '3 hrs', 'Hand-painted highlights'), svc('Blow-dry', 30, '45 min', 'Smooth or bouncy')],
  },
  yoga: {
    emoji: '🧘', label: 'Yoga Studio', noun: 'yoga studio', image: 'i-yoga', suggestedName: 'Still Point Yoga', more: true,
    tagline: 'Breathe, move, restore', cta: 'Reserve a class', features: ['classes', 'services', 'loyalty', 'contact'],
    items: [svc('Vinyasa Flow', 0, '60 min', 'Mon · 7:00 AM'), svc('Yin & Restore', 0, '75 min', 'Wed · 7:30 PM'), svc('Beginners', 0, '60 min', 'Sat · 10:00 AM'), svc('10-class pass', 110, 'pass', 'Valid for 3 months')],
  },
  tutoring: {
    emoji: '📚', label: 'Tutoring', noun: 'tutoring business', image: 'i-tutoring', suggestedName: 'Bright Minds Tutoring', more: true,
    tagline: 'Confidence in every subject', cta: 'Book a lesson', features: ['booking', 'services', 'contact'],
    items: [svc('Maths (GCSE)', 40, '60 min', 'Exam-focused support'), svc('English', 40, '60 min', 'Reading and writing'), svc('Science', 42, '60 min', 'Biology, chemistry, physics'), svc('Free assessment', 0, '30 min', 'Find the right level')],
  },
  carwash: {
    emoji: '🚗', label: 'Car Wash', noun: 'mobile car wash', image: 'i-carwash', suggestedName: 'SparkleGo Car Wash', more: true,
    tagline: 'We come to you', cta: 'Book a wash', features: ['booking', 'services', 'loyalty', 'contact'],
    items: [svc('Express wash', 15, '30 min', 'Exterior wash and dry'), svc('Full valet', 45, '90 min', 'Inside and out'), svc('Ceramic coat', 199, '4 hrs', '12-month protection')],
  },
  bakery: {
    emoji: '🧁', label: 'Bakery', noun: 'bakery', image: 'i-bakery', suggestedName: 'Rise & Crumb', more: true,
    tagline: 'Fresh from the oven', cta: 'Pre-order', features: ['menu', 'loyalty', 'contact'],
    items: [svc('Sourdough loaf', 4.5, 'Bread', '48-hour ferment'), svc('Cinnamon bun', 3, 'Sweet', 'Cardamom sugar'), svc('Celebration cake', 38, 'Cakes', 'Serves 12, order 48h ahead')],
  },
  cleaning: {
    emoji: '🧽', label: 'Cleaning Service', noun: 'cleaning service', image: 'i-cleaning', suggestedName: 'Fresh Start Cleaning', more: true,
    tagline: 'Spotless homes, happy weekends', cta: 'Book a clean', features: ['booking', 'services', 'quote', 'contact'],
    items: [svc('Regular clean', 18, 'per hour', 'Weekly or fortnightly'), svc('Deep clean', 160, '1 day', 'Top to bottom'), svc('End of tenancy', 220, '1 day', 'Deposit-back guarantee')],
  },
  roofing: {
    emoji: '🏚️', label: 'Roofing', noun: 'roofing company', image: 'i-roofing', suggestedName: 'Ridge & Rafter Roofing', more: true,
    tagline: 'Built to weather anything', cta: 'Get a free quote', features: ['quote', 'services', 'gallery', 'contact'],
    items: [svc('Roof repair', 0, 'Quote', 'Slipped tiles, leaks, flashing'), svc('Full replacement', 0, 'Quote', 'Pitched and flat roofs'), svc('Gutter clean', 75, '2 hrs', 'Clear and check gutters')],
  },
  spa: {
    emoji: '💆', label: 'Spa & Massage', noun: 'spa', image: 'i-spa', suggestedName: 'Serenity Spa', more: true,
    tagline: 'Time for you', cta: 'Book a treatment', features: ['booking', 'services', 'loyalty', 'contact'],
    items: [svc('Swedish massage', 65, '60 min', 'Relaxing full body'), svc('Deep tissue', 75, '60 min', 'Targets tension'), svc('Signature facial', 70, '60 min', 'Glow-boosting')],
  },
  pets: {
    emoji: '🐾', label: 'Pet Care', noun: 'pet care business', image: 'dog', suggestedName: 'Wagly Pet Care', more: true,
    tagline: 'Happy pets, happy owners', cta: 'Book grooming', features: ['booking', 'services', 'loyalty', 'contact'],
    items: [svc('Full groom', 45, '2 hrs', 'Bath, cut and nails'), svc('Dog walk', 14, '60 min', 'Group or solo'), svc('Day care', 28, 'per day', 'Play, rest and treats')],
  },
};

export const MAIN_INDUSTRIES = Object.entries(INDUSTRIES).filter(([, v]) => !v.more).map(([k]) => k);
export const MORE_INDUSTRIES = Object.entries(INDUSTRIES).filter(([, v]) => v.more).map(([k]) => k);

const keywords = [
  ['dental', /dent|teeth|tooth|orthodont/i], ['restaurant', /restaurant|bistro|diner|takeaway|pizza|grill|kitchen/i],
  ['plumbing', /plumb|boiler|heating|pipe/i], ['estate', /estate|property|letting|realtor|homes? for|rental agen/i],
  ['driving', /driving|driver|instructor/i], ['wedding', /wedding|photograph|videograph/i], ['store', /shop|store|boutique|ecommerce|e-commerce|retail|sell/i],
  ['fitness', /gym|fitness|personal train|crossfit|boxing/i], ['coffee', /coffee|caf[eé]|espresso/i], ['salon', /salon|barber|hair|nail|beauty|lash/i],
  ['yoga', /yoga|pilates|meditat/i], ['tutoring', /tutor|lesson|teach|school|class(es)? for kids/i], ['carwash', /car ?wash|valet|detailing/i],
  ['bakery', /bakery|bake|cake|patisserie/i], ['cleaning', /clean/i], ['roofing', /roof|gutter/i], ['spa', /spa|massage|therap/i], ['pets', /pet|dog|cat|groom|vet/i],
];
export function inferIndustry(text) {
  for (const [key, re] of keywords) if (re.test(text || '')) return key;
  return 'other';
}

export const COLORS = [
  ['#0b73b9', 'Horizon blue'], ['#111827', 'Midnight'], ['#0f766e', 'Teal'], ['#7c3aed', 'Violet'],
  ['#db2777', 'Berry'], ['#ea580c', 'Sunset'], ['#16a34a', 'Fresh green'], ['#b45309', 'Amber'],
];
export const STYLES = [['modern', 'Modern & clean'], ['bold', 'Bold & vibrant'], ['elegant', 'Elegant & premium']];

export const INTENTS = [
  ['real', '💰 I want help building the real thing', "Love that. I'll design it like a production app so our team can take it all the way when you're ready."],
  ['business', "🚀 It's for my business", "Perfect. I'll keep it aimed at your customers rather than at a demo."],
  ['explore', '💡 Just exploring an idea', "Great. Let's see what your idea looks like as a real app, no commitment."],
];

// Compact, URL-safe app code so a generated app works without a database.
export function encodeApp(config) {
  const json = JSON.stringify(config);
  const b64 = typeof Buffer !== 'undefined' ? Buffer.from(json, 'utf8').toString('base64') : btoa(unescape(encodeURIComponent(json)));
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function decodeApp(code) {
  try {
    if (typeof code !== 'string' || code.length > 4000) return null;
    const b64 = code.replace(/-/g, '+').replace(/_/g, '/');
    const json = typeof Buffer !== 'undefined' ? Buffer.from(b64, 'base64').toString('utf8') : decodeURIComponent(escape(atob(b64)));
    return normalizeApp(JSON.parse(json));
  } catch { return null; }
}
export function normalizeApp(raw) {
  const s = (v, n) => typeof v === 'string' ? v.trim().slice(0, n) : '';
  const industry = Object.hasOwn(INDUSTRIES, raw?.i) ? raw.i : 'other';
  const t = INDUSTRIES[industry];
  const name = s(raw?.n, 60) || t.suggestedName || 'My Business';
  const features = Array.isArray(raw?.f) ? [...new Set(raw.f.filter(k => Object.hasOwn(FEATURES, k)))].slice(0, 6) : [];
  const color = COLORS.some(([c]) => c === raw?.c) ? raw.c : COLORS[0][0];
  const style = STYLES.some(([k]) => k === raw?.s) ? raw.s : 'modern';
  return { i: industry, n: name, f: features.length ? features : t.features, c: color, s: style, d: s(raw?.d, 200), o: s(raw?.o, 40) };
}
