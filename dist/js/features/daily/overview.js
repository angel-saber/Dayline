import { bindCompletionSwipe } from './completion-swipe.js?v=abd8c6e611a3';
import { node } from '../../shared/dom.js?v=abd8c6e611a3';
import { timeLabel } from '../../shared/dates.js?v=abd8c6e611a3';
import { untimedLabel } from '../../shared/schedule.js?v=abd8c6e611a3';

export function dayOverview({
  notes,
  clock,
  isToday,
  minuteNow,
  open,
  add,
  move,
  setCompletion,
  remove,
  reserveUntimed = false,
  date,
  onDrop,
}) {
  const overview = node('div', 'day-overview');
  overview.setAttribute('aria-label', 'Whole day schedule');
  function dropTarget(row, minute, entries) {
    if (!onDrop || !date) return;
    row.dataset.scheduleDate = date;
    row.dataset.scheduleMinute = String(minute ?? -1);
    for (const entry of entries) {
    const handle = node('span', 'overview-drag-handle', '⠿');
    handle.title = 'Drag ' + (entry.title || entry.text?.split('\n')[0] || 'note') + ' to reschedule';
    handle.setAttribute('aria-label', handle.title);
    handle.style.touchAction = 'none';
    handle.style.cursor = 'grab';
    handle.style.padding = '0 6px';
    if (entries.length > 1) handle.textContent = '⠿ ' + (entry.title || entry.text?.split('\n')[0] || 'Note');
    row.append(handle);
    handle.addEventListener('click', (event) => event.stopPropagation());
    handle.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;
      event.stopPropagation();
      event.preventDefault();
      handle.setPointerCapture(event.pointerId);
      const startX = event.clientX, startY = event.clientY;
      let target = null;
      let frame;
      let x = startX, y = startY;
      function scroll() {
        const hit = document.elementFromPoint(x, y);
        let parent = hit;
        while (parent && parent !== document.body) {
          if (parent.scrollHeight > parent.clientHeight && /auto|scroll/.test(getComputedStyle(parent).overflowY)) {
            const rect = parent.getBoundingClientRect();
            if (y < rect.top + 30) parent.scrollTop -= 8;
            else if (y > rect.bottom - 30) parent.scrollTop += 8;
            break;
          }
          parent = parent.parentElement;
        }
        if (y < 45) window.scrollBy(0, -8);
        else if (y > innerHeight - 45) window.scrollBy(0, 8);
        frame = requestAnimationFrame(scroll);
      }
      frame = requestAnimationFrame(scroll);
      function clear() {
        cancelAnimationFrame(frame);
        if (target) target.style.removeProperty('outline');
        target = null;
        handle.removeEventListener('pointermove', inspect);
        handle.removeEventListener('pointerup', finish);
        handle.removeEventListener('pointercancel', clear);
      }
      function inspect(e) {
        x = e.clientX;
        y = e.clientY;
        if (target) target.style.removeProperty('outline');
        target = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-schedule-date]');
        if (target) target.style.outline = '2px solid var(--ink)';
      }
      function finish(e) {
        inspect(e);
        const destination = target;
        clear();
        if (destination && Math.hypot(e.clientX - startX, e.clientY - startY) > 8)
          onDrop(entry, destination.dataset.scheduleDate, Number(destination.dataset.scheduleMinute));
      }
      handle.addEventListener('pointermove', inspect);
      handle.addEventListener('pointerup', finish);
      handle.addEventListener('pointercancel', clear);
    });
    }
  }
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
            if (entry.done || !remove) setCompletion(entry, false);
            else remove(entry);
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
    button.disabled = !untimed.length && !move && !onDrop;
    if (!untimed.length) button.textContent = '—';
    button.onclick = () => choose(untimed, null);
    dropTarget(button, null, untimed);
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
        () => entries[0].done || !remove ? setCompletion(entries[0], false) : remove(entries[0]),
      );
    }
    dropTarget(row, minute, entries);
    hours.append(row);
  }
  overview.append(hours);
  return overview;
}
