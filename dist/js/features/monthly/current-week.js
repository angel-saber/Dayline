import { node } from '../../shared/dom.js?v=90325c3d6671';
import { dayKey, parseDay, timeLabel } from '../../shared/dates.js?v=90325c3d6671';
import { untimedLabel } from '../../shared/schedule.js?v=90325c3d6671';
import { noteTasks } from '../notes/formatting/tasks.js?v=90325c3d6671';
import { renderNoteLines } from '../notes/render.js?v=90325c3d6671';
import { noteTitle } from './model.js?v=90325c3d6671';

export const WEEK_MODES = [
  ['schedule', 'Schedule'],
  ['tasks', 'To-do lists'],
  ['free', 'Free notes'],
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
  section.append(heading, node('p', 'field-hint', range), controls, grid);
  const state = getState();
  for (const date of week) {
    const day = node('section', 'current-week-day');
    day.classList.toggle('is-today', date === dayKey());
    day.dataset.weekDate = date;
    const label = parseDay(date).toLocaleDateString(undefined, {
      weekday: 'short',
      day: 'numeric',
    });
    const header = node('div', 'current-week-day-header');
    header.append(
      node('h3', '', label),
      button(
        '+',
        () =>
          actions.edit(
            {
              date,
              entry: {
                id: crypto.randomUUID(),
                title: '',
                text: '',
                minute: 0,
                allDay: true,
                done: false,
                task: false,
                ...(mode === 'free' ? { dailyFree: true } : {}),
              },
            },
            null,
            true,
          ),
        `Add ${mode === 'free' ? 'free note' : 'note'} for ${label}`,
      ),
    );
    const content = node('div', 'current-week-day-content');
    content.tabIndex = 0;
    content.setAttribute('role', 'region');
    content.setAttribute(
      'aria-label',
      `${label} · ${WEEK_MODES.find(([value]) => value === mode)[1]}`,
    );
    const notes = weekEntries(state.days[date] || [], mode).filter(matches);
    for (const entry of notes) {
      const item = { date, entry };
      const card = node('article', 'current-week-note');
      card.classList.toggle('done', !!entry.done);
      card.append(button(noteTitle(entry), () => actions.edit(item)));
      if (mode === 'schedule')
        card.append(
          node(
            'span',
            'field-hint',
            entry.allDay ? untimedLabel(entry) : timeLabel(entry.minute, state.settings.clock),
          ),
        );
      else {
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
      tools.append(
        button(entry.done ? 'Reopen' : 'Done', () => actions.complete(item)),
        button('Delete', () => actions.remove(item)),
      );
      if (mode === 'schedule') tools.append(button('Time', () => actions.reschedule(item)));
      card.append(tools);
      content.append(card);
    }
    if (!notes.length)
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
    day.append(header, content);
    grid.append(day);
  }
  return section;
}
