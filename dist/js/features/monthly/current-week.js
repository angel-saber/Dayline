import { bindCompletionSwipe } from '../daily/completion-swipe.js?v=abd8c6e611a3';
import { dayOverview } from '../daily/overview.js?v=abd8c6e611a3';
import { node } from '../../shared/dom.js?v=abd8c6e611a3';
import { dayKey, parseDay, timeLabel } from '../../shared/dates.js?v=abd8c6e611a3';
import { untimedLabel } from '../../shared/schedule.js?v=abd8c6e611a3';
import { noteTasks } from '../notes/formatting/tasks.js?v=abd8c6e611a3';
import { renderNoteLines } from '../notes/render.js?v=abd8c6e611a3';
import { noteTitle } from './model.js?v=abd8c6e611a3';

export const WEEK_MODES = [
  ['schedule', 'Schedule'],
  ['tasks', 'To Do'],
  ['free', 'Journal'],
];

export function weekEntries(notes, mode) {
  return notes
    .filter((entry) => !entry.weekly && !entry.yearly && !!entry.dailyFree === (mode === 'free'))
    .sort(
      (a, b) =>
        (mode === 'schedule'
          ? Number(!!a.allDay) - Number(!!b.allDay)
          : Number(!!a.done) - Number(!!b.done)) ||
        (mode === 'schedule'
          ? a.minute - b.minute
          : (a.dayPlanOrder ?? Infinity) - (b.dayPlanOrder ?? Infinity)),
    );
}

export function currentWeek({ week, mode, onMode, getState, actions, matches }) {
  const section = node('section', 'month-current-week');
  section.setAttribute('aria-labelledby', 'current-week-heading');
  const heading = node('h2', '', 'This week');
  heading.id = 'current-week-heading';
  const controls = node('div', 'current-week-modes');
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', 'Current week view');
  const button = (text, action, label = text) => {
    const el = node('button', 'secondary', text);
    el.type = 'button';
    el.setAttribute('aria-label', label);
    el.onclick = action;
    return el;
  };
  for (const [value, label] of WEEK_MODES) {
    const choice = button(label, () => onMode(value));
    choice.dataset.weekMode = value;
    choice.setAttribute('aria-pressed', String(mode === value));
    controls.append(choice);
  }
  const range = [week[0], week[6]]
    .map((date) => parseDay(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }))
    .join(' – ');
  const grid = node('div', 'current-week-grid');
  grid.setAttribute('aria-label', range);
  section.append(heading, node('p', 'field-hint', range), controls);
  if (mode === 'schedule')
    section.append(
      node(
        'p',
        'field-hint week-edit-hint',
        'Select an hour to add, edit, or move a note. Use + to add at a specific time.',
      ),
    );
  section.append(grid);
  const state = getState();
  if (mode === 'schedule') {
    section.classList.add('week-hour-schedule');
    const axis = node('div', 'week-hour-axis');
    axis.setAttribute('aria-hidden', 'true');
    axis.append(
      node('div', 'week-axis-heading', 'Time'),
      node('div', 'week-axis-untimed', 'Anytime'),
    );
    const hours = node('div', 'week-axis-hours');
    for (let hour = 0; hour < 24; hour++)
      hours.append(node('span', '', timeLabel(hour * 60, state.settings.clock)));
    axis.append(hours);
    grid.append(axis);
  }
  for (const date of week) {
    const day = node('section', 'current-week-day');
    day.classList.toggle('is-today', date === dayKey());
    day.dataset.weekDate = date;
    const label = parseDay(date).toLocaleDateString(undefined, {
      weekday: 'short',
      day: 'numeric',
    });
    const header = node('div', 'current-week-day-header');
    const startTime = node('input');
    startTime.type = 'time';
    startTime.value = '09:00';
    startTime.setAttribute('aria-label', `New appointment time for ${label}`);
    header.append(
      node('h3', '', label),
      button(
        '+',
        () => {
          if (mode === 'schedule' && !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(startTime.value)) {
            startTime.focus();
            return;
          }
          actions.edit(
            {
              date,
              entry: {
                id: crypto.randomUUID(),
                title: '',
                text: '',
                minute:
                  mode === 'schedule'
                    ? startTime.value
                        .split(':')
                        .reduce((hours, minutes) => Number(hours) * 60 + Number(minutes))
                    : 0,
                allDay: mode !== 'schedule',
                done: false,
                task: false,
                ...(mode === 'free' ? { dailyFree: true } : {}),
              },
            },
            null,
            true,
          );
        },
        `Add ${mode === 'free' ? 'journal entry' : 'note'} for ${label}`,
      ),
    );
    const content = node('div', 'current-week-day-content');
    if (mode === 'tasks') content.classList.add('week-task-deck');
    if (mode === 'schedule') {
      const timeControl = node('label', 'week-add-time', 'Add at');
      timeControl.append(startTime);
      day.append(header, timeControl);
    } else day.append(header);
    content.tabIndex = 0;
    content.setAttribute('role', 'region');
    content.setAttribute(
      'aria-label',
      `${label} · ${WEEK_MODES.find(([value]) => value === mode)[1]}`,
    );
    const notes = weekEntries(state.days[date] || [], mode).filter(matches);
    if (mode === 'schedule') {
      content.classList.add('week-hour-content');
      const now = new Date();
      content.append(
        dayOverview({
          notes,
          date,
          onDrop: (entry, target, minute) => actions.dropSchedule?.(date, entry, target, minute),
          clock: state.settings.clock,
          isToday: date === dayKey(),
          minuteNow: now.getHours() * 60 + now.getMinutes(),
          reserveUntimed: true,
          setCompletion: (entry, desired) => { if (!!entry.done !== desired) actions.complete({ date, entry }); },
          remove: (entry) => actions.remove({ date, entry }),
          open: (entry) => actions.edit({ date, entry }),
          move: (entry) => actions.reschedule({ date, entry }),
          add: (minute) =>
            actions.edit(
              {
                date,
                entry: {
                  id: crypto.randomUUID(),
                  title: '',
                  text: '',
                  minute: minute ?? 0,
                  allDay: minute === null,
                  done: false,
                  task: false,
                },
              },
              null,
              true,
            ),
        }),
      );
    }
    for (const entry of mode === 'schedule' ? [] : notes) {
      const item = { date, entry };
      const card = node('article', 'current-week-note');
      card.classList.toggle('done', !!entry.done);
      if (mode === 'schedule') {
        card.classList.add('week-schedule-card');
        card.append(
          node(
            'span',
            'week-time',
            entry.allDay
              ? untimedLabel(entry) + ' · Anytime'
              : timeLabel(entry.minute, state.settings.clock),
          ),
        );
      }
      const title = button(noteTitle(entry), () => actions.edit(item));
      title.classList.add('week-card-title');
      card.append(title);
      card.style.touchAction = 'pan-y';
      bindCompletionSwipe(card, () => { if (!entry.done) actions.complete(item); }, () => entry.done ? actions.complete(item) : actions.remove(item));
      if (mode !== 'schedule') {
        const body = node('div', 'current-week-note-body');
        renderNoteLines(
          body,
          entry.text,
          entry.format,
          noteTasks(entry),
          (start) => actions.checkTask(item, start),
          () => actions.edit(item),
          entry.bullets,
          entry.indents,
        );
        card.append(body);
      }
      const tools = node('div', 'current-week-note-tools');
      const done = button(
        entry.done ? 'Reopen' : 'Done',
        () => actions.complete(item),
        `${entry.done ? 'Reopen' : 'Complete'} ${noteTitle(entry)}`,
      );
      done.classList.add('week-done');
      const menu = node('details', 'week-card-menu');
      const summary = node('summary', '', '⋯');
      summary.setAttribute('aria-label', `Actions for ${noteTitle(entry)}`);
      menu.append(
        summary,
        button('Edit', () => actions.edit(item)),
        button('Move / time', () => actions.reschedule(item)),
        button('Delete', () => actions.remove(item)),
      );
      tools.append(
        done,
        button('Move', () => actions.reschedule(item), 'Move ' + noteTitle(entry)),
        menu,
      );
      card.append(tools);
      content.append(card);
    }
    if (!notes.length && mode !== 'schedule')
      content.append(
        node(
          'p',
          'field-hint',
          mode === 'free'
            ? 'Room for ideas.'
            : mode === 'tasks'
              ? 'No to-dos yet.'
              : 'Nothing planned.',
        ),
      );
    day.append(content);
    if (mode === 'tasks' && notes.length) {
      const navigation = node('div', 'week-deck-nav');
      const count = node('span', 'field-hint');
      count.setAttribute('aria-live', 'polite');
      let index = 0;
      function sync() {
        count.textContent = `${index + 1} / ${notes.length}`;
        previous.disabled = index === 0;
        next.disabled = index === notes.length - 1;
      }
      function move(delta) {
        index = Math.max(0, Math.min(notes.length - 1, index + delta));
        const card = content.children[index];
        if (card.scrollIntoView)
          card.scrollIntoView({
            behavior: globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
              ? 'instant'
              : 'smooth',
            block: 'nearest',
            inline: 'start',
          });
        sync();
      }
      const previous = button('‹', () => move(-1), `Previous card for ${label}`);
      const next = button('›', () => move(1), `Next card for ${label}`);
      navigation.append(previous, count, next);
      content.addEventListener('scroll', () => {
        if (!content.clientWidth) return;
        index = Math.max(
          0,
          Math.min(notes.length - 1, Math.round(content.scrollLeft / content.clientWidth)),
        );
        sync();
      });
      content.addEventListener('keydown', (event) => {
        if (event.target !== content || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
        event.preventDefault();
        move(event.key === 'ArrowLeft' ? -1 : 1);
      });
      sync();
      day.append(navigation);
    }
    grid.append(day);
  }
  return section;
}
