import test from 'node:test';
import assert from 'node:assert/strict';
import { meetingDateWindow } from '../lib/meeting-time.js';

test('meeting dates include today through the seventh calendar day', () => {
  assert.deepEqual(meetingDateWindow('UTC', new Date('2026-12-01T12:00:00Z')), {
    min: '2026-12-01',
    max: '2026-12-07',
  });
});

test('meeting date window follows the selected time zone day', () => {
  assert.deepEqual(meetingDateWindow('America/Los_Angeles', new Date('2026-12-01T07:30:00Z')), {
    min: '2026-11-30',
    max: '2026-12-06',
  });
});
