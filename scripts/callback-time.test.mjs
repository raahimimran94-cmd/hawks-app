import test from 'node:test';
import assert from 'node:assert/strict';
import { callbackClock, callbackSlots } from '../lib/callback-time.js';

test('same-day slots leave thirty minutes and omit past times', () => {
 const now=new Date('2026-12-31T23:10:00Z');
 assert.deepEqual(callbackClock('America/Los_Angeles',now),{date:'2026-12-31',time:'15:10'});
 assert.deepEqual(callbackSlots('2026-12-31','America/Los_Angeles',now),['16:00','16:30','17:00']);
});
test('late visits can request a future day through the seventh calendar day', () => {
 const now=new Date('2027-01-01T02:00:00Z');
 assert.deepEqual(callbackSlots('2026-12-31','America/Los_Angeles',now),[]);
 const tomorrow=callbackSlots('2027-01-01','America/Los_Angeles',now);
 assert.equal(tomorrow.length,17);assert.equal(tomorrow[0],'09:00');assert.equal(tomorrow.at(-1),'17:00');
 assert.equal(callbackSlots('2027-01-06','America/Los_Angeles',now).length,17);
 assert.deepEqual(callbackSlots('2027-01-07','America/Los_Angeles',now),[]);
 assert.deepEqual(callbackSlots('2026-12-30','America/Los_Angeles',now),[]);
});
test('local clock follows daylight saving and offsets outside whole hours', () => {
 assert.deepEqual(callbackClock('America/Los_Angeles',new Date('2027-03-14T10:00:00Z')),{date:'2027-03-14',time:'03:00'});
 assert.deepEqual(callbackClock('Asia/Kolkata',new Date('2026-12-31T20:00:00Z')),{date:'2027-01-01',time:'01:30'});
 assert.throws(()=>callbackClock('invalid'));
});
