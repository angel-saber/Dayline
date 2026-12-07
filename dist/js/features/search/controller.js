import { node } from '../../shared/dom.js?v=90325c3d6671';
import { parseDay, timeLabel } from '../../shared/dates.js?v=90325c3d6671';
import { untimedLabel } from '../../shared/schedule.js?v=90325c3d6671';
import { searchNotes, searchExcerpt } from './model.js?v=90325c3d6671';

export function setupNoteSearch({ root, getDays, prepare, openNote }) {
  const form = node('form', 'note-search-bar');
  form.setAttribute('role', 'search');
  const input = node('input');
  input.type = 'search';
  input.placeholder = 'Search notes, to-dos, tags…';
  input.setAttribute('aria-label', 'Search all Daydreamer notes');
  const submit = node('button', 'secondary', 'Search');
  submit.type = 'submit';
  form.append(input, submit);
  root.append(form);
  const dialog = node('dialog', 'note-search-dialog');
  dialog.setAttribute('aria-labelledby', 'note-search-heading');
  document.body.append(dialog);
  const heading = node('h2', '', 'Search notes');
  heading.id = 'note-search-heading';
  const search = node('input');
  search.type = 'search';
  search.setAttribute('aria-label', 'Search query');
  const filter = node('select');
  filter.setAttribute('aria-label', 'Search by completion');
  for (const [value, label] of [
    ['all', 'All notes'],
    ['open', 'Open notes'],
    ['done', 'Completed notes'],
  ]) {
    const option = node('option', '', label);
    option.value = value;
    filter.append(option);
  }
  const close = node('button', 'secondary', 'Close');
  close.type = 'button';
  close.onclick = () => dialog.close();
  const controls = node('div', 'note-search-controls');
  controls.append(search, filter, close);
  const status = node('p', 'field-hint');
  status.setAttribute('role', 'status');
  const results = node('div', 'note-search-results');
  dialog.append(heading, controls, status, results);
  let limit = 50;
  function render() {
    const query = search.value;
    const found = searchNotes(getDays(), query, filter.value || 'all');
    results.replaceChildren();
    status.textContent = !query.trim()
      ? 'Search across all dates.'
      : found.length
        ? `${found.length} matching ${found.length === 1 ? 'note' : 'notes'}`
        : 'No matching notes.';
    for (const { date, entry } of found.slice(0, limit)) {
      const result = node('button', 'note-search-result');
      result.type = 'button';
      const label = entry.yearly
        ? `${entry.yearly.year} · Q${entry.yearly.quarter} intention`
        : `${entry.weekly ? 'Week of ' : ''}${parseDay(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}${entry.weekly ? '' : ' · ' + (entry.allDay ? untimedLabel(entry) : timeLabel(entry.minute))}`;
      result.append(
        node(
          'strong',
          '',
          entry.title || entry.text.split('\n')[0]?.slice(0, 100) || 'Untitled note',
        ),
        node('span', 'field-hint', label + (entry.done ? ' · Completed' : '')),
        node('span', '', searchExcerpt(entry, query)),
      );
      result.onclick = () => {
        // Re-read the note because sync or another tab may have changed it.
        const current = getDays()[date]?.find((note) => note.id === entry.id);
        if (!current) {
          render();
          return;
        }
        dialog.close();
        openNote(date, current);
      };
      results.append(result);
    }
    if (found.length > limit) {
      const more = node('button', 'secondary', 'Show more');
      more.type = 'button';
      more.onclick = () => {
        limit += 50;
        render();
        results.querySelectorAll('.note-search-result')[limit - 50]?.focus();
      };
      results.append(more);
    }
  }
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    prepare();
    search.value = input.value;
    limit = 50;
    render();
    dialog.showModal();
    search.focus();
  });
  search.addEventListener('input', () => {
    input.value = search.value;
    limit = 50;
    render();
  });
  filter.addEventListener('change', () => {
    limit = 50;
    render();
  });
  window.addEventListener('dayline:notes-changed', () => {
    if (dialog.open) render();
  });
  window.addEventListener('dayline:account', () => {
    dialog.close();
    input.value = '';
    search.value = '';
    results.replaceChildren();
    status.textContent = '';
  });
}
