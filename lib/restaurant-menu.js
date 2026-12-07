import { INDUSTRIES, itemImg } from './templates.js';

const originals = INDUSTRIES.restaurant.items.map((item, index) => ({ ...item, image: itemImg('restaurant', index) }));
const dish = (n, p, m, d) => ({ n, p, m, d, image: '/media/menu/' + n.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.webp' });
const thai = [
  dish('Pad Thai', 14, 'Thai', 'Rice noodles, tamarind, lime and crushed peanuts'),
  dish('Thai Green Curry', 16, 'Thai', 'Coconut curry, Thai basil and jasmine rice'),
  dish('Mango Sticky Rice', 8, 'Thai desserts', 'Ripe mango and coconut sticky rice'),
];
const menus = new Map([
  ['burgers & grill', [originals[0], dish('Grilled Chicken Burger', 13, 'Burgers', 'Grilled chicken, lettuce and house sauce')]],
  ['pizza & italian', [originals[1], dish('Penne Arrabbiata', 14, 'Pasta', 'Penne with tomato, garlic and chilli')]],
  ['thai', thai],
  ['asian', [dish('Sesame Noodle Bowl', 14, 'Asian', 'Wheat noodles, sesame dressing and crisp vegetables'), dish('Ginger Chicken Rice Bowl', 15, 'Asian', 'Ginger chicken with steamed rice and greens')]],
  ['middle eastern', [dish('Chicken Shawarma Plate', 15, 'Middle Eastern', 'Spiced chicken, warm flatbread and pickles'), dish('Falafel & Hummus', 12, 'Middle Eastern', 'Herb falafel, hummus and tahini')]],
  ['healthy & bowls', [originals[2], dish('Roasted Vegetable Bowl', 13, 'Bowls', 'Seasonal vegetables, grains and lemon dressing')]],
  ['fine dining', [dish('Pan-Seared Sea Bass', 25, 'Fine dining', 'Seasonal greens and lemon butter'), dish('Wild Mushroom Risotto', 20, 'Fine dining', 'Arborio rice, mushrooms and parmesan')]],
  ['desserts', [originals[3], dish('Vanilla Bean Panna Cotta', 8, 'Desserts', 'Vanilla cream with berry compote')]],
]);

export function restaurantMenu(cfg) {
  if (cfg.i !== 'restaurant' || !cfg.detail?.length) return null;
  const items = cfg.detail.flatMap(value => {
    const key = value.toLowerCase();
    return menus.get(key) || (/\bthai\b/i.test(value) ? thai : [{ n: value, p: 12, m: 'House menu', d: 'Sample menu item', image: '' }]);
  });
  return [...new Map(items.map(item => [item.n.toLowerCase(), item])).values()];
}
