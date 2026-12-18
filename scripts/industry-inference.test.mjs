import test from 'node:test';
import assert from 'node:assert/strict';
import { inferIndustry } from '../lib/templates.js';

test('explicit gym signals beat generic boutique wording', () => {
  assert.equal(inferIndustry('Boutique Gym'), 'gym');
  assert.equal(inferIndustry('Boutique fitness studio'), 'gym');
});

test('fashion boutiques still require a clear fashion signal', () => {
  assert.equal(inferIndustry('Clothing boutique'), 'fashion');
  assert.equal(inferIndustry('Boutique'), 'other');
});

test('explicit gym signals beat generic retail wording', () => {
  assert.equal(inferIndustry('Gym shop'), 'gym');
});
