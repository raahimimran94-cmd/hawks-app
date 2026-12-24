import { INDUSTRIES, itemImg } from './templates.js';

const originals = INDUSTRIES.restaurant.items.map((item, index) => ({ ...item, image: itemImg('restaurant', index) }));
const dish = (n, p, m, d, image) => ({
  n, p, m, d,
  image: image || '/media/menu/' + n.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.webp',
});
const thai = [
  dish('Pad Thai', 14, 'Thai', 'Rice noodles, tamarind, lime and crushed peanuts'),
  dish('Thai Green Curry', 16, 'Thai', 'Coconut curry, Thai basil and jasmine rice'),
  dish('Mango Sticky Rice', 8, 'Thai desserts', 'Ripe mango and coconut sticky rice'),
];
const chinese = [
  dish('Kung Pao Chicken', 16, 'Chinese', 'Ginger chicken, vegetables and steamed rice', '/media/menu/ginger-chicken-rice-bowl.webp'),
  dish('Sesame Noodle Bowl', 14, 'Chinese', 'Wheat noodles, sesame dressing and crisp vegetables'),
  dish('Steamed Sea Bass', 22, 'Chinese', 'Ginger, spring onion and seasonal greens', '/media/menu/pan-seared-sea-bass.webp'),
  dish('Vegetable Fried Rice', 13, 'Chinese', 'Wok-fried vegetables, egg and jasmine rice', '/media/menu/roasted-vegetable-bowl.webp'),
];
const menus = new Map([
  ['burgers and grill', [originals[0], dish('Grilled Chicken Burger', 13, 'Burgers', 'Grilled chicken, lettuce and house sauce')]],
  ['pizza and italian', [originals[1], dish('Penne Arrabbiata', 14, 'Pasta', 'Penne with tomato, garlic and chilli')]],
  ['chinese', chinese],
  ['indian', [dish('Chicken Tikka Curry', 16, 'Indian', 'Tandoori-spiced chicken and basmati rice', '/media/menu/thai-green-curry.webp'), dish('Vegetable Curry Bowl', 14, 'Indian', 'Seasonal vegetables in a warming curry', '/media/menu/roasted-vegetable-bowl.webp'), dish('Ginger Chicken Rice Bowl', 15, 'Indian', 'Spiced chicken with steamed rice and greens')]],
  ['japanese', [dish('Teriyaki Salmon Bowl', 18, 'Japanese', 'Glazed salmon, rice and crisp greens', '/media/menu/pan-seared-sea-bass.webp'), dish('Sesame Noodle Bowl', 14, 'Japanese', 'Sesame noodles with fresh vegetables'), dish('Ginger Chicken Rice Bowl', 15, 'Japanese', 'Ginger chicken with steamed rice and greens')]],
  ['korean', [dish('Korean Ginger Chicken Bowl', 16, 'Korean', 'Ginger chicken, rice and crunchy greens', '/media/menu/ginger-chicken-rice-bowl.webp'), dish('Sesame Noodle Bowl', 14, 'Korean', 'Sesame noodles with fresh vegetables'), dish('Roasted Vegetable Bowl', 13, 'Korean', 'Seasonal vegetables and grains')]],
  ['thai', thai],
  ['asian', [dish('Sesame Noodle Bowl', 14, 'Asian', 'Wheat noodles, sesame dressing and crisp vegetables'), dish('Ginger Chicken Rice Bowl', 15, 'Asian', 'Ginger chicken with steamed rice and greens')]],
  ['mexican', [dish('Chicken Burrito Bowl', 15, 'Mexican', 'Grilled chicken, rice, beans and fresh vegetables', '/media/menu/roasted-vegetable-bowl.webp'), dish('Grilled Chicken Tacos', 14, 'Mexican', 'Grilled chicken, crisp greens and house salsa', '/media/menu/ginger-chicken-rice-bowl.webp'), dish('Roasted Vegetable Bowl', 13, 'Mexican', 'Roasted vegetables, grains and lime dressing')]],
  ['middle eastern', [dish('Chicken Shawarma Plate', 15, 'Middle Eastern', 'Spiced chicken, warm flatbread and pickles'), dish('Falafel & Hummus', 12, 'Middle Eastern', 'Herb falafel, hummus and tahini')]],
  ['mediterranean', [dish('Chicken Shawarma Plate', 15, 'Mediterranean', 'Grilled chicken, warm flatbread and pickles'), dish('Falafel & Hummus', 12, 'Mediterranean', 'Herb falafel, hummus and tahini'), dish('Pan-Seared Sea Bass', 22, 'Mediterranean', 'Seasonal greens and lemon')]],
  ['seafood', [dish('Pan-Seared Sea Bass', 22, 'Seafood', 'Seasonal greens and lemon butter'), dish('Ginger Sea Bass Rice Bowl', 18, 'Seafood', 'Steamed rice, greens and fresh ginger', '/media/menu/pan-seared-sea-bass.webp')]],
  ['bbq', [dish('Grilled Chicken Burger', 13, 'BBQ', 'Chargrilled chicken and house barbecue sauce'), dish('Grilled Chicken Rice Bowl', 15, 'BBQ', 'Smoky chicken, rice and seasonal greens', '/media/menu/ginger-chicken-rice-bowl.webp')]],
  ['healthy and bowls', [originals[2], dish('Roasted Vegetable Bowl', 13, 'Bowls', 'Seasonal vegetables, grains and lemon dressing')]],
  ['fine dining', [dish('Pan-Seared Sea Bass', 25, 'Fine dining', 'Seasonal greens and lemon butter'), dish('Wild Mushroom Risotto', 20, 'Fine dining', 'Arborio rice, mushrooms and parmesan')]],
  ['desserts', [originals[3], dish('Vanilla Bean Panna Cotta', 8, 'Desserts', 'Vanilla cream with berry compote')]],
]);

const normalize = value => value.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const aliases = new Map([
  ['burger', 'burgers and grill'], ['burgers', 'burgers and grill'], ['grill', 'burgers and grill'],
  ['italian', 'pizza and italian'], ['pizza', 'pizza and italian'], ['chinese food', 'chinese'],
  ['bbq and grill', 'bbq'], ['barbecue', 'bbq'], ['healthy bowls', 'healthy and bowls'],
]);

function menuFor(value) {
  const key = normalize(value);
  const aliased = aliases.get(key) || key;
  const exact = menus.get(aliased);
  if (exact) return exact;
  for (const [cuisine, items] of menus) {
    if (aliased.includes(cuisine) || cuisine.includes(aliased)) return items;
  }
  return originals.slice(0, 3);
}

export function restaurantMenu(cfg) {
  if (cfg.i !== 'restaurant' || !cfg.detail?.length) return null;
  const items = cfg.detail.flatMap(menuFor);
  return [...new Map(items.map(item => [item.n.toLowerCase(), item])).values()];
}
