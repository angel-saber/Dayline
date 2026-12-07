import test from 'node:test';
import assert from 'node:assert/strict';
import { parseHTML } from 'linkedom';
import { dayOverview } from '../../dist/js/features/daily/overview.js';

test('day overview includes all 24 hours and opens crowded hours without dropping any plans', () => {
  const { window, document } = parseHTML('<html><body></body></html>');
  const previous = globalThis.document;
  globalThis.document = document;
  window.HTMLElement.prototype.showModal = function () {
    this.open = true;
  };
  window.HTMLElement.prototype.close = function () {
    this.open = false;
    this.dispatchEvent(new window.Event('close'));
  };
  const opened = [];
  const added = [];
  const notes = [
    { id: 'a', title: 'First', text: '', minute: 540 },
    { id: 'b', title: 'Second', text: '', minute: 565 },
  ];
  try {
    const overview = dayOverview({
      notes,
      clock: '24',
      isToday: true,
      minuteNow: 555,
      open: (note) => opened.push(note.id),
      add: (minute) => added.push(minute),
    });
    document.body.append(overview);
    const hours = overview.querySelectorAll('.day-overview-hour');
    assert.equal(hours.length, 24);
    assert.ok(hours[9].classList.contains('is-current'));
    hours[9].click();
    const dialog = document.querySelector('.day-hour-dialog');
    const second = [...dialog.querySelectorAll('button')].find((button) =>
      button.textContent.includes('Second'),
    );
    second.click();
    assert.deepEqual(opened, ['b']);
    assert.equal(document.querySelector('.day-hour-dialog'), null);
    hours[23].click();
    assert.deepEqual(added, [1380]);
  } finally {
    globalThis.document = previous;
  }
});
