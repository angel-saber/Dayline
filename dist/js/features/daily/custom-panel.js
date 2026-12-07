import { node } from '../../shared/dom.js?v=02d1437dc5f1';
import { parseDay, offsetDay } from '../../shared/dates.js?v=02d1437dc5f1';
import { summarySource, summarizePeriod, focusTime } from '../summaries/model.js?v=02d1437dc5f1';
import { getPersonality } from '../../personalities/index.js?v=02d1437dc5f1';

export const CUSTOM_PANEL_KEY = 'dayline.daily-custom-panel.v1';
export const PANEL_CHOICES = [
  ['week', 'Rest of this week'],
  ['summary', 'Last week’s summary'],
  ['activities', 'More activities'],
  ['audio', 'Focus Audio'],
  ['quote', 'Motivational quotes'],
];

export function setupCustomDailyPanel({
  root,
  getState,
  getDate,
  openDate,
  activities,
  openAudio,
  toast,
  storage = localStorage,
}) {
  const picker = node('select');
  picker.setAttribute('aria-label', 'Choose Daily custom panel');
  for (const [value, title] of PANEL_CHOICES) {
    const option = node('option', '', title);
    option.value = value;
    picker.append(option);
  }
  let mode = 'quote';
  try {
    const saved = storage.getItem(CUSTOM_PANEL_KEY);
    if (PANEL_CHOICES.some(([value]) => value === saved)) mode = saved;
  } catch {}
  picker.value = mode;
  const body = node('div', 'daily-custom-content');
  root.append(picker, body);
  const button = (text, action) => {
    const el = node('button', 'secondary', text);
    el.type = 'button';
    el.onclick = action;
    return el;
  };
  let lastQuote = '';
  function render() {
    body.replaceChildren();
    const date = getDate();
    const state = getState();
    const start = offsetDay(date, -parseDay(date).getDay());
    if (mode === 'week') {
      const end = offsetDay(start, 6);
      for (let day = offsetDay(date, 1); day <= end; day = offsetDay(day, 1)) {
        const notes = (state.days[day] || []).filter(
          (note) => !note.weekly && !note.yearly && !note.dailyFree,
        );
        const label = parseDay(day).toLocaleDateString(undefined, {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        });
        body.append(button(`${label} · ${notes.length} plans`, () => openDate(day)));
        if (notes.length)
          body.append(
            node(
              'p',
              'field-hint',
              notes
                .slice(0, 2)
                .map((note) => note.title || note.text.split('\n')[0])
                .join(' · '),
            ),
          );
      }
      if (!body.childElementCount)
        body.append(node('p', 'field-hint', 'You’ve reached the end of this week.'));
    } else if (mode === 'summary') {
      const from = offsetDay(start, -7),
        until = offsetDay(start, -1);
      const summary = summarizePeriod(summarySource(state.days), from, until, true);
      const complete = Object.entries(state.days)
        .flatMap(([day, notes]) => (day >= from && day <= until ? notes : []))
        .filter((note) => !note.yearly && note.done).length;
      body.append(
        node('p', '', `${summary.count} notes · ${complete} completed`),
        node('p', '', `${focusTime(summary.focusMs)} focused · ${summary.focusSessions} sessions`),
        button('Open last week', () => openDate(from)),
      );
    } else if (mode === 'activities') {
      for (const activity of activities.list())
        body.append(button(activity.title, () => activities.launch(activity.id)));
    } else if (mode === 'audio') {
      body.append(
        button('Open Focus Audio', openAudio),
        node('p', 'field-hint', 'Choose music, tones, and your pace.'),
      );
    } else {
      const pool = getPersonality(document.documentElement.dataset.layout).quotes;
      const options = pool.filter((quote) => quote !== lastQuote);
      lastQuote = options[Math.floor(Math.random() * options.length)] || pool[0];
      body.append(node('blockquote', '', lastQuote), button('Another quote', render));
    }
  }
  picker.addEventListener('change', () => {
    mode = picker.value;
    try {
      storage.setItem(CUSTOM_PANEL_KEY, mode);
    } catch {
      toast('Could not remember this panel choice on this device.');
    }
    render();
  });
  window.addEventListener('storage', (event) => {
    if (event.key !== CUSTOM_PANEL_KEY && event.key !== null) return;
    try {
      const saved = storage.getItem(CUSTOM_PANEL_KEY);
      mode = PANEL_CHOICES.some(([value]) => value === saved) ? saved : 'quote';
      picker.value = mode;
      render();
    } catch {}
  });
  window.addEventListener('dayline:appearance', render);
  render();
  return { render };
}
