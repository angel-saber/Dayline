import test from 'node:test';
import assert from 'node:assert/strict';
import { restoreCycle, startCycle, advanceCycle, togglePause, remaining, productiveTime, startBreak, endRound } from '../../dist/js/features/focus/interval-engine.js';
const m = 60000;
const timing = { prepMinutes: 2, workMinutes: 25, breakMinutes: 5, longBreakMinutes: 30, longEvery: 4, rounds: 4 };
test('four work rounds, short breaks, check-in and long break', () => {
  let c = startCycle(timing, 0);
  assert.equal(c.deadline, 2*m);
  c = advanceCycle(c, timing, c.deadline);
  for (let round = 1; round <= 4; round++) {
    assert.equal(c.round, round);
    assert.equal(c.stage, 'work');
    c = advanceCycle(c, timing, c.deadline);
    assert.equal(c.workMs, round*25*m);
    if (round < 4) {
      assert.equal(c.stage, 'break');
      c = advanceCycle(c, timing, c.deadline);
    }
  }
  assert.equal(c.stage, 'checkin');
  const now = c.deadline;
  c = startBreak(c, timing, now);
  assert.equal(c.deadline - now, 30*m);
  assert.equal(advanceCycle(c, timing, c.deadline).round, 5);
});
test('pause survives serialization and excludes paused time', () => {
  let c = advanceCycle(startCycle(timing, 0), timing, 2*m);
  c = togglePause(c, 7*m);
  c = JSON.parse(JSON.stringify(c));
  assert.equal(remaining(c, 60*m), 20*m);
  assert.equal(advanceCycle(c, timing, 60*m), c);
  c = togglePause(c, 60*m);
  assert.equal(productiveTime(c, 65*m), 10*m);
  assert.equal(endRound(c, timing, 65*m).workMs, 10*m);
});
test('late wake caps productive time and starts a fresh break', () => {
  const c = advanceCycle(startCycle(timing, 0), timing, 2*m);
  const next = advanceCycle(c, timing, 100*m);
  assert.equal(next.workMs, 25*m);
  assert.equal(next.deadline, 105*m);
});

test('restore older work drafts without resetting deadline', () => {
  const prefs = { ...timing, mode: 'interval' };
  const c = restoreCycle({ round: 2, stage: 'work', deadline: 40*m }, prefs, 'active', 2*m);
  assert.equal(c.workStarted, 15*m);
  assert.equal(c.deadline, 40*m);
  assert.equal(c.workMs, 0);
});
test('restore paused break and reject invalid cycle state', () => {
  const prefs = { ...timing, mode: 'interval' };
  const c = restoreCycle({ round: 1, stage: 'break', deadline: 32*m, pausedAt: 29*m, workMs: 25*m }, prefs, 'active', 2*m);
  assert.equal(remaining(c, 90*m), 3*m);
  assert.equal(advanceCycle(c, prefs, 90*m), c);
  assert.throws(() => restoreCycle({ ...c, round: 0 }, prefs, 'active', 2*m));
  assert.throws(() => restoreCycle({ ...c, workMs: -1 }, prefs, 'active', 2*m));
});

test('skip paused work preserves productive duration and starts fresh break', () => {
  let c = advanceCycle(startCycle(timing, 0), timing, 2*m);
  c = togglePause(c, 12*m);
  c = endRound(c, timing, 80*m);
  assert.equal(c.workMs, 10*m);
  assert.equal(c.stage, 'break');
  assert.equal(c.deadline, 85*m);
  assert.equal(c.pausedAt, undefined);
});
test('pause at or after deadline remains restorable', () => {
  const prefs = { ...timing, mode: 'interval' };
  let c = advanceCycle(startCycle(prefs, 0), prefs, 2*m);
  c = togglePause(c, 28*m);
  assert.equal(c.pausedAt, 27*m);
  assert.equal(remaining(restoreCycle(c, prefs, 'active', 2*m), 90*m), 0);
});
test('custom round goals and long break cadence remain independent', () => {
  const prefs = { ...timing, workMinutes: 3, breakMinutes: 1, longBreakMinutes: 7, longEvery: 2, rounds: 3 };
  let c = advanceCycle(startCycle(prefs, 0), prefs, 2*m);
  c = advanceCycle(c, prefs, c.deadline);
  assert.equal(c.deadline, 6*m);
  c = advanceCycle(c, prefs, c.deadline);
  c = advanceCycle(c, prefs, c.deadline);
  assert.equal(c.deadline, 16*m);
  c = advanceCycle(c, prefs, c.deadline);
  c = advanceCycle(c, prefs, c.deadline);
  assert.equal(c.stage, 'checkin');
  assert.equal(c.workMs, 9*m);
  assert.equal(advanceCycle(c, prefs, 100*m), c);
});
