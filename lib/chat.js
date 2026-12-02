import { categories, colors, features, inferCategory, normalizeDraft } from './model.js';

export const intents = ['Improve my existing business', 'Explore an idea', 'Plan a launch'];
export const stages = ['industry', 'intent', 'name', 'action', 'features', 'items', 'branding'];
export function question(index, answers) {
  const { category } = answers[0]?.value || {};
  const name = answers[2]?.value || 'your business';
  const suggested = categories[category] || [];
  return [
    { text: 'What kind of business are you building for?' },
    { text: 'What would you like to accomplish with your app?', choices: intents },
    { text: 'What is your business called?' },
    { text: 'What should customers do first in ' + name + '?', choices: suggested },
    { text: 'Which features should your preview include?', choices: [...new Set([answers[3]?.value, ...suggested, ...Object.keys(features)].filter(Boolean))] },
    { text: category === 'Roofing' ? 'Which roofing services or projects should we show?' : 'Which products or services should we show?' },
    { text: 'Choose a brand color.', choices: colors },
  ][index];
}
const clean = (value, max) => typeof value === 'string' && value.trim().length <= max ? value.trim() : null;
export function validate(index, raw, answers) {
  const q = question(index, answers);
  switch (stages[index]) {
    case 'industry': {
      const idea = clean(raw?.idea ?? '', 300);
      const category = raw?.category || inferCategory(idea || '');
      return idea !== null && typeof category === 'string' && Object.hasOwn(categories, category) && (idea || category !== 'Other business') ? { category, idea } : null;
    }
    case 'intent': case 'action': case 'branding':
      return q.choices.includes(raw) ? raw : null;
    case 'name':
      return clean(raw, 80) || null;
    case 'features':
      return Array.isArray(raw) && raw.length && raw.length <= Object.keys(features).length && raw.every(key => q.choices.includes(key))
        ? q.choices.filter(key => raw.includes(key)) : null;
    case 'items':
      return clean(raw, 450);
    default:
      return null;
  }
}
export function configuration(answers) {
  if (answers.length !== stages.length) return null;
  const [business, intent, name, action, selected, items, branding] = answers.map(answer => answer.value);
  const primaryAction = selected.includes(action) ? action : selected[0];
  return { ...normalizeDraft({ ...business, intent, name, selected, items, color: branding }), primaryAction };
}
export function answerLabel(value) {
  if (Array.isArray(value)) return value.map(key => features[key]?.label || key).join(', ');
  if (value && typeof value === 'object') return value.idea || value.category;
  return features[value]?.label || value || 'Use sample content';
}
