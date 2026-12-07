import test from 'node:test';
import assert from 'node:assert/strict';
import { fitDailyCards } from '../../dist/js/features/daily/card-fit.js';

test('card fitting keeps every row inside the available height as counts and widths change', () => {
  for (const count of [1, 7, 16, 30]) {
    for (const [width, height] of [
      [220, 400],
      [340, 250],
      [160, 180],
    ]) {
      const grid = { children: Array(count), style: {} };
      fitDailyCards(grid, width, height);
      const columns = Number(grid.style.gridTemplateColumns.match(/repeat\((\d+)/)[1]);
      const rowHeight = parseFloat(grid.style.gridAutoRows);
      const rows = Math.ceil(count / columns);
      assert.ok(rows * rowHeight + (rows - 1) * 4 <= height + 0.001);
      assert.ok(rowHeight <= 36);
      assert.ok(columns >= 1);
    }
  }
});

test('commitment cards retain enough height for two title lines and a complete check control', () => {
  const grid = {
    children: Array(8),
    classList: { contains: (name) => name === 'commitments-list' },
    style: {},
  };
  fitDailyCards(grid, 360, 200);
  assert.ok(parseFloat(grid.style.gridAutoRows) >= 44);
  assert.match(grid.style.gridTemplateColumns, /repeat\(2,/);
  fitDailyCards(grid, 160, 100);
  assert.ok(parseFloat(grid.style.gridAutoRows) >= 44);
});
