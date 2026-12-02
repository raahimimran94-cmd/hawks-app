import test from 'node:test';
import assert from 'node:assert/strict';
import { configuration, intents, question, stages, validate } from '../lib/chat.js';

for (const [idea, category, action, selected] of [
  ['A coffee shop with pickup', 'Coffee shop', 'order', ['catalog','order']],
  ['A roofing company', 'Roofing', 'quote', ['services','projects','quote','leak']],
  ['A pottery studio', 'Other business', 'booking', ['services','booking','contact']],
]) {
  test(category + ' guided flow', () => {
    const answers = [];
    const data = [{ idea }, intents[0], 'Test business', action, selected, 'One, Two', '#214e43'];
    for (const [index, raw] of data.entries()) {
      const q = question(index, answers);
      assert.doesNotMatch(q.text, /otp|phone/i);
      const value = validate(index, raw, answers);
      assert.notEqual(value, null);
      answers.push({ id: stages[index], value, text: q.text });
      if (index < data.length - 1) assert.equal(configuration(answers), null);
    }
    const result = configuration(answers);
    assert.equal(result.category, category);
    assert.equal(result.primaryAction, action);
    assert.deepEqual(result.items,['One','Two']);
    assert.deepEqual(new Set(result.selected),new Set(selected));
  });
}
test('rejects invalid inputs and offers different industry actions', () => {
  assert.equal(validate(0,{category:'Other business'},[]),null);
  assert.equal(validate(0,{category:'__proto__'},[]),null);
  assert.equal(validate(4,['unknown'],[]),null);
  assert.equal(validate(6,'url(untrusted)',[]),null);
  assert.equal(validate(3,'leak',[{ value: { category:'Coffee shop' } }]),null);
  assert.equal(validate(3,'leak',[{ value: { category:'Roofing' } }]),'leak');
});
