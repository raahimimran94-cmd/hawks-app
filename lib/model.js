export const features = {
  catalog: { label: 'Browse products', tab: 'Menu', items: ['House Latte', 'Cold Brew', 'Butter Croissant'] },
  order: { label: 'Order for pickup', tab: 'Cart', items: [] },
  services: { label: 'Explore services', tab: 'Services', items: ['Roof Repairs', 'Roof Replacement', 'Roof Inspection'] },
  quote: { label: 'Request a quote', tab: 'Quote', items: [] },
  leak: { label: 'Report a leak', tab: 'Report', items: [] },
  booking: { label: 'Book an appointment', tab: 'Book', items: [] },
  projects: { label: 'View projects', tab: 'Projects', items: ['Recent project', 'Featured project'] },
  contact: { label: 'Find or contact us', tab: 'Contact', items: [] },
};

export const categories = {
  'Coffee shop': ['catalog', 'order', 'contact'],
  Roofing: ['services', 'quote', 'leak', 'projects'],
  Restaurant: ['catalog', 'order', 'booking', 'contact'],
  Salon: ['services', 'booking', 'contact'],
  'Other business': Object.keys(features),
};

export const colors = ['#6044d8', '#214e43', '#aa4a32', '#203d65', '#a92b69'];

export function normalizeDraft(input) {
  const clean = (value, size) => typeof value === 'string' ? value.trim().slice(0, size) : '';
  const category = clean(input?.category, 50);
  const selected = Array.isArray(input?.selected)
    ? [...new Set(input.selected.filter(key => typeof key === 'string' && Object.hasOwn(features, key)))]
    : [];
  const name = clean(input?.name, 80);
  const idea = clean(input?.idea, 300);
  const intent = clean(input?.intent, 50);
  if (!Object.hasOwn(categories, category) || !name || !selected.length || !intent) return null;
  if (category === 'Other business' && !idea) return null;
  return {
    category, name, idea, intent, selected,
    items: clean(input?.items, 450).split(',').map(item => item.trim()).filter(Boolean).slice(0, 12),
    color: colors.includes(input?.color) ? input.color : colors[0],
  };
}

export function inferCategory(idea) {
  if (/roof|gutter/i.test(idea)) return 'Roofing';
  if (/coffee|caf[eé]/i.test(idea)) return 'Coffee shop';
  if (/restaurant|takeaway/i.test(idea)) return 'Restaurant';
  if (/salon|barber/i.test(idea)) return 'Salon';
  return 'Other business';
}
