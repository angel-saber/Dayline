import { MockContext } from '../focus/mock-audio-context.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseHTML } from 'linkedom';
import { dayKey } from '../../dist/js/shared/dates.js';

function memoryStorage() {
  const data = new Map();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
    key: (index) => [...data.keys()][index],
    get length() {
      return data.size;
    },
  };
}

test('the assembled planner starts, switches views/personalities, edits settings and opens Focus without replacing saved notes', async () => {
  const names = [
    'window',
    'document',
    'localStorage',
    'sessionStorage',
    'Event',
    'Node',
    'NodeFilter',
    'CustomEvent',
    'matchMedia',
    'CSS',
    'requestAnimationFrame',
    'cancelAnimationFrame',
    'setInterval',
    'clearInterval',
    'fetch',
    'AudioContext',
  ];
  const previous = new Map(
    names.map((name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)]),
  );
  const { window } = parseHTML(
    readFileSync(new URL('../../dist/index.html', import.meta.url), 'utf8'),
  );
  const { document, HTMLElement, HTMLInputElement, HTMLSelectElement } = window;
  const local = memoryStorage(),
    today = dayKey(),
    now = new Date(),
    minute = now.getHours() * 60;
  const week = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay(), 12);
  const days = {
    [today]: [
      {
        id: 'saved-note',
        minute,
        title: 'Saved plan',
        text: 'Keep this plan',
        done: false,
        format: [{ start: 0, end: 4, bold: true }],
        tasks: [{ start: 0, done: false }],
      },
    ],
  };
  const anchor = dayKey(week);
  days[anchor] = [
    ...(days[anchor] || []),
    {
      id: 'weekly',
      title: 'Weekly direction',
      text: 'Keep weekly notes too',
      minute: 0,
      done: false,
      weekly: true,
    },
  ];
  const fixture = {
    version: 1,
    days,
    settings: { interval: 60, clock: '12', sound: false, notifications: false },
  };
  const raw = JSON.stringify(fixture);
  local.setItem('dayline.v1', raw);
  local.setItem('dayline.welcome.v1', 'done');
  local.setItem('dayline.visualization.seen.v1', today);
  HTMLElement.prototype.focus = function () {};
  HTMLElement.prototype.setCustomValidity = function () {};
  HTMLElement.prototype.showPopover = function () {
    this.dataset.popoverShown = 'true';
  };
  HTMLElement.prototype.scrollIntoView = function () {};
  HTMLElement.prototype.reportValidity = function () {
    return true;
  };
  HTMLElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLElement.prototype.close = function (value = '') {
    this.open = false;
    this.returnValue = value;
    this.dispatchEvent(new window.Event('close'));
  };
  Object.defineProperty(HTMLInputElement.prototype, 'checked', {
    configurable: true,
    get() {
      return this.hasAttribute('checked');
    },
    set(value) {
      this.toggleAttribute('checked', value);
    },
  });
  Object.defineProperty(HTMLSelectElement.prototype, 'value', {
    configurable: true,
    get() {
      return (
        this.querySelector('option[selected]')?.value || this.querySelector('option')?.value || ''
      );
    },
    set(value) {
      for (const option of this.querySelectorAll('option'))
        option.toggleAttribute('selected', option.value === String(value));
    },
  });
  window.location = {
    href: 'https://dayline.example/Dayline/',
    origin: 'https://dayline.example',
    pathname: '/Dayline/',
  };
  window.history = { replaceState() {} };
  window.scrollTo = () => {};
  window.getSelection = () => ({ rangeCount: 0, removeAllRanges() {}, addRange() {} });
  document.createRange = () => ({
    setStart() {},
    setEnd() {},
    selectNodeContents() {},
    toString: () => '',
  });
  const network = [];
  try {
    const values = {
      window,
      document,
      localStorage: local,
      sessionStorage: memoryStorage(),
      Event: window.Event,
      Node: window.Node,
      NodeFilter: { SHOW_TEXT: 4 },
      CustomEvent: window.CustomEvent,
      matchMedia: (query) => ({
        matches: query !== '(prefers-reduced-motion: reduce)',
        addEventListener() {},
        removeEventListener() {},
      }),
      CSS: { escape: (text) => text },
      requestAnimationFrame: () => 0,
      cancelAnimationFrame() {},
      setInterval: () => 0,
      clearInterval() {},
      AudioContext: MockContext,
      fetch: async (url) => {
        network.push(url);
        throw new Error('Unexpected network request');
      },
    };
    for (const [name, value] of Object.entries(values))
      Object.defineProperty(globalThis, name, { configurable: true, writable: true, value });
    await import('../../dist/js/personalities/appearance.js');
    await import('../../dist/js/app.js');
    document.dispatchEvent(new window.Event('DOMContentLoaded'));
    assert.equal(document.querySelector('#auth-view').hidden, true);
    assert.match(document.querySelector('#timeline').textContent, /Saved plan/);

    assert.equal(document.querySelectorAll('#timeline .line-checkbox').length, 1);
    assert.match(
      document.querySelector('#daily-period-summary .period-summary-line').textContent,
      /1 note/,
    );
    assert.match(
      document.querySelector('#daily-period-summary .period-summary-line').textContent,
      /Focus 0m/,
    );
    document.querySelector('[aria-label="Repeat note"]').click();
    const repeat = document.querySelector('.repeat-dialog');
    assert.equal(repeat.open, true);
    assert.match(repeat.textContent, /doesn’t repeat notes forever/);
    assert.match(repeat.textContent, /recommit/);
    repeat.querySelector('[aria-label="Repeat duration"]').value = 'days';
    repeat.querySelector('[aria-label="Repeat duration amount"]').value = '3';
    repeat
      .querySelector('[aria-label="Repeat duration"]')
      .dispatchEvent(new window.Event('change', { bubbles: true }));
    assert.match(repeat.querySelector('.repeat-preview').textContent, /2 new notes/);
    const frequency = repeat.querySelector('[aria-label="Repeat frequency"]');
    frequency.value = 'weekdays';
    for (const input of repeat.querySelectorAll('.repeat-weekdays input')) input.checked = false;
    frequency.dispatchEvent(new window.Event('change', { bubbles: true }));
    assert.match(
      repeat.querySelector('.repeat-preview').textContent,
      /Choose at least one weekday/,
    );
    assert.equal(repeat.querySelector('button[type="submit"]').disabled, true);
    frequency.value = 'daily';
    repeat.querySelector('[aria-label="Repeat duration"]').value = 'date';
    repeat.querySelector('[aria-label="Repeat end date"]').value = dayKey(
      new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 12),
    );
    frequency.dispatchEvent(new window.Event('change', { bubbles: true }));
    assert.match(repeat.querySelector('.repeat-preview').textContent, /1 new note/);
    repeat.querySelector('[aria-label="Repeat duration"]').value = 'days';
    frequency.dispatchEvent(new window.Event('change', { bubbles: true }));

    const repeatStorage = local.setItem;
    local.setItem = (key, value) => {
      if (key === 'dayline.v1') throw new Error('Storage full');
      repeatStorage(key, value);
    };
    repeat
      .querySelector('form')
      .dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
    assert.equal(repeat.open, true);
    assert.match(repeat.textContent, /No notes were added/);
    assert.deepEqual(JSON.parse(local.getItem('dayline.v1')).days, fixture.days);
    local.setItem = repeatStorage;
    repeat
      .querySelector('form')
      .dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
    assert.ok(!document.querySelector('.repeat-dialog'));
    const repeatedDays = JSON.parse(local.getItem('dayline.v1')).days;
    const repeatDates = [1, 2].map((offset) =>
      dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, 12)),
    );
    for (const date of repeatDates) {
      assert.equal(repeatedDays[date][0].text, 'Keep this plan');
      assert.equal(repeatedDays[date][0].minute, minute);
      assert.equal(repeatedDays[date][0].done, false);
      assert.notEqual(repeatedDays[date][0].id, 'saved-note');
    }
    document.querySelector('#undo').click();
    const undoneRepeats = JSON.parse(local.getItem('dayline.v1'));
    for (const date of repeatDates) {
      assert.deepEqual(undoneRepeats.days[date], []);
      delete undoneRepeats.days[date];
    }
    assert.deepEqual(undoneRepeats.days, fixture.days);
    local.setItem('dayline.v1', JSON.stringify(undoneRepeats));
    const repeatRestore = new window.Event('storage');
    Object.defineProperty(repeatRestore, 'key', { value: 'dayline.v1' });
    window.dispatchEvent(repeatRestore);
    // Restore the linked cycle to exercise real editor/delete scope choices.
    local.setItem('dayline.v1', JSON.stringify({ ...fixture, days: repeatedDays }));
    window.dispatchEvent(repeatRestore);
    const chooseScope = (text) =>
      [...document.querySelector('.repeat-scope-dialog').querySelectorAll('button')]
        .find((button) => button.textContent === text)
        .click();
    document.querySelector('[data-id="saved-note"] .daily-note-title').click();
    assert.ok(document.querySelector('.repeat-scope-dialog'));
    chooseScope('This and later repeats');
    const seriesTitle = document.querySelector('#timeline .note-title-input');
    seriesTitle.value = 'Updated series title';
    seriesTitle.dispatchEvent(new window.Event('input'));
    document.querySelector('#timeline [aria-label="Close note editor"]').click();
    let changedSeries = JSON.parse(local.getItem('dayline.v1')).days;
    assert.equal(
      changedSeries[today].find((note) => note.id === 'saved-note').title,
      'Updated series title',
    );
    for (const date of repeatDates)
      assert.equal(changedSeries[date][0].title, 'Updated series title');
    document.querySelector('#undo').click();
    assert.deepEqual(JSON.parse(local.getItem('dayline.v1')).days, repeatedDays);
    document.querySelector('[data-id="saved-note"] [aria-label="Delete note"]').click();
    chooseScope('Only this note');
    changedSeries = JSON.parse(local.getItem('dayline.v1')).days;
    assert.ok(!changedSeries[today].some((note) => note.id === 'saved-note'));
    assert.ok(changedSeries[repeatDates[0]].length);
    document.querySelector('#undo').click();
    document.querySelector('[data-id="saved-note"] [aria-label="Delete note"]').click();
    chooseScope('This and later repeats');
    changedSeries = JSON.parse(local.getItem('dayline.v1')).days;
    assert.ok(
      !Object.values(changedSeries)
        .flat()
        .some((note) => note.repeat),
    );
    document.querySelector('#undo').click();
    assert.deepEqual(JSON.parse(local.getItem('dayline.v1')).days, repeatedDays);
    local.setItem('dayline.v1', JSON.stringify(undoneRepeats));
    window.dispatchEvent(repeatRestore);
    const duplicate = document.querySelector('[aria-label="Duplicate note"]');
    assert.ok(duplicate);
    duplicate.click();
    let copied = JSON.parse(local.getItem('dayline.v1')).days[today].filter((note) => !note.weekly);
    assert.equal(copied.length, 2);
    assert.match(
      document.querySelector('#daily-period-summary .period-summary-line').textContent,
      /2 notes/,
    );
    assert.notEqual(copied[0].id, copied[1].id);
    assert.equal(copied[1].text, 'Keep this plan');
    document.querySelector('#undo').click();
    assert.deepEqual(JSON.parse(local.getItem('dayline.v1')).days, fixture.days);
    document.querySelector('#more-tab').click();
    [...document.querySelectorAll('#more-view button')]
      .find((button) => button.textContent === 'Start guided visualization')
      .click();
    const visualization = document.querySelector('.visualization-dialog');
    assert.equal(visualization.open, true);
    assert.ok(visualization.querySelector('.visualization-guidance'));
    assert.equal(
      [...visualization.querySelectorAll('button')].some(
        (button) => button.textContent === 'Begin',
      ),
      false,
    );
    const action = visualization.querySelector('textarea');
    action.value = 'Write the first paragraph';
    action.dispatchEvent(new window.Event('input'));
    [...visualization.querySelectorAll('button')]
      .find((button) => button.textContent === 'Save action to Daily')
      .click();
    assert.equal(visualization.open, false);
    assert.ok(
      JSON.parse(local.getItem('dayline.v1')).days[today].some(
        (note) =>
          note.title.startsWith('Visualization · ') &&
          note.text.includes('My next action: Write the first paragraph'),
      ),
    );
    document.querySelector('#undo').click();
    assert.deepEqual(JSON.parse(local.getItem('dayline.v1')).days, fixture.days);
    [...document.querySelectorAll('#more-view button')]
      .find((button) => button.textContent === 'Explore the library')
      .click();
    assert.equal(document.querySelector('.inspiration-library').open, true);
    [...document.querySelectorAll('.inspiration-library button')]
      .find((button) => button.textContent === 'Save to Daily')
      .click();
    assert.equal(document.querySelector('.inspiration-library').open, false);
    assert.equal(document.querySelector('#daily-view').hidden, false);
    const storyNotes = JSON.parse(local.getItem('dayline.v1')).days[today];
    assert.ok(
      storyNotes.some(
        (note) =>
          note.title === 'Inspiration · Octavia Butler' &&
          note.text.includes('Read the source: https://'),
      ),
    );
    document.querySelector('#undo').click();
    assert.deepEqual(JSON.parse(local.getItem('dayline.v1')).days, fixture.days);
    document.querySelector('#monthly-tab').click();
    assert.equal(document.querySelector('#monthly-view').hidden, false);
    assert.match(document.querySelector('#monthly-view').textContent, /Weekly direction/);
    assert.match(
      document.querySelector('#monthly-view > .period-summary .period-summary-line').textContent,
      /2 notes \(1 weekly\)/,
    );
    const weekOverview = document
      .querySelector('.weekly-note[data-id="weekly"]')
      .closest('.month-week')
      .querySelector('.period-summary');
    assert.match(
      weekOverview.querySelector('.period-summary-line').textContent,
      /2 notes \(1 weekly\)/,
    );
    weekOverview.open = true;
    assert.match(weekOverview.textContent, /percentages may add up to more than 100%/);
    // An open weekly editor must still be draggable, and dropping must preserve its contents.
    let weeklyCard = document.querySelector('.weekly-note[data-id="weekly"]');
    weeklyCard.open = true;
    weeklyCard.dispatchEvent(new window.Event('toggle'));
    assert.ok(weeklyCard.querySelector('.editor'));
    assert.equal(weeklyCard.draggable, true);
    let dragHandle = weeklyCard.querySelector('.month-drag');
    assert.equal(dragHandle.draggable, true);
    let targetDay = document.querySelector(`.month-day[data-date="${today}"]`);
    // A held touch on the handle also opens the scheduler for the dropped day.
    document.elementFromPoint = () => targetDay;
    const pointer = (type) => {
      const event = new window.Event(type, { bubbles: true, cancelable: true });
      for (const [name, value] of Object.entries({
        pointerType: 'touch',
        pointerId: 1,
        clientX: 100,
        clientY: 200,
      }))
        Object.defineProperty(event, name, { value });
      return event;
    };
    dragHandle.dispatchEvent(pointer('pointerdown'));
    assert.equal(weeklyCard.draggable, false);
    const touchUpdate = new window.Event('storage');
    Object.defineProperty(touchUpdate, 'key', { value: 'dayline.v1' });
    window.dispatchEvent(touchUpdate);
    assert.equal(document.querySelector('.weekly-note[data-id="weekly"]'), weeklyCard);
    await new Promise((resolve) => setTimeout(resolve, 380));
    window.dispatchEvent(pointer('pointerup'));
    let touchSchedule = document.querySelector('.weekly-schedule-dialog');
    assert.ok(touchSchedule);
    assert.equal(touchSchedule.querySelector('input[type="date"]').value, today);
    assert.equal(weeklyCard.draggable, true);
    touchSchedule.close();
    weeklyCard = document.querySelector('.weekly-note[data-id="weekly"]');
    dragHandle = weeklyCard.querySelector('.month-drag');
    targetDay = document.querySelector(`.month-day[data-date="${today}"]`);
    const dragToToday = (duringSync = false) => {
      const start = new window.Event('dragstart', { bubbles: true, cancelable: true });
      Object.defineProperty(start, 'dataTransfer', { value: { setData() {} } });
      dragHandle.dispatchEvent(start);
      if (duringSync) {
        const update = new window.Event('storage');
        Object.defineProperty(update, 'key', { value: 'dayline.v1' });
        window.dispatchEvent(update);
        // A cross-tab update must not replace the source or destination mid-drag.
        assert.equal(document.querySelector('.weekly-note[data-id="weekly"]'), weeklyCard);
        assert.equal(document.querySelector(`.month-day[data-date="${today}"]`), targetDay);
      }
      targetDay.dispatchEvent(new window.Event('drop', { bubbles: true, cancelable: true }));
    };
    dragToToday(true);
    let schedule = document.querySelector('.weekly-schedule-dialog');
    assert.ok(schedule);
    assert.equal(schedule.querySelector('input[type="date"]').value, today);
    [...schedule.querySelectorAll('button')]
      .find((button) => button.textContent === 'Cancel')
      .click();
    assert.deepEqual(JSON.parse(local.getItem('dayline.v1')).days, fixture.days);
    // The deferred refresh runs after the drop, so acquire the new elements.
    weeklyCard = document.querySelector('.weekly-note[data-id="weekly"]');
    dragHandle = weeklyCard.querySelector('.month-drag');
    targetDay = document.querySelector(`.month-day[data-date="${today}"]`);
    dragToToday();
    schedule = document.querySelector('.weekly-schedule-dialog');
    schedule.querySelector('input[type="time"]').value = '10:15';
    schedule
      .querySelector('form')
      .dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
    const scheduled = JSON.parse(local.getItem('dayline.v1')).days[today].find(
      (note) => note.id === 'weekly',
    );
    assert.equal(scheduled.title, 'Weekly direction');
    assert.equal(scheduled.text, 'Keep weekly notes too');
    assert.equal(scheduled.minute, 615);
    assert.equal(scheduled.weekly, undefined);
    document.querySelector('#undo').click();
    assert.deepEqual(JSON.parse(local.getItem('dayline.v1')).days, fixture.days);
    // On a phone, a floating focus control can sit over a later day. While
    // dragging, hit testing must reach that future day underneath the control.
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 12);
    const futureDate = dayKey(tomorrow);
    let futureDay = document.querySelector(`.month-day[data-date="${futureDate}"]`);
    if (!futureDay) {
      futureDay = document.createElement('section');
      futureDay.className = 'month-day';
      futureDay.dataset.date = futureDate;
      document.querySelector('.month-grid').append(futureDay);
    }
    weeklyCard = document.querySelector('.weekly-note[data-id="weekly"]');
    dragHandle = weeklyCard.querySelector('.month-drag');
    document.elementFromPoint = () =>
      document.body.classList.contains('month-dragging')
        ? futureDay
        : document.querySelector('#launch-focus');
    dragHandle.dispatchEvent(pointer('pointerdown'));
    await new Promise((resolve) => setTimeout(resolve, 380));
    assert.equal(document.body.classList.contains('month-dragging'), true);
    window.dispatchEvent(pointer('pointerup'));
    assert.equal(document.body.classList.contains('month-dragging'), false);
    const futureSchedule = document.querySelector('.weekly-schedule-dialog');
    assert.ok(futureSchedule);
    assert.equal(futureSchedule.querySelector('input[type="date"]').value, futureDate);
    futureSchedule.querySelector('input[type="time"]').value = '10:15';
    futureSchedule
      .querySelector('form')
      .dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
    const futureSaved = JSON.parse(local.getItem('dayline.v1')).days[futureDate].find(
      (note) => note.id === 'weekly',
    );
    assert.equal(futureSaved.text, 'Keep weekly notes too');
    assert.equal(futureSaved.minute, 615);
    assert.equal(futureSaved.weekly, undefined);
    document.querySelector('#undo').click();
    const afterUndo = JSON.parse(local.getItem('dayline.v1'));
    assert.deepEqual(afterUndo.days[futureDate], []);
    delete afterUndo.days[futureDate];
    assert.deepEqual(afterUndo.days, fixture.days);
    local.setItem('dayline.v1', JSON.stringify(afterUndo));
    const restore = new window.Event('storage');
    Object.defineProperty(restore, 'key', { value: 'dayline.v1' });
    window.dispatchEvent(restore);
    // Both native and held-touch Daily drops into Weekly Notes persist and undo.
    const savedPlan = structuredClone(fixture.days[today].find((note) => note.id === 'saved-note'));
    const weeklyTarget = () => document.querySelector(`.weekly-notes[data-week="${anchor}"]`);
    const dailyHandle = () =>
      document.querySelector('.month-note[data-id="saved-note"] .month-drag');
    const nativeDailyStart = new window.Event('dragstart', { bubbles: true, cancelable: true });
    Object.defineProperty(nativeDailyStart, 'dataTransfer', { value: { setData() {} } });
    dailyHandle().dispatchEvent(nativeDailyStart);
    const over = new window.Event('dragover', { bubbles: true, cancelable: true });
    Object.defineProperty(over, 'dataTransfer', { value: { types: ['text/plain'], files: [] } });
    weeklyTarget().querySelector('h3').dispatchEvent(over);
    assert.equal(weeklyTarget().classList.contains('month-drop-target'), true);
    const dailyDrop = new window.Event('drop', { bubbles: true, cancelable: true });
    Object.defineProperty(dailyDrop, 'dataTransfer', { value: { files: [] } });
    weeklyTarget().querySelector('.weekly-note-title').dispatchEvent(dailyDrop);
    let undated = JSON.parse(local.getItem('dayline.v1')).days[anchor].find(
      (note) => note.id === 'saved-note',
    );
    assert.deepEqual(undated, { ...savedPlan, weekly: true, minute: 0 });
    assert.ok(document.querySelector('.weekly-note[data-id="saved-note"]'));
    assert.equal(document.querySelector('.month-note[data-id="saved-note"]'), null);
    document.querySelector('#undo').click();
    assert.deepEqual(JSON.parse(local.getItem('dayline.v1')).days, fixture.days);
    document.elementFromPoint = () => weeklyTarget().querySelector('h3');
    dailyHandle().dispatchEvent(pointer('pointerdown'));
    await new Promise((resolve) => setTimeout(resolve, 380));
    window.dispatchEvent(pointer('pointercancel'));
    assert.deepEqual(JSON.parse(local.getItem('dayline.v1')).days, fixture.days);
    dailyHandle().dispatchEvent(pointer('pointerdown'));
    await new Promise((resolve) => setTimeout(resolve, 380));
    window.dispatchEvent(pointer('pointerup'));
    undated = JSON.parse(local.getItem('dayline.v1')).days[anchor].find(
      (note) => note.id === 'saved-note',
    );
    assert.deepEqual(undated, { ...savedPlan, weekly: true, minute: 0 });
    assert.equal(document.body.classList.contains('month-dragging'), false);
    document.querySelector('#undo').click();
    assert.deepEqual(JSON.parse(local.getItem('dayline.v1')).days, fixture.days);
    // A real single tap on the day’s empty notes area opens quick add after the
    // double-tap window, rather than requiring the small date heading.
    const emptyArea = document.querySelector(`.month-day[data-date="${today}"] .month-notes`);
    const quickClick = new window.Event('click', { bubbles: true });
    Object.defineProperty(quickClick, 'detail', { value: 1 });
    emptyArea.dispatchEvent(quickClick);
    await new Promise((resolve) => setTimeout(resolve, 450));
    const quick = document.querySelector('.month-quick-dialog');
    assert.equal(quick.open, true);
    const firstRow = quick.querySelector('.month-quick-note');
    firstRow.querySelector('[aria-label="Quick note title"]').value = 'Plan production';
    firstRow.querySelector('[aria-label="Quick note time"]').value = '10:15';
    firstRow.querySelector('[aria-label="Quick note text"]').value =
      'Call the team\nReview the plan';
    firstRow.querySelector('[data-note-type="project"]').click();
    firstRow.querySelector('[data-note-type="event"]').click();
    quick.querySelector('[aria-label="Add another note"]').click();
    const secondRow = quick.querySelectorAll('.month-quick-note')[1];
    assert.equal(secondRow.querySelector('[aria-label="Quick note time"]').value, '10:15');
    secondRow.querySelector('[aria-label="Quick note title"]').value = 'Send email';
    secondRow.querySelector('[aria-label="Quick note time"]').value = '10:45';
    secondRow.querySelector('[aria-label="Quick note text"]').value = 'Share the update.';
    secondRow.querySelector('[data-note-type="admin"]').click();
    quick.querySelector('[aria-label="Add another note"]').click();
    assert.equal(quick.querySelectorAll('.month-quick-note').length, 3);
    quick.querySelector('[aria-label="Remove quick note 3"]').click();
    assert.equal(quick.querySelectorAll('.month-quick-note').length, 2);
    const previousSetItem = local.setItem;
    local.setItem = (key, value) => {
      if (key === 'dayline.v1') throw new Error('Storage full');
      previousSetItem(key, value);
    };
    quick
      .querySelector('form')
      .dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
    assert.equal(quick.open, true);
    assert.match(quick.textContent, /Could not save these notes/);
    assert.equal(secondRow.querySelector('[aria-label="Quick note title"]').value, 'Send email');
    assert.deepEqual(JSON.parse(local.getItem('dayline.v1')).days, fixture.days);
    local.setItem = previousSetItem;
    quick
      .querySelector('form')
      .dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
    assert.equal(document.querySelector('.month-quick-dialog'), null);
    const added = JSON.parse(local.getItem('dayline.v1')).days[today].filter((note) =>
      ['Plan production', 'Send email'].includes(note.title),
    );
    assert.equal(added.length, 2);
    assert.deepEqual(
      added.map((note) => [note.minute, note.tags, note.text]),
      [
        [615, ['project', 'event'], 'Call the team\nReview the plan'],
        [645, ['admin'], 'Share the update.'],
      ],
    );
    document.querySelector('#undo').click();
    assert.deepEqual(JSON.parse(local.getItem('dayline.v1')).days, fixture.days);
    // Expanded Monthly view shows empty intervals and supports mouse, touch,
    // and a non-drag move while preserving Undo and the weekly note.
    const openExpanded = () => {
      document.querySelector(`.month-day[data-date="${today}"] .month-expand-day`).click();
      return document.querySelector('.month-expanded-day');
    };
    let expanded = openExpanded();
    assert.equal(expanded.querySelectorAll('.month-expanded-slot').length, 24);
    assert.equal(expanded.textContent.includes('Duplicate'), false);
    const targetMinute = minute === 60 ? 120 : 60;
    let card = expanded.querySelector('.month-expanded-note[data-id="saved-note"]');
    assert.ok(card.querySelector('[aria-label^="Delete note:"]'));
    let handle = card.querySelector('.month-expanded-handle');
    let target = expanded.querySelector(`.month-expanded-slot[data-minute="${targetMinute}"]`);
    const nativeStart = new window.Event('dragstart', { bubbles: true, cancelable: true });
    Object.defineProperty(nativeStart, 'dataTransfer', { value: { setData() {} } });
    handle.dispatchEvent(nativeStart);
    target.dispatchEvent(new window.Event('drop', { bubbles: true, cancelable: true }));
    assert.equal(
      JSON.parse(local.getItem('dayline.v1')).days[today].find((n) => n.id === 'saved-note').minute,
      targetMinute,
    );
    expanded.close();
    document.querySelector('#undo').click();
    assert.deepEqual(JSON.parse(local.getItem('dayline.v1')).days, fixture.days);

    expanded = openExpanded();
    card = expanded.querySelector('.month-expanded-note[data-id="saved-note"]');
    handle = card.querySelector('.month-expanded-handle');
    target = expanded.querySelector(`.month-expanded-slot[data-minute="${targetMinute}"]`);
    document.elementFromPoint = () => target;
    handle.dispatchEvent(pointer('pointerdown'));
    await new Promise((resolve) => setTimeout(resolve, 380));
    window.dispatchEvent(pointer('pointerup'));
    assert.equal(
      JSON.parse(local.getItem('dayline.v1')).days[today].find((n) => n.id === 'saved-note').minute,
      targetMinute,
    );
    expanded.close();
    document.querySelector('#undo').click();
    assert.deepEqual(JSON.parse(local.getItem('dayline.v1')).days, fixture.days);

    expanded = openExpanded();
    card = expanded.querySelector('.month-expanded-note[data-id="saved-note"]');
    [...card.querySelectorAll('button')].find((button) => button.textContent === 'Move').click();
    card.querySelector('.month-expanded-move select').value = String(targetMinute);
    card
      .querySelector('.month-expanded-move')
      .dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
    assert.equal(
      JSON.parse(local.getItem('dayline.v1')).days[today].find((n) => n.id === 'saved-note').minute,
      targetMinute,
    );
    expanded.close();
    document.querySelector('#undo').click();
    assert.deepEqual(JSON.parse(local.getItem('dayline.v1')).days, fixture.days);

    expanded = openExpanded();
    card = expanded.querySelector('.month-expanded-note[data-id="saved-note"]');
    card.querySelector('[aria-label^="Delete note:"]').click();
    assert.ok(
      !JSON.parse(local.getItem('dayline.v1')).days[today].some((n) => n.id === 'saved-note'),
    );
    expanded.close();
    document.querySelector('#undo').click();
    assert.deepEqual(JSON.parse(local.getItem('dayline.v1')).days, fixture.days);
    document.querySelector('#settings-tab').click();
    assert.equal(document.querySelector('#google-settings'), null);
    assert.equal(document.querySelectorAll('script[src*="google"]').length, 0);
    for (const mode of ['astronaut', 'gamer', 'zen', 'builder', 'founder']) {
      const choice = document.querySelector(`input[name="layout"][value="${mode}"]`);
      choice.checked = true;
      choice.dispatchEvent(new window.Event('change'));
      assert.equal(document.documentElement.dataset.layout, mode);
      assert.equal(local.getItem('dayline.appearance.v1'), mode);
      assert.deepEqual(JSON.parse(local.getItem('dayline.v1')).days, fixture.days);
    }
    document.querySelector('#reopen-welcome').click();
    const welcome = document.querySelector('.welcome-window');
    assert.equal(welcome.open, true);
    assert.equal(welcome.querySelectorAll('input[name="welcome-personality"]').length, 6);
    // The introduction reflects the current planner without changing setup.
    for (const feature of [
      'several notes',
      'Weekly Notes',
      'Expand a day',
      'Inspiration Library',
      'Shortcuts',
      'Focus Audio',
      'Share Availability',
      'Attachment files stay on this device',
    ])
      assert.ok(welcome.textContent.includes(feature), `Missing intro feature: ${feature}`);

    for (const input of welcome.querySelectorAll('input[name="welcome-personality"]')) {
      input.checked = input.value === 'builder';
    }
    welcome.querySelector('input[value="builder"]').dispatchEvent(new window.Event('change'));
    assert.equal(
      welcome.querySelector('#welcome-title').textContent,
      'Study carefully. Build deliberately.',
    );
    assert.match(welcome.textContent, /Methodical and visionary/);
    welcome.querySelector('.welcome-cancel').click();
    assert.equal(welcome.open, false);
    for (const [id, heading] of [
      ['builder', 'Prepare for thoughtful work.'],
      ['founder', 'Set the board in your favor.'],
      ['poet', 'Make room for a different argument.'],
      ['gamer', 'Make progress feel like play.'],
      ['zen', 'Find a pace you can sustain.'],
    ]) {
      const choice = document.querySelector(`input[name="layout"][value="${id}"]`);
      choice.checked = true;
      choice.dispatchEvent(new window.Event('change'));
      assert.equal(document.documentElement.dataset.layout, id);
      assert.equal(document.querySelector('#settings-heading').textContent, heading);
    }
    const interval = document.querySelector('#interval');
    interval.value = '30';
    interval.dispatchEvent(new window.Event('change'));
    const saved = JSON.parse(local.getItem('dayline.v1'));
    assert.equal(saved.settings.interval, 30);
    assert.deepEqual(saved.days, fixture.days);
    document.querySelector('#daily-tab').click();
    assert.match(document.querySelector('#timeline').textContent, /Saved plan/);
    // Focus must use a note in the current interval even in the second half-hour.
    const focusNow = new Date(),
      focusMinute = focusNow.getHours() * 60 + focusNow.getMinutes();
    fixture.days[today].find((note) => note.id === 'saved-note').minute = focusMinute;
    const forFocus = JSON.parse(local.getItem('dayline.v1'));
    forFocus.days[today].find((note) => note.id === 'saved-note').minute = focusMinute;
    local.setItem('dayline.v1', JSON.stringify(forFocus));
    const focusStorage = new window.Event('storage');
    Object.defineProperty(focusStorage, 'key', { value: 'dayline.v1' });
    window.dispatchEvent(focusStorage);

    document.querySelector('#launch-focus-audio').click();
    assert.equal(document.querySelector('.focus-audio-window').open, true);
    assert.equal(local.getItem('dayline.focus.v1'), null);
    [...document.querySelectorAll('.focus-audio-window button')]
      .find((button) => button.textContent === 'Minimize audio')
      .click();
    document.querySelector('#launch-focus').click();
    assert.equal(document.querySelector('.focus-window').open, true);
    document.querySelector('.focus-open-shortcuts').click();
    assert.equal(document.querySelector('.shortcuts-panel').open, true);
    assert.equal(document.querySelector('.focus-window').open, true);
    [...document.querySelectorAll('.shortcuts-panel button')]
      .find((button) => button.textContent === 'Close shortcuts')
      .click();
    assert.equal(document.querySelector('.shortcuts-panel').open, false);
    assert.match(
      document.querySelector('.focus-window').textContent,
      /Choose how you will move through this/,
    );
    assert.deepEqual(JSON.parse(local.getItem('dayline.v1')).days, fixture.days);
    // Notes remain the planning surface; optional preparation stays lightweight.
    assert.equal(document.querySelector('.flow-compact'), null);
    const inlineParts = [...document.querySelectorAll('.focus-help-sections .flow-part')];
    assert.equal(inlineParts.length, 4);
    assert.ok(inlineParts.every((part) => !part.open && !part.hidden));
    assert.ok(inlineParts.every((part) => part.querySelector('summary').textContent.endsWith('?')));
    const goalHelp = document.querySelector('[data-support-area="goals"]');
    goalHelp.open = true;
    [...goalHelp.querySelectorAll('button')]
      .find((b) => b.textContent === 'A rough version')
      .click();
    const firstAction = goalHelp.querySelector(
      '[aria-label="What is the smallest action that would move that forward?"]',
    );
    firstAction.value = 'Write an opening';
    firstAction.dispatchEvent(new window.Event('input'));
    goalHelp.open = false;
    assert.equal(
      JSON.parse(local.getItem('dayline.focus.v1')).flow.steps[0].action,
      'Write an opening',
    );
    [...document.querySelectorAll('.focus-help-sections button')]
      .find((b) => b.textContent === 'Make a rough version')
      .click();
    [...document.querySelectorAll('.focus-help-sections button')]
      .find((b) => b.textContent === 'Being judged')
      .click();
    const parked = document.querySelector('[aria-label="Park distractions before starting"]');
    parked.value = 'Remember to reply later';
    parked.dispatchEvent(new window.Event('input'));
    assert.equal(document.querySelector('.flow-support-choices'), null);
    assert.equal(document.querySelector('.flow-compact'), null);
    const gamer = document.querySelector('input[name="layout"][value="gamer"]');
    gamer.checked = true;
    gamer.dispatchEvent(new window.Event('change'));
    assert.equal(
      document.querySelector('.focus-window h1').textContent,
      'Choose your quest. Get ready to win.',
    );
    const astronaut = document.querySelector('input[name="layout"][value="astronaut"]');
    astronaut.checked = true;
    astronaut.dispatchEvent(new window.Event('change'));
    const commit = [...document.querySelectorAll('.focus-window button')].find(
      (button) => button.textContent === 'Commit',
    );
    assert.ok(commit);
    const preparationHelp = document.querySelector('.focus-preparation-help');
    assert.ok(preparationHelp);
    assert.ok(!preparationHelp.open);
    assert.equal(
      preparationHelp.querySelector('summary').textContent,
      'Need help getting started?',
    );
    assert.equal(preparationHelp.querySelectorAll('.flow-part').length, 4);
    assert.equal(preparationHelp.contains(commit), false);
    const commitmentSection = commit.closest('.focus-commitment');
    const prepBody = document.querySelector('.focus-prep-scroll');
    assert.ok(prepBody.contains(preparationHelp));
    assert.equal(prepBody.nextElementSibling, commitmentSection);
    assert.ok(prepBody.querySelector('.focus-notes-section'));
    assert.equal(prepBody.querySelector('.focus-notes-section').closest('details'), null);
    preparationHelp.open = true;
    assert.ok(preparationHelp.querySelector('[data-support-area="balance"]'));
    preparationHelp.open = false;
    commit.click();
    await new Promise((resolve) => setTimeout(resolve, 1150));
    assert.equal(document.querySelector('.personality-burst')?.dataset.kind, 'focus-commit');
    assert.equal(document.querySelector('.focus-next-move'), null);
    assert.match(
      document.querySelector('.focus-preparation-reference').textContent,
      /Make a rough version before refining it/,
    );
    assert.match(
      document.querySelector('.focus-preparation-reference').textContent,
      /This attempt doesn’t need an audience yet/,
    );
    assert.match(
      document.querySelector('.focus-preparation-reference').textContent,
      /Remember to reply later/,
    );
    const startBeforeEdit = JSON.parse(local.getItem('dayline.focus.v1')).startedAt;
    [...document.querySelectorAll('.focus-preparation-reference button')]
      .find((b) => b.textContent === 'Edit preparation')
      .click();
    const inlineEditor = document.querySelector('.focus-edit-preparation');
    assert.equal(inlineEditor.open, true);
    assert.equal(inlineEditor.querySelectorAll('.flow-part').length, 4);
    inlineEditor.open = false;
    assert.equal(JSON.parse(local.getItem('dayline.focus.v1')).startedAt, startBeforeEdit);
    assert.equal(JSON.parse(local.getItem('dayline.focus.v1')).phase, 'active');

    assert.equal(document.querySelector('.personality-burst')?.parentNode, document.body);
    const focusQuick = [
      ...document.querySelectorAll('.focus-activity-shortcuts [data-more-activity]'),
    ];
    assert.deepEqual(
      new Set(focusQuick.map((b) => b.dataset.moreActivity)),
      new Set([
        'breathing',
        'planning',
        'untangle',
        'two-minute',
        'compass',
        'inspiration',
        'visualization',
      ]),
    );
    for (const quick of focusQuick.filter((b) => b.dataset.moreActivity !== 'inspiration')) {
      quick.click();
      const activity = [...document.querySelectorAll('dialog')].find(
        (d) => d.open && !d.classList.contains('focus-window'),
      );
      assert.ok(activity, quick.textContent);
      assert.equal(document.querySelector('.focus-window').open, true);
      [...activity.querySelectorAll('button')]
        .find((b) => b.textContent === 'Close' || b.textContent === 'Finish')
        .click();
      assert.equal(document.querySelector('.focus-window').open, true);
    }
    [...document.querySelectorAll('.focus-window button')]
      .find((button) => button.textContent === 'Inspiration Library')
      .click();
    assert.equal(document.querySelector('.inspiration-library').open, true);
    assert.equal(document.querySelector('.focus-window').open, true);
    [...document.querySelectorAll('.inspiration-library button')]
      .find((button) => button.textContent === 'Close')
      .click();
    assert.equal(document.querySelector('.focus-window').open, true);
    document.querySelector('.focus-open-audio').click();
    assert.equal(document.querySelector('.focus-audio-window').open, true);
    assert.equal(document.querySelector('.focus-window .focus-soundtrack-select'), null);
    for (const [mode, label] of [
      ['zen', 'Still temple'],
      ['builder', 'Cyberpunk mission'],
      ['founder', 'Symphonic horizon'],
      ['poet', 'Undertow'],
      ['astronaut', 'Orbital drift'],
      ['gamer', 'Next level'],
    ]) {
      const choice = document.querySelector(`input[name="layout"][value="${mode}"]`);
      choice.checked = true;
      choice.dispatchEvent(new window.Event('change'));
      const soundtrack = document.querySelector('.focus-soundtrack-select');
      assert.ok(soundtrack);
      assert.equal(soundtrack.value, mode);
      assert.match(
        soundtrack.querySelector(`option[value="${mode}"]`).textContent,
        new RegExp(label),
      );
    }
    [...document.querySelectorAll('.focus-audio-window button')]
      .find((button) => button.textContent === 'Play audio')
      .click();
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(
      document.querySelector('#launch-focus-audio').textContent,
      'Focus Audio · Playing',
    );
    const independentAudio = local.getItem('dayline.focus-audio.v1');
    [...document.querySelectorAll('.focus-audio-window button')]
      .find((button) => button.textContent === 'Minimize audio')
      .click();
    document.querySelector('.focus-finish').click();
    const celebrate = document.querySelector(
      '[aria-label="Play a celebration effect when I save"]',
    );
    celebrate.checked = true;
    celebrate.dispatchEvent(new window.Event('change'));
    const breakChoice = document.querySelector('[aria-label^="Start the suggested"]');
    breakChoice.checked = true;
    breakChoice.dispatchEvent(new window.Event('change'));
    await new Promise((resolve) => setTimeout(resolve, 850));
    const skip = [...document.querySelectorAll('.focus-window button')].find(
      (button) => button.textContent === 'Skip reflection & close',
    );
    assert.ok(skip);
    const completedDraft = JSON.parse(local.getItem('dayline.focus.v1'));
    const setItemBeforeReport = local.setItem;
    let failReportOnce = true;
    local.setItem = (key, value) => {
      if (key === 'dayline.v1' && failReportOnce) {
        failReportOnce = false;
        throw Error('Storage full');
      }
      return setItemBeforeReport(key, value);
    };
    skip.click();
    assert.equal(document.querySelector('.focus-window').open, true);
    assert.equal(document.querySelector('.focus-break-timer').hidden, true);
    assert.equal(JSON.parse(local.getItem('dayline.focus.v1')).endedAt, completedDraft.endedAt);
    local.setItem = setItemBeforeReport;
    skip.click();
    assert.equal(document.querySelector('.focus-window').open, false);
    assert.equal(document.querySelector('.personality-burst')?.dataset.kind, 'focus-finish');
    assert.match(document.querySelector('.personality-burst').textContent, /Progress saved!/);
    assert.equal(document.querySelector('#launch-focus-audio').textContent, 'Launch Focus Audio');
    assert.equal(document.querySelector('.focus-break-timer').hidden, false);
    const savedSession = Object.values(JSON.parse(local.getItem('dayline.v1')).days)
      .flat()
      .flatMap((note) => note.focusReports || [])
      .at(-1);
    assert.equal(savedSession.flow.outcome, '');
    assert.match(savedSession.logs[0].text, /Remember to reply later/);
    assert.ok(savedSession.recovery.startTimer);
    assert.equal(local.getItem('dayline.focus-audio.v1'), independentAudio);
    document.querySelector('#yearly-tab').click();
    assert.equal(document.querySelector('#yearly-view').hidden, false);
    assert.equal(document.querySelector('#monthly-view').hidden, true);
    assert.equal(document.querySelectorAll('#yearly-view [data-quarter]').length, 4);
    const currentQuarter = Math.floor(now.getMonth() / 3) + 1;
    const quarter = document.querySelector(`#yearly-view [data-quarter="${currentQuarter}"]`);
    [...quarter.querySelectorAll('button')]
      .find((button) => button.textContent === 'Add an intention')
      .click();
    const yearlyDialog = document.querySelector('.yearly-dialog');
    yearlyDialog.querySelector('[aria-label="Intention"]').value = 'A flexible year';
    yearlyDialog
      .querySelector('form')
      .dispatchEvent(new window.Event('submit', { cancelable: true }));
    assert.equal(yearlyDialog.open, false);
    const yearKey = `${now.getFullYear()}-01-01`;
    const annualId = JSON.parse(local.getItem('dayline.v1')).days[yearKey].find(
      (note) => note.yearly,
    ).id;
    document.querySelector('#daily-tab').click();
    assert.doesNotMatch(document.querySelector('#timeline').textContent, /A flexible year/);
    document.querySelector('#yearly-tab').click();
    [...document.querySelectorAll('#yearly-view button')]
      .find((button) => button.textContent === 'Continue / plan a next step')
      .click();
    yearlyDialog.querySelector('[aria-label="Destination"]').value = 'daily';
    yearlyDialog.querySelector('[aria-label="Date / week containing"]').value = today;
    yearlyDialog.querySelector('[aria-label="Time"]').value = '10:15';
    yearlyDialog.querySelector('[aria-label="Next-step title"]').value = 'One deliberate step';
    yearlyDialog
      .querySelector('form')
      .dispatchEvent(new window.Event('submit', { cancelable: true }));
    assert.equal(yearlyDialog.open, false);
    document.querySelector('#daily-tab').click();
    assert.match(document.querySelector('#timeline').textContent, /One deliberate step/);
    const link = document.querySelector('.note-yearly-link');
    assert.ok(link);
    link.click();
    assert.equal(document.querySelector('#yearly-view').hidden, false);
    assert.ok(document.querySelector(`#yearly-view [data-intention-id="${annualId}"]`));
    assert.equal(
      JSON.parse(local.getItem('dayline.v1')).days[yearKey].find((note) => note.id === annualId)
        .title,
      'A flexible year',
    );

    document.querySelector('#more-tab').click();
    assert.equal(document.querySelectorAll('[data-favorite-activity]').length, 7);
    document.querySelector('[data-favorite-activity="visualization"]').click();
    document.querySelector('[data-favorite-activity="breathing"]').click();
    assert.equal(document.querySelectorAll('.activity-quick-launch').length, 2);
    document.querySelector('[data-favorite-activity="inspiration"]').click();
    const pinnedLibrary = document.querySelector(
      '.activity-quick-launch[data-activity="inspiration"]',
    );
    assert.ok(pinnedLibrary);
    pinnedLibrary.click();
    assert.equal(document.querySelector('.inspiration-library').open, true);
    [...document.querySelectorAll('.inspiration-library button')]
      .find((b) => b.textContent === 'Close')
      .click();

    document.querySelector('#daily-tab').click();
    document.querySelector('.activity-quick-launch[data-activity="visualization"]').click();
    const quickVisualization = document.querySelector('.visualization-dialog');
    assert.equal(quickVisualization.open, true);
    assert.ok(quickVisualization.querySelector('.visualization-quote a'));
    quickVisualization.querySelector('.visualization-pin').click();
    const pinnedTitle = quickVisualization.querySelector('h3').textContent;
    [...quickVisualization.querySelectorAll('button')]
      .find((button) => button.textContent === 'Finish')
      .click();
    document.querySelector('.activity-quick-launch[data-activity="visualization"]').click();
    assert.equal(quickVisualization.querySelector('h3').textContent, pinnedTitle);
    [...quickVisualization.querySelectorAll('button')]
      .find((button) => button.textContent === 'Finish')
      .click();
    document.querySelector('.activity-quick-launch[data-activity="breathing"]').click();
    const breathingWindow = [...document.querySelectorAll('dialog')].find((dialog) => dialog.open);
    assert.match(breathingWindow.textContent, /Choose a two-minute rhythm/);
    [...breathingWindow.querySelectorAll('button')]
      .find((button) => button.textContent === 'Close')
      .click();

    document.querySelector('#daily-tab').click();
    const intervalForClick = JSON.parse(local.getItem('dayline.v1')).settings.interval;
    const preciseSlot = document.querySelector('#timeline .slot[data-minute="600"]');
    const preciseGutter = preciseSlot.querySelector('.slot-time');
    preciseGutter.getBoundingClientRect = () => ({ top: 100, height: 100 });
    const preciseClick = new window.Event('click', { bubbles: true, cancelable: true });
    for (const [key, value] of Object.entries({ clientY: 150, detail: 1, button: 0 }))
      Object.defineProperty(preciseClick, key, { value });
    preciseGutter.dispatchEvent(preciseClick);
    const preciseEditor = document.querySelector('#timeline .editor');
    const expectedMinute = 600 + Math.round(intervalForClick / 2);
    const expectedTime = `${String(Math.floor(expectedMinute / 60)).padStart(2, '0')}:${String(expectedMinute % 60).padStart(2, '0')}`;
    assert.equal(preciseEditor.querySelector('[aria-label="Note time"]').value, expectedTime);
    const preciseTitle = preciseEditor.querySelector('[aria-label="Note title"]');
    preciseTitle.value = 'Placed at a precise time';
    preciseTitle.dispatchEvent(new window.Event('input'));
    document.querySelector('#more-tab').click();
    assert.ok(
      JSON.parse(local.getItem('dayline.v1')).days[today].some(
        (note) => note.title === 'Placed at a precise time' && note.minute === expectedMinute,
      ),
    );

    // The real Yearly integration creates an all-day note, persists the cleared
    // draft atomically, exposes it in Daily and restores the draft with Undo.
    document.querySelector('#yearly-tab').click();
    [...document.querySelectorAll('.life-categories button')]
      .find((b) => b.textContent === 'Birthdays & anniversaries')
      .click();
    const lifeTitle = document.querySelector('.life-row [aria-label="Name or occasion"]');
    lifeTitle.value = 'Family celebration';
    lifeTitle.dispatchEvent(new window.Event('input'));
    assert.equal(document.querySelector('.life-row [aria-label="Name or occasion"]'), lifeTitle);
    const lifeDate = document.querySelector('.life-row [aria-label="Date"]');
    lifeDate.value = today;
    lifeDate.dispatchEvent(new window.Event('input'));
    const repeatChoice = document.querySelector('.life-defaults [aria-label="Repeat"]');
    repeatChoice.value = 'none';
    repeatChoice.dispatchEvent(new window.Event('change'));
    [...document.querySelectorAll('.life-group button')]
      .find((b) => b.textContent.startsWith('Add 1 item to calendar'))
      .click();
    const celebration = JSON.parse(local.getItem('dayline.v1')).days[today].find(
      (n) => n.title === 'Family celebration',
    );
    assert.equal(celebration.allDay, true);
    document.querySelector('#daily-tab').click();
    assert.ok(document.querySelector(`.all-day-slot [data-id="${celebration.id}"]`));
    document.querySelector('#undo').click();
    assert.ok(
      !JSON.parse(local.getItem('dayline.v1')).days[today].some((n) => n.id === celebration.id),
    );
    document.querySelector('#yearly-tab').click();
    assert.equal(
      document.querySelector('.life-row [aria-label="Name or occasion"]').value,
      'Family celebration',
    );

    // Daily Commitments starts a pinned practice without hijacking an existing session.
    document.querySelector('#daily-tab').click();
    document.querySelector('#launch-commitments').click();
    const habitWindow = document.querySelector('#commitments-panel');
    assert.ok(habitWindow.open);
    [...habitWindow.querySelectorAll('.commitment-suggestions button')]
      .find((b) => b.textContent === 'Read')
      .click();
    assert.equal(habitWindow.querySelector('[aria-label="Daily focus minutes"]').value, '30');
    habitWindow.querySelector('[aria-label="Daily focus minutes"]').value = '45';
    habitWindow.querySelector('[aria-label="Commitment break minutes"]').value = '7';
    habitWindow.querySelector('.commitment-category-picker [data-note-type="project"]').click();
    habitWindow.querySelector('.commitment-category-picker [data-note-type="personal"]').click();
    habitWindow
      .querySelector('form')
      .dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
    assert.equal(JSON.parse(local.getItem('dayline.commitment-state.v1')).items[0].title, 'Read');
    assert.equal(local.getItem('dayline.focus.v1'), null);
    const beforeFailedPractice = local.getItem('dayline.v1');
    const originalSetItem = local.setItem;
    local.setItem = (key, value) => {
      if (key === 'dayline.focus.v1') throw Error('Storage full');
      originalSetItem(key, value);
    };
    habitWindow.querySelector('.commitment-start').click();
    assert.equal(local.getItem('dayline.v1'), beforeFailedPractice);
    assert.equal(local.getItem('dayline.focus.v1'), null);
    local.setItem = originalSetItem;
    document.querySelector('#monthly-tab').click();
    document.querySelector('#launch-commitments').click();
    habitWindow.querySelector('.commitment-start').click();
    const practiceDraft = JSON.parse(local.getItem('dayline.focus.v1'));
    assert.equal(practiceDraft.practice.title, 'Read');
    assert.equal(practiceDraft.phase, 'prepare');
    assert.equal(practiceDraft.startedAt, null);
    assert.equal(practiceDraft.practice.minutes, 45);
    assert.equal(practiceDraft.timing.mode, 'timed');
    assert.equal(practiceDraft.timing.workMinutes, 45);
    assert.equal(practiceDraft.timing.breakMinutes, 7);
    assert.equal(document.querySelector('#daily-view').hidden, false);
    assert.ok(document.querySelector('.focus-window').open);

    const practiceNote = JSON.parse(local.getItem('dayline.v1')).days[today].find(
      (n) => n.id === practiceDraft.pages[0].noteId,
    );
    assert.equal(practiceNote.title, 'Read');
    assert.deepEqual(practiceNote.tags, ['project', 'personal']);
    assert.deepEqual(practiceDraft.practice.tags, ['project', 'personal']);
    assert.deepEqual(practiceDraft.flow.tags, ['project', 'personal']);
    const launchedAt = new Date(practiceDraft.launchedAt);
    assert.equal(practiceNote.minute, launchedAt.getHours() * 60 + launchedAt.getMinutes());
    assert.ok(document.querySelector(`#timeline .entry[data-id="${practiceNote.id}"]`));
    [...document.querySelector('.focus-window').querySelectorAll('button')]
      .find((b) => b.textContent === 'Commit')
      .click();
    await new Promise((resolve) => setTimeout(resolve, 1150));
    assert.equal(JSON.parse(local.getItem('dayline.focus.v1')).phase, 'active');
    assert.match(document.querySelector('.focus-window').textContent, /45-minute daily practice/);
    [...document.querySelector('.focus-window').querySelectorAll('button')]
      .find((b) => b.textContent === 'Minimize')
      .click();
    document.querySelector('#launch-commitments').click();
    const notesBeforeSecondStart = local.getItem('dayline.v1');
    habitWindow.querySelector('.commitment-start').click();
    assert.equal(JSON.parse(local.getItem('dayline.focus.v1')).id, practiceDraft.id);
    assert.equal(local.getItem('dayline.v1'), notesBeforeSecondStart);

    // Alternate presentations use the same records and restore the Schedule view.
    const activeFocus = document.querySelector('.focus-window');
    if (activeFocus.open)
      [...activeFocus.querySelectorAll('button')]
        .find((b) => b.textContent === 'Minimize')
        ?.click();
    document.querySelector('#daily-tab').click();
    assert.equal(document.querySelector('#daily-layout-toggle'), null);
    assert.equal(document.querySelector('#timeline').hidden, false);
    const dayNotes = JSON.parse(local.getItem('dayline.v1')).days[today].filter(
      (n) => !n.weekly && !n.yearly,
    );
    assert.equal(
      document.querySelectorAll('#daily-card-list .planner-note-card').length,
      dayNotes.length,
    );
    const practiceCard = [...document.querySelectorAll('#daily-card-list .planner-note-card')].find(
      (card) => card.dataset.cardKey.endsWith('/' + practiceNote.id),
    );
    practiceCard.querySelector('.list-note-title').click();
    const listTitle = document.querySelector('.planner-list-editor .note-title-input');
    assert.ok(listTitle);
    listTitle.value = 'Practice edited from List';
    listTitle.dispatchEvent(new window.Event('input', { bubbles: true }));
    [...document.querySelectorAll('.planner-list-editor button')]
      .find((button) => button.textContent === 'Done')
      .click();
    assert.equal(
      JSON.parse(local.getItem('dayline.v1')).days[today].find(
        (note) => note.id === practiceNote.id,
      ).title,
      'Practice edited from List',
    );
    [...document.querySelectorAll('#daily-card-list .planner-list-tools button')]
      .find((button) => button.textContent === '+ Add')
      .click();
    const newListTitle = document.querySelector('.planner-list-editor .note-title-input');
    newListTitle.value = 'New List note';
    newListTitle.dispatchEvent(new window.Event('input', { bubbles: true }));
    [...document.querySelectorAll('.planner-list-editor button')]
      .find((button) => button.textContent === 'Done')
      .click();
    assert.equal(document.querySelector('#timeline').hidden, false);
    const listAdded = JSON.parse(local.getItem('dayline.v1')).days[today].find(
      (note) => note.title === 'New List note',
    );
    assert.ok(listAdded);
    const addedCard = [...document.querySelectorAll('#daily-card-list .planner-note-card')].find(
      (card) => card.dataset.cardKey.endsWith('/' + listAdded.id),
    );
    [...addedCard.querySelectorAll('button')]
      .find((button) => button.textContent === 'Reschedule')
      .click();
    const tomorrowDate = new Date();
    tomorrowDate.setDate(tomorrowDate.getDate() + 1);
    const tomorrowKey = dayKey(tomorrowDate);
    document.querySelector('#move-date').value = tomorrowKey;
    document.querySelector('#move-time').value = '08:15';
    document.querySelector('#move-dialog').close('move');
    assert.equal(
      JSON.parse(local.getItem('dayline.v1')).days[tomorrowKey].find(
        (note) => note.id === listAdded.id,
      ).minute,
      495,
    );

    assert.equal(document.querySelector('#timeline').hidden, false);
    // Free notes use portable dated note records, survive normal Schedule saves,
    // and remain in their own Daily section.
    [...document.querySelectorAll('#daily-free-notes .planner-list-tools button')]
      .find((button) => button.textContent === '+ Add')
      .click();
    const freeTitle = document.querySelector('.planner-list-editor .note-title-input');
    freeTitle.value = 'Loose idea';
    freeTitle.dispatchEvent(new window.Event('input', { bubbles: true }));
    [...document.querySelectorAll('.planner-list-editor button')]
      .find((button) => button.textContent === 'Done')
      .click();
    const loose = JSON.parse(local.getItem('dayline.v1')).days[today].find(
      (note) => note.title === 'Loose idea',
    );
    assert.equal(loose.dailyFree, true);
    assert.equal(document.querySelector('#daily-list-heading').textContent, 'To Do');
    assert.equal(document.querySelector('#daily-free-heading').textContent, 'Journal');
    assert.ok(document.querySelector('.journal-compose .format-toolbar'));
    const customPanel = document.querySelector('[aria-label="Choose Daily custom panel"]');
    customPanel.value = 'summary';
    customPanel.dispatchEvent(new window.Event('change'));
    assert.match(document.querySelector('.daily-custom-content').textContent, /sessions/);
    assert.equal(local.getItem('dayline.daily-custom-panel.v1'), 'summary');
    customPanel.value = 'activities';
    customPanel.dispatchEvent(new window.Event('change'));
    assert.ok(document.querySelector('.daily-custom-content button'));
    customPanel.value = 'quote';
    customPanel.dispatchEvent(new window.Event('change'));
    assert.ok(document.querySelector('.daily-custom-content blockquote').textContent);

    const journalInput = document.querySelector('.journal-compose .rich-editor');
    journalInput.textContent = 'A thought written directly in Journal';
    journalInput.dispatchEvent(new window.Event('input', { bubbles: true }));
    document
      .querySelector('.journal-compose')
      .dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
    assert.ok(
      JSON.parse(local.getItem('dayline.v1')).days[today].some(
        (note) => note.dailyFree && note.text === 'A thought written directly in Journal',
      ),
    );
    const expandPanel = document.querySelector('#daily-free-section .panel-expand');
    expandPanel.click();
    assert.equal(expandPanel.getAttribute('aria-expanded'), 'true');
    assert.ok(document.querySelector('#daily-free-section[data-expanded]'));
    expandPanel.click();
    assert.equal(document.querySelector('.daily-page-section[data-expanded]'), null);

    assert.equal(document.querySelector('#timeline').textContent.includes('Loose idea'), false);
    assert.match(document.querySelector('#daily-free-notes').textContent, /Loose idea/);
    assert.equal(
      document.querySelector('#daily-card-list').textContent.includes('Loose idea'),
      false,
    );
    document.querySelector('#daily-card-list .list-complete').click();
    assert.equal(
      JSON.parse(local.getItem('dayline.v1')).days[today].find((note) => note.id === loose.id)
        .dailyFree,
      true,
    );

    document.querySelector('#monthly-tab').click();
    assert.equal(document.querySelectorAll('.current-week-day').length, 7);
    document.querySelector('[data-week-mode="free"]').click();
    assert.match(document.querySelector('.month-current-week').textContent, /Loose idea/);
    document.querySelector('[data-week-mode="tasks"]').click();
    assert.equal(
      document.querySelector('.month-current-week').textContent.includes('Loose idea'),
      false,
    );
    document.querySelector('[data-week-mode="schedule"]').click();
    document.querySelector('#monthly-view [data-layout-option="list"]').click();
    assert.ok(document.querySelector('#monthly-view .planner-list-view'));
    document.querySelector('#monthly-view [data-layout-option="schedule"]').click();
    assert.ok(document.querySelector('#monthly-view .month-week'));
    document.querySelector('#yearly-tab').click();
    document.querySelector('#yearly-view [data-layout-option="list"]').click();
    assert.ok(document.querySelector('#yearly-view .planner-list-view'));
    document.querySelector('#yearly-view [data-layout-option="schedule"]').click();
    assert.ok(document.querySelector('#yearly-view .yearly-quarter'));
    await new Promise((resolve) => setTimeout(resolve, 0));
    assert.deepEqual(network, []);
  } finally {
    for (const [name, descriptor] of previous) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else delete globalThis[name];
    }
  }
});
