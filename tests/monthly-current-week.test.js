import test from 'node:test';
import assert from 'node:assert/strict';
import { parseHTML } from 'linkedom';
import { currentWeek } from '../dist/js/features/monthly/current-week.js';

test('week Schedule exposes appointment times and To Do cards can be browsed and completed', () => {
  const { document } = parseHTML('<html><body></body></html>');
  const previous = globalThis.document;
  globalThis.document = document;
  const entries = [
    { id: 'a', title: 'Call', text: '', minute: 885, done: false, task: false },
    { id: 'b', title: 'Draft', text: '', minute: 930, done: false, task: false },
  ];
  const edits = [];
  const completed = [];
  const options = {
    week: [
      '2026-12-06',
      '2026-12-07',
      '2026-12-08',
      '2026-12-09',
      '2026-12-10',
      '2026-12-11',
      '2026-12-12',
    ],
    mode: 'schedule',
    onMode() {},
    getState: () => ({ days: { '2026-12-06': entries }, settings: { clock: '24' } }),
    matches: () => true,
    actions: {
      edit: (...args) => edits.push(args),
      complete: (item) => completed.push(item.entry.id),
    },
  };
  try {
    const schedule = currentWeek(options);
    assert.equal(schedule.querySelectorAll('.day-overview-hour').length, 24 * 7);
    assert.match(
      schedule.querySelectorAll('.day-overview-hour')[14].getAttribute('aria-label'),
      /14:00.*Call/,
    );
    schedule.querySelector('input[type="time"]').value = '16:30';
    schedule.querySelector('.current-week-day-header button').click();
    assert.equal(edits[0][0].entry.minute, 990);
    assert.equal(edits[0][0].entry.allDay, false);
    assert.equal(edits[0][2], true);

    const tasks = currentWeek({ ...options, mode: 'tasks' });
    const nav = tasks.querySelector('.week-deck-nav');
    assert.equal(nav.querySelector('span').textContent, '1 / 2');
    nav.querySelectorAll('button')[1].click();
    assert.equal(nav.querySelector('span').textContent, '2 / 2');
    assert.equal(nav.querySelectorAll('button')[1].disabled, true);
    tasks.querySelectorAll('.week-done')[1].click();
    assert.deepEqual(completed, ['b']);
  } finally {
    globalThis.document = previous;
  }
});
