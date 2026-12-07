import test from 'node:test';
import assert from 'node:assert/strict';
import { parseHTML } from 'linkedom';
import { bindCompletionSwipe } from '../../dist/js/features/daily/completion-swipe.js';

test('right completes, left reopens, and vertical or canceled gestures do neither', () => {
  const { window, document } = parseHTML('<button>Plan</button>');
  const row = document.querySelector('button');
  const actions = [];
  bindCompletionSwipe(
    row,
    () => actions.push('done'),
    () => actions.push('open'),
  );
  const send = (type, x, y = 100) => {
    const event = new window.Event(type, { bubbles: true, cancelable: true });
    Object.assign(event, { pointerId: 1, button: 0, clientX: x, clientY: y });
    row.dispatchEvent(event);
  };
  send('pointerdown', 100);
  send('pointermove', 180);
  assert.equal(row.style.getPropertyValue('--swipe'), '80px');
  send('pointerup', 180);
  send('pointerdown', 100);
  send('pointerup', 20);
  send('pointerdown', 100);
  send('pointerup', 110, 230);
  send('pointerdown', 100);
  send('pointermove', 180);
  send('pointercancel', 180);
  send('pointerup', 180);
  assert.deepEqual(actions, ['done', 'open']);
  assert.equal(row.style.getPropertyValue('--swipe'), '');
});
