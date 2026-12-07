import { bindCompletionSwipe } from './completion-swipe.js?v=02d1437dc5f1';
import { node } from '../../shared/dom.js?v=02d1437dc5f1';
import { timeLabel } from '../../shared/dates.js?v=02d1437dc5f1';
import { untimedLabel } from '../../shared/schedule.js?v=02d1437dc5f1';

export function dayOverview({
  notes,
  clock,
  isToday,
  minuteNow,
  open,
  add,
  move,
  setCompletion,
  reserveUntimed = false,
}) {
  const overview = node('div', 'day-overview');
  overview.setAttribute('aria-label', 'Whole day schedule');
  function choose(entries, minute) {
    if (entries.length === 1 && !move) return open(entries[0]);
    if (!entries.length) return add(minute);
    const dialog = node('dialog', 'day-hour-dialog');
    const heading = node('h2', '', minute === null ? 'Untimed plans' : timeLabel(minute, clock));
    const close = node('button', 'secondary', 'Close');
    close.type = 'button';
    close.onclick = () => dialog.close();
    dialog.append(heading, close);
    for (const entry of entries) {
      const button = node(
        'button',
        'secondary',
        `${entry.allDay ? untimedLabel(entry) : timeLabel(entry.minute, clock)} · ${entry.title || entry.text.split('\n')[0] || 'Untitled note'}`,
      );
      button.type = 'button';
      if (setCompletion)
        bindCompletionSwipe(
          button,
          () => {
            dialog.close();
            setCompletion(entry, true);
          },
          () => {
            dialog.close();
            setCompletion(entry, false);
          },
        );
      button.onclick = () => {
        dialog.close();
        open(entry);
      };
      const row = node('div', 'hour-note-actions');
      row.append(button);
      if (move) {
        const moveButton = node('button', 'secondary', 'Move');
        moveButton.type = 'button';
        moveButton.setAttribute('aria-label', 'Move ' + (entry.title || 'note'));
        moveButton.onclick = () => {
          dialog.close();
          move(entry);
        };
        row.append(moveButton);
      }
      dialog.append(row);
    }
    if (minute !== null || move) {
      const button = node('button', 'primary', 'Add note');
      button.type = 'button';
      button.onclick = () => {
        dialog.close();
        add(minute);
      };
      dialog.append(button);
    }
    dialog.addEventListener('close', () => dialog.remove(), { once: true });
    document.body.append(dialog);
    dialog.showModal();
  }
  const untimed = notes.filter((note) => note.allDay);
  if (untimed.length || reserveUntimed) {
    const button = node(
      'button',
      'day-overview-untimed',
      `Untimed · ${untimed.length} ${untimed.length === 1 ? 'plan' : 'plans'}`,
    );
    button.type = 'button';
    button.disabled = !untimed.length && !move;
    if (!untimed.length) button.textContent = '—';
    button.onclick = () => choose(untimed, null);
    overview.append(button);
  }
  const hours = node('div', 'day-overview-hours');
  for (let hour = 0; hour < 24; hour++) {
    const minute = hour * 60;
    const entries = notes.filter((note) => !note.allDay && Math.floor(note.minute / 60) === hour);
    const row = node('button', 'day-overview-hour');
    row.type = 'button';
    row.classList.toggle('has-plans', !!entries.length);
    row.classList.toggle('is-current', isToday && Math.floor(minuteNow / 60) === hour);
    const label = timeLabel(minute, clock);
    const titles = entries.map((note) => note.title || note.text.split('\n')[0] || 'Untitled note');
    row.setAttribute('aria-label', `${label} · ${titles.join(', ') || 'Add a note'}`);
    row.title = row.getAttribute('aria-label');
    row.append(
      node('span', 'day-overview-time', label),
      node('span', 'day-overview-title', titles.join(' · ')),
    );
    if (entries.length > 1) row.append(node('span', 'day-overview-count', String(entries.length)));
    row.onclick = () => choose(entries, minute);
    if (setCompletion && entries.length === 1) {
      row.classList.toggle('is-complete', !!entries[0].done);
      bindCompletionSwipe(
        row,
        () => setCompletion(entries[0], true),
        () => setCompletion(entries[0], false),
      );
    }
    hours.append(row);
  }
  overview.append(hours);
  return overview;
}
