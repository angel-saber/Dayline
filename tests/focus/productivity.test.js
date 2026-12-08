import test from 'node:test';
import assert from 'node:assert/strict';
import { focusTimeSummary } from '../../dist/js/features/focus/model.js';
const m = 60000;
test('live paused work excludes breaks and paused time', () => {
  const session = { phase: 'active', startedAt: 2*m, cycle: { stage: 'work', workMs: 25*m, workStarted: 32*m, deadline: 57*m, pausedAt: 42*m } };
  assert.deepEqual(focusTimeSummary(session, 52*m), { elapsedMs: 50*m, workMs: 35*m, nonWorkMs: 15*m });
});
test('reflection uses finalized work total exactly once', () => {
  const session = { phase: 'reflect', startedAt: 2*m, endedAt: 52*m, cycle: { stage: 'work', workMs: 35*m, workStarted: 32*m, deadline: 57*m } };
  assert.deepEqual(focusTimeSummary(session, 100*m), { elapsedMs: 50*m, workMs: 35*m, nonWorkMs: 15*m });
});
test('legacy noninterval sessions retain elapsed duration', () => {
  assert.deepEqual(focusTimeSummary({ startedAt: 2*m, endedAt: 27*m }, 100*m), { elapsedMs: 25*m, workMs: 25*m, nonWorkMs: 0 });
});
