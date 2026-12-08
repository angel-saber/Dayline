import test from 'node:test';
import assert from 'node:assert/strict';
import { startCycle, advanceCycle, togglePause, remaining, productiveTime, startBreak, endRound } from '../../dist/js/features/focus/interval-engine.js';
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
