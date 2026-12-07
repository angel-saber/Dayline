import { categoryLabel, noteTags } from '../notes/note-types.js?v=61ebd849ebbe';

const normalize = (text) =>
  String(text || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase();

export function searchNotes(days, query, status = 'all') {
  const terms = normalize(query).trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const results = [];
  for (const [date, notes] of Object.entries(days))
    for (const entry of notes) {
      if (entry.yearly && entry.yearly.kind !== 'intention') continue;
      if (status !== 'all' && (status === 'done') !== !!entry.done) continue;
      const tags = noteTags(entry).map(categoryLabel).join(' ');
      const title = normalize(entry.title);
      const text = normalize(
        [
          entry.title,
          entry.text,
          tags,
          date,
          entry.yearly?.nextStep,
          entry.yearly?.reflection,
        ].join(' '),
      );
      if (!terms.every((term) => text.includes(term))) continue;
      const score = terms.reduce((sum, term) => sum + (title.includes(term) ? 1 : 0), 0);
      results.push({ date, entry, score });
    }
  return results.sort(
    (a, b) =>
      b.score - a.score ||
      b.date.localeCompare(a.date) ||
      a.entry.minute - b.entry.minute ||
      a.entry.id.localeCompare(b.entry.id),
  );
}

export function searchExcerpt(entry, query) {
  const text = entry.text || entry.yearly?.nextStep || '';
  const term = normalize(query)
    .trim()
    .split(/\s+/)
    .find((word) => normalize(text).includes(word));
  const position = term ? normalize(text).indexOf(term) : 0;
  const start = Math.max(0, position - 45);
  return (
    (start ? '…' : '') + text.slice(start, start + 180) + (text.length > start + 180 ? '…' : '')
  );
}
