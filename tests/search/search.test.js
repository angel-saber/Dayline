import test from 'node:test';
import assert from 'node:assert/strict';
import { searchNotes } from '../../dist/js/features/search/model.js';

test('search covers legacy tags, accent-insensitive terms, dates and closed notes without exposing internal records', () => {
  const note = {
    id: 'daily',
    title: 'Café research',
    text: 'Call director',
    minute: 600,
    done: false,
    noteType: 'project',
  };
  const days = {
    '2026-12-02': [
      note,
      { ...note, id: 'closed', done: true },
      { ...note, id: 'internal', yearly: { kind: 'commitments' } },
      { ...note, id: 'intention', yearly: { kind: 'intention', nextStep: 'Find a location' } },
    ],
    '2026-11-29': [{ ...note, id: 'weekly', weekly: true }],
  };
  assert.deepEqual(
    searchNotes(days, 'cafe project director', 'open').map(({ entry }) => entry.id),
    ['daily', 'intention', 'weekly'],
  );
  assert.deepEqual(
    searchNotes(days, '2026-12-02', 'done').map(({ entry }) => entry.id),
    ['closed'],
  );
  assert.equal(searchNotes(days, 'location')[0].entry.id, 'intention');
  assert.deepEqual(searchNotes(days, '  '), []);
});
