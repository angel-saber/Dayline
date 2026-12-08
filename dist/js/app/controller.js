import { setupCustomDailyPanel } from '../features/daily/custom-panel.js?v=abd8c6e611a3';
import { setupDailyCardFit } from '../features/daily/card-fit.js?v=abd8c6e611a3';
import { dayOverview } from '../features/daily/overview.js?v=abd8c6e611a3';
import { setupNoteSearch } from '../features/search/controller.js?v=abd8c6e611a3';
import { readLayout } from '../features/lists/preferences.js?v=abd8c6e611a3';
import { listItems, reorderList, saveOrder } from '../features/lists/model.js?v=abd8c6e611a3';
import { cardList } from '../features/lists/view.js?v=abd8c6e611a3';
import { activatePracticeNote } from '../features/commitments/planned-note.js?v=abd8c6e611a3';
import { writeCommitmentAccount } from '../features/commitments/account-state.js?v=abd8c6e611a3';
import {
  readAwakeHours,
  setupAwakeHours,
} from '../features/settings/awake-hours.js?v=abd8c6e611a3';
import {
  orderDailySlots,
  readNightOrder,
  setupNightOrder,
} from '../features/daily/night-order.js?v=abd8c6e611a3';
import { setupTimingSettings } from '../features/focus/timing-view.js?v=abd8c6e611a3';
import { setupCommitments } from '../features/commitments/controller.js?v=abd8c6e611a3';
import { setupDayAdjust } from '../features/day-adjust/view.js?v=abd8c6e611a3';
import { applySchedule } from '../features/day-adjust/model.js?v=abd8c6e611a3';
import { bindIntervalLayout } from '../features/daily/timeline-layout.js?v=abd8c6e611a3';
import { writeLife, scheduleLife } from '../features/yearly/life/model.js?v=abd8c6e611a3';
import { bindPreciseTime } from '../features/daily/precise-time.js?v=abd8c6e611a3';
import { setupActivityFavorites } from '../features/activity-favorites/controller.js?v=abd8c6e611a3';
import { setupYearly } from '../features/yearly/view.js?v=abd8c6e611a3';
import {
  writeYearly,
  planNextStep,
  carryIntentions,
} from '../features/yearly/model.js?v=abd8c6e611a3';
import {
  setupSummarySettings,
  SUMMARY_PREFERENCES_EVENT,
} from '../features/summaries/preferences.js?v=abd8c6e611a3';
import { summarySource, summarizePeriod } from '../features/summaries/model.js?v=abd8c6e611a3';
import { createPeriodSummary } from '../features/summaries/view.js?v=abd8c6e611a3';
import {
  changeRepeatNotes,
  rescheduleRepeatNotes,
} from '../features/repeating/series.js?v=abd8c6e611a3';
import { chooseRepeatScope } from '../features/repeating/scope.js?v=abd8c6e611a3';
import { createRepeatCycle } from '../features/repeating/model.js?v=abd8c6e611a3';
import { openRepeatCycle } from '../features/repeating/view.js?v=abd8c6e611a3';
import { setupVisualizations } from '../features/visualization/controller.js?v=abd8c6e611a3';
import { validateDay } from '../features/accounts/sync.js?v=abd8c6e611a3';
import { canKeepEditor } from '../features/notes/editor-sync.js?v=abd8c6e611a3';
import { setupInspiration } from '../features/inspiration/view.js?v=abd8c6e611a3';
import { storyNote } from '../features/inspiration/model.js?v=abd8c6e611a3';
import { setupShortcuts } from '../features/shortcuts/controller.js?v=abd8c6e611a3';
import { duplicateNote as copyNote } from '../features/notes/duplicate.js?v=abd8c6e611a3';
import { setupFocusAudio } from '../features/focus-audio/controller.js?v=abd8c6e611a3';
import { setupPersonalityEffects } from '../personalities/effects.js?v=abd8c6e611a3';
import { node } from '../shared/dom.js?v=abd8c6e611a3';
import { setupBackups } from '../features/settings/backups.js?v=abd8c6e611a3';
import { setupSettings } from '../features/settings/controller.js?v=abd8c6e611a3';
import { renderNoteLines } from '../features/notes/render.js?v=abd8c6e611a3';
import { rescheduleNote } from '../features/daily/reschedule.js?v=abd8c6e611a3';
import { changeWeekly } from '../features/monthly/weekly-model.js?v=abd8c6e611a3';
import {
  availableHours,
  dailySlotVisible,
} from '../features/settings/available-hours.js?v=abd8c6e611a3';
import {
  attachmentList,
  bindFileDrop,
} from '../features/attachments/attachments.js?v=abd8c6e611a3';
import { setupTagSettings } from '../features/notes/tag-settings.js?v=abd8c6e611a3';
import { setupBulk } from '../features/bulk/view.js?v=abd8c6e611a3';
import { bulkChange } from '../features/bulk/model.js?v=abd8c6e611a3';
import { openShareNote } from '../features/sharing/share-note.js?v=abd8c6e611a3';
import {
  tagBadges,
  categoryOptions,
  collectTagSettings,
} from '../features/notes/note-types.js?v=abd8c6e611a3';
import {
  setupActivities,
  renderGuidedReports,
} from '../features/activities/view.js?v=abd8c6e611a3';
import { attachGuidedPlan } from '../features/activities/model.js?v=abd8c6e611a3';
import { setupWelcome } from '../features/onboarding/welcome.js?v=abd8c6e611a3';
import { voice, personality, applyPersonality } from '../personalities/index.js?v=abd8c6e611a3';
import { setupFocus } from '../features/focus/controller.js?v=abd8c6e611a3';
import { renderFocusReports } from '../features/focus/reports.js?v=abd8c6e611a3';
import {
  findFocusNote,
  extendFocusNote,
  attachFocusReport,
} from '../features/focus/model.js?v=abd8c6e611a3';
import { setupMonthly } from '../features/monthly/view.js?v=abd8c6e611a3';
import { moveToDay, quickNotes } from '../features/monthly/model.js?v=abd8c6e611a3';
import {
  dayKey,
  parseDay,
  offsetDay,
  dailyGroups,
  dailySlotKey,
  untimedLabel,
  dropEntry,
  timeLabel,
} from '../shared/schedule.js?v=abd8c6e611a3';
import { load, save } from '../shared/storage.js?v=abd8c6e611a3';
import { attachGestures } from '../features/daily/gestures.js?v=abd8c6e611a3';
import { Reminders, resolveReminder } from '../features/reminders/reminders.js?v=abd8c6e611a3';
import { setupAccounts } from '../features/accounts/accounts.js?v=abd8c6e611a3';
import { dailyQuote } from '../personalities/quotes.js?v=abd8c6e611a3';
import { createNoteEditor } from '../features/notes/note-editor.js?v=abd8c6e611a3';
import { noteTasks } from '../features/notes/formatting/tasks.js?v=abd8c6e611a3';
const $ = (s) => document.querySelector(s);
let monthly = null;
let yearly = null;
let dailyPeriodSummary = null;
let expandedDay = null;
let state,
  readFailed = false,
  selected = dayKey(),
  view = 'daily',
  undo = null,
  editor = null,
  moveId = null,
  accounts = null,
  bulk = null,
  tagSettings = null,
  settingsPanel = null,
  dayAdjust = null,
  commitments = null,
  customDailyPanel = null;
try {
  state = load();
} catch {
  readFailed = true;
  state = {
    version: 1,
    days: {},
    settings: { interval: 60, clock: '12', notifications: false, sound: false },
  };
}
const announce = (text) => {
  $('#announcer').textContent = text;
};
function toast(text, withUndo = false) {
  $('#toast-text').textContent = text;
  $('#undo').hidden = !withUndo;
  $('#toast').hidden = false;
  announce(text);
}
function persist() {
  if (readFailed) {
    $('#save-status').textContent = '● Saving paused';
    toast(
      'Stored data could not be read. Export a recovery copy or restore a valid backup before saving.',
    );
    return false;
  }
  try {
    const tags = collectTagSettings(state.settings.tags, state.days);
    if (state.settings.tags || tags.custom.length) state.settings.tags = tags;
    if (accounts) accounts.persist(state);
    else save(state);
    if (!accounts?.isSignedIn()) $('#save-status').textContent = '● Saved on this device';
    window.dispatchEvent(new Event('dayline:notes-changed'));
    return true;
  } catch {
    $('#save-status').textContent = '● Not saved';
    toast(
      'Your browser could not save this change. Download a backup in Settings to keep your notes.',
    );
    return false;
  }
}
setupPersonalityEffects();
function entries() {
  return (state.days[selected] || []).filter(
    (note) => !note.weekly && !note.yearly && !note.dailyFree,
  );
}
function commit(next, message) {
  undo = { date: selected, entries: structuredClone(state.days[selected] || []) };
  state.days[selected] = [
    ...(state.days[selected] || []).filter((note) => note.weekly || note.yearly || note.dailyFree),
    ...next,
  ];
  const saved = persist();
  renderTimeline();
  toast(message, true);
  return saved;
}
function duplicate(date, id) {
  flushEditor();
  const before = state.days[date] || [];
  try {
    const result = copyNote(before, id);
    state.days[date] = result.notes;
    if (!persist()) {
      state.days[date] = before;
      return false;
    }
    undo = { days: { [date]: structuredClone(before) } };
    renderTimeline();
    if (view === 'monthly') monthly.render();
    toast('Note duplicated. Completion and reports start fresh.', true);
    return result.id;
  } catch (error) {
    toast(error.message);
    return false;
  }
}
function complete(id, desired) {
  return completeNoteAt(selected, id, desired);
}
function completeNoteAt(date, id, desired) {
  const before = state.days;
  const entry = (before[date] || []).find((note) => note.id === id);
  if (!entry) return false;
  const done = desired === undefined ? !entry.done : !!desired;
  if (!!entry.done === done) return true;
  state.days = { ...before, [date]: before[date].map((note) => note.id === id ? { ...note, done } : note) };
  if (!persist()) {
    state.days = before;
    return false;
  }
  undo = { days: before };
  refreshPlanner();
  toast(done ? 'A little progress. Note completed.' : 'Note reopened', true);
  if (done) window.dispatchEvent(new CustomEvent('dayline:effect', { detail: { kind: 'complete' } }));
  return true;
}
function deleteNoteAt(date, id, scope = null) {
  const entry = (state.days[date] || []).find((note) => note.id === id);
  if (!entry) return false;
  if (entry.repeat && !scope) {
    chooseRepeatScope('Delete', (choice) => deleteNoteAt(date, id, choice));
    return true;
  }
  const before = state.days;
  const result = changeRepeatNotes(before, date, id, { kind: 'delete' }, scope || 'one');
  state.days = result.days;
  if (!persist()) {
    state.days = before;
    return false;
  }
  undo = { days: result.previous };
  if (view === 'monthly') monthly.render();
  else if (view === 'daily') renderTimeline();
  toast(result.count > 1 ? `${result.count} repeat notes deleted.` : 'Note deleted.', true);
  return true;
}
function moveWithinDay(date, id, minute, targetId = null, scope = null, exact = false) {
  const previous = state.days[date] || [];
  const entry = previous.find((note) => note.id === id && !note.weekly && !note.yearly);
  if (!entry) return false;
  if (entry.repeat && !scope) {
    chooseRepeatScope('Reschedule', (choice) =>
      moveWithinDay(date, id, minute, targetId, choice, exact),
    );
    return true;
  }
  const daily = previous.filter((note) => !note.weekly && !note.yearly);
  const moved = dropEntry(
    daily,
    id,
    minute,
    state.settings.interval,
    scope === 'following' ? null : targetId,
    exact,
  );
  if (moved === daily) return true;
  const before = state.days;
  const series =
    entry.repeat && scope === 'following'
      ? changeRepeatNotes(
          before,
          date,
          id,
          {
            kind: 'edit',
            values: {
              minute: moved.find((note) => note.id === id).minute,
              ...(moved.find((n) => n.id === id).allDay !== undefined
                ? {
                    allDay: moved.find((n) => n.id === id).allDay,
                    remind: moved.find((n) => n.id === id).remind,
                    dayPeriod: moved.find((n) => n.id === id).dayPeriod,
                  }
                : {}),
            },
          },
          'following',
        )
      : null;
  state.days = series?.days || {
    ...before,
    [date]: [...previous.filter((note) => note.weekly || note.yearly), ...moved],
  };
  if (!persist()) {
    state.days = before;
    return false;
  }
  undo = { days: series?.previous || { [date]: structuredClone(previous) } };
  if (view === 'monthly') monthly.render();
  else if (view === 'daily') renderTimeline();
  toast('Note schedule updated.', true);
  return true;
}
function remove(id) {
  deleteNoteAt(selected, id);
}
const reminders = new Reminders(
  () =>
    accounts?.isLoginVisible()
      ? { ...state, settings: { ...state.settings, notifications: false } }
      : state,
  (e) => toast(`It’s time · ${e.title || e.text}`),
  toast,
  openReminder,
  notificationStatus,
);
const readyReminderAudio = () => {
  if (state.settings.sound && !reminders.audioReady) reminders.unlockAudio().catch(() => {});
};
// Retry after later interactions too: audio may be suspended after switching tabs.
document.addEventListener('click', readyReminderAudio);
document.addEventListener('keydown', readyReminderAudio);
function button(text, label, fn, className = '') {
  const b = node('button', className, text);
  b.type = 'button';
  b.setAttribute('aria-label', label);
  b.addEventListener('click', fn);
  return b;
}
function renderHeader() {
  renderDailyQuote();
  const d = parseDay(selected),
    today = dayKey(),
    isToday = selected === today;
  $('#relative-day').textContent = isToday
    ? voice('daily.headingToday')
    : selected === offsetDay(today, -1)
      ? voice('daily.headingPast')
      : selected === offsetDay(today, 1)
        ? voice('daily.headingFuture')
        : voice('daily.headingOther');
  $('#day-heading').textContent = `${d.toLocaleDateString(undefined, { weekday: 'long' })}, `;
  $('#day-heading').append(
    node(
      'span',
      'date-number',
      d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    ),
  );
  $('#footer-date').textContent = d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  $('#date-picker').value = selected;
  $('#previous-label').textContent = isToday ? 'Yesterday' : 'Previous day';
  $('#next-label').textContent = isToday ? 'Tomorrow' : 'Next day';
  $('#interval-shortcut').firstChild.textContent =
    `${state.settings.interval % 60 === 0 ? `${state.settings.interval / 60}-hour` : `${state.settings.interval}-minute`} intervals `;
  $('#jump-now').hidden = !isToday;
}
function renderDailyQuote() {
  const quote = dailyQuote(new Date(), personality());
  if ($('#daily-quote').textContent !== quote) $('#daily-quote').textContent = quote;
}
function refreshDailyPeriodSummary() {
  const host = $('#daily-period-summary');
  if (!host) return;
  if (!dailyPeriodSummary) {
    dailyPeriodSummary = createPeriodSummary('Day');
    host.append(dailyPeriodSummary.element);
  }
  dailyPeriodSummary.update(summarizePeriod(summarySource(state.days), selected, selected));
}
window.addEventListener('dayline:notes-changed', refreshDailyPeriodSummary);
window.addEventListener(SUMMARY_PREFERENCES_EVENT, refreshDailyPeriodSummary);
function renderSummary() {
  refreshDailyPeriodSummary();
  const list = entries(),
    done = list.filter((e) => e.done).length;
  $('#summary').textContent = list.length
    ? `${done} of ${list.length} ${list.length === 1 ? 'note' : 'notes'} completed`
    : voice('daily.emptySummary');
  $('#progress').style.width = `${list.length ? (done / list.length) * 100 : 0}%`;
}
let clearIntervalLayout = () => {};

function repaintListView() {
  if (view === 'daily') renderTimeline();
  else if (view === 'monthly') monthly?.render();
  else if (view === 'yearly') yearly?.render();
}
function saveListDays(next, before, message) {
  state.days = next;
  if (!persist()) {
    state.days = before;
    return false;
  }
  undo = { days: before };
  repaintListView();
  toast(message, true);
  return true;
}
function patchListNote(item, values) {
  const current = state.days[item.date]?.find((note) => note.id === item.entry.id);
  if (!current || JSON.stringify(current) !== JSON.stringify(item.entry)) {
    toast('This note changed. Reopen it to keep the latest version.');
    return false;
  }
  const before = state.days;
  return saveListDays(
    {
      ...before,
      [item.date]: before[item.date].map((note) =>
        note.id === current.id ? { ...note, ...values } : note,
      ),
    },
    before,
    'Note updated.',
  );
}
function dropScheduleNote(source, entry, target, minute, scope = null) {
  if (source === target) return moveWithinDay(source, entry.id, minute, null, scope, true);
  const current = state.days[source]?.find((note) => note.id === entry.id);
  if (!current) return;
  if (current.repeat && !scope) {
    chooseRepeatScope('Reschedule', (choice) => dropScheduleNote(source, entry, target, minute, choice));
    return;
  }
  try {
    const before = state.days;
    const time = String(Math.floor(Math.max(0, minute) / 60)).padStart(2, '0') + ':' + String(Math.max(0, minute) % 60).padStart(2, '0');
    const series = current.repeat ? rescheduleRepeatNotes(before, source, entry.id, target, time, scope) : null;
    let next = series?.days || (minute < 0 ? moveToDay(before, source, entry.id, target) : rescheduleNote(before, source, entry.id, target, time));
    if (minute < 0) {
      if (current.repeat && scope === 'following') {
        toast('Use the repeat editor to move the entire series to Anytime.');
        return;
      }
      next = { ...next, [target]: next[target].map((note) => note.id === entry.id ? { ...note, allDay: true, dayPeriod: 'anytime', remind: false } : note) };
    }
    return saveListDays(next, before, 'Note rescheduled.');
  } catch (error) {
    toast(error.message);
  }
}
function listActions() {
  return {
    setDone(item, done) {
      if (item && item.entry.done !== done) patchListNote(item, { done });
    },
    duplicate: (item) => duplicate(item.date, item.entry.id),
    selection: (item) =>
      bulk?.active && !item.entry.yearly ? bulk.checkbox(item.date, item.entry) : null,
    complete(item) {
      if (item) patchListNote(item, { done: !item.entry.done });
    },
    remove(item) {
      if (!item) return;
      deleteNoteAt(item.date, item.entry.id);
      if (view === 'yearly') yearly.render();
    },
    checkTask(item, start) {
      patchListNote(item, {
        task: false,
        tasks: noteTasks(item.entry).map((task) =>
          task.start === start ? { ...task, done: !task.done } : task,
        ),
      });
    },
    reorder(mode, items, source, target, after) {
      try {
        const before = state.days;
        const saved = saveListDays(
          reorderList(before, items, mode, source, target, after),
          before,
          'List order saved. Scheduled times are unchanged.',
        );
        if (saved)
          [...document.querySelectorAll(`#${mode}-view [data-card-key]`)]
            .find((row) => row.dataset.cardKey === source)
            ?.querySelector('.list-reorder')
            ?.focus({ preventScroll: true });
      } catch (error) {
        toast(error.message);
      }
    },
    resetOrder(mode, items) {
      try {
        const before = state.days;
        saveListDays(saveOrder(before, items, mode, true), before, 'Date order restored.');
      } catch (error) {
        toast(error.message);
      }
    },
    dropSchedule: dropScheduleNote,
    edit: openListNote,
    reschedule(item) {
      openMove(item.entry.id, null, item.date);
    },
  };
}
function openListNote(item, scope = null, create = false) {
  const current =
    state.days[item.date]?.find((note) => note.id === item.entry.id) ||
    (create ? item.entry : null);
  if (!current) return;
  if (current.repeat && !scope) {
    chooseRepeatScope('Edit', (choice) => openListNote(item, choice));
    return;
  }
  const dialog = node('dialog', 'planner-list-editor'),
    heading = node('h2', '', 'Edit note');
  // Account sync normalizes note fields and their insertion order.
  const noteVersion = (note) => (note ? JSON.stringify(validateDay(item.date, [note])[0]) : null);
  const owner = accounts?.accountId() || null;
  const sameAccount = () => (accounts?.accountId() || null) === owner;
  const saveStatus = node('p', 'field-hint');
  saveStatus.setAttribute('role', 'status');
  const recovery = node('div', 'inline');
  recovery.hidden = true;
  let failedDraft = null;
  let expected = create ? null : current,
    noteEditor,
    closed = false;
  function close() {
    if (closed) return;
    noteEditor?.flush();
    if (failedDraft) {
      if (!dialog.open) dialog.showModal();
      return;
    }
    finish();
  }
  function finish() {
    if (closed) return;
    closed = true;
    noteEditor?.destroy();
    window.removeEventListener('dayline:account', close);
    dialog.close();
    dialog.remove();
    repaintListView();
  }
  function showFailure(values, message) {
    failedDraft = values;
    saveStatus.textContent = message;
    recovery.hidden = false;
    saveCopy.hidden = !sameAccount();
    return false;
  }
  const saveCopy = node('button', 'secondary', 'Save draft as a new note');
  saveCopy.type = 'button';
  saveCopy.addEventListener('click', () => {
    noteEditor.flush();
    if (!failedDraft || !sameAccount()) return;
    const before = state.days;
    const note = {
      ...failedDraft,
      ...(current.dailyFree ? { dailyFree: true } : {}),
      id: crypto.randomUUID(),
      done: false,
      task: false,
      ...(current.weekly ? { weekly: true, minute: 0 } : {}),
    };
    state.days = {
      ...before,
      [item.date]: [...(before[item.date] || []), note].sort((a, b) => a.minute - b.minute),
    };
    if (!persist()) {
      state.days = before;
      return;
    }
    undo = null;
    toast('Draft saved as a new note.');
    finish();
  });
  const discard = node('button', 'secondary', 'Discard unsaved draft');
  discard.type = 'button';
  discard.addEventListener('click', finish);
  recovery.append(saveCopy, discard);
  noteEditor = createNoteEditor({
    entry: current,
    categories: categoryOptions(state.days, state.settings.tags),
    minute: current.minute,
    undated: !!current.weekly,
    label: 'Edit list note',
    onChange(values) {
      const latest = state.days[item.date]?.find((note) => note.id === current.id);
      if (!sameAccount()) {
        return showFailure(values, 'Switch back to the original account to save this draft.');
      }
      if (noteVersion(latest) !== noteVersion(expected)) {
        return showFailure(
          values,
          'This note changed elsewhere. Your draft is still open. Save it as a new note to keep both versions.',
        );
      }
      if (!latest && !values.title.trim() && !values.text.trim() && !values.attachments?.length)
        return true;
      const before = state.days;
      const next = latest?.repeat
        ? changeRepeatNotes(
            before,
            item.date,
            current.id,
            { kind: 'edit', values: { ...values, task: false } },
            scope || 'one',
          ).days
        : {
            ...before,
            [item.date]: (latest ? before[item.date] : [...(before[item.date] || []), current])
              .map((note) =>
                note.id === current.id
                  ? {
                      ...note,
                      ...values,
                      ...(current.weekly ? { weekly: true, minute: 0 } : {}),
                      task: false,
                    }
                  : note,
              )
              .sort((a, b) => a.minute - b.minute),
          };
      state.days = next;
      if (!persist()) {
        state.days = before;
        return showFailure(values, 'Saving failed. Your draft is still open.');
      }
      failedDraft = null;
      recovery.hidden = true;
      saveStatus.textContent = '';
      expected = state.days[item.date].find((note) => note.id === current.id);
      undo = null;
      return true;
    },
    onDone: close,
  });
  dialog.append(heading, saveStatus, recovery, noteEditor.element);
  document.body.append(dialog);
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    close();
  });
  dialog.addEventListener('close', close);
  window.addEventListener('dayline:account', close);
  dialog.showModal();
  noteEditor.focus();
}
const journalDrafts = new Map();
let journalWriter = null;
let journalCompose = null;
let journalList = null;
let journalKey = null;
function renderDailyList() {
  function section(host, free) {
    host.replaceChildren(
      cardList({
        items: listItems(state.days, 'daily', selected).filter(
          ({ entry }) => !!entry.dailyFree === free,
        ),
        view: 'daily',
        compact: true,
        clock: state.settings.clock,
        actions: listActions(),
        onEdit: openListNote,
        onReschedule: (item) => openMove(item.entry.id, null, item.date),
        onAdd: () => {
          const now = new Date();
          const minute = selected === dayKey() ? now.getHours() * 60 + now.getMinutes() : 0;
          openListNote(
            {
              date: selected,
              entry: {
                id: crypto.randomUUID(),
                title: '',
                text: '',
                minute,
                done: false,
                ...(free ? { dailyFree: true, allDay: true, task: false } : {}),
              },
            },
            null,
            true,
          );
        },
      }),
    );
  }
  section($('#daily-card-list'), false);
  const journal = $('#daily-free-notes');
  const date = selected;
  const owner = accounts?.accountId() || 'guest';
  const key = owner + '/' + date;
  if (journalKey === key && journalCompose?.parentElement === journal && journalList?.parentElement === journal) {
    section(journalList, true);
    return;
  }
  journalWriter?.flush();
  journalWriter?.destroy();
  journalKey = key;
  journalList = node('div');
  section(journalList, true);
  const compose = node('form', 'journal-compose');
  const draft = journalDrafts.get(key);
  const initial = typeof draft === 'string' ? { text: draft } : draft || { text: '' };
  journalWriter = createNoteEditor({
    entry: { ...initial, allDay: true, task: false },
    label: 'Write a journal entry',
    undated: true,
    inline: true,
    categories: categoryOptions(state.days, state.settings.tags),
    onChange(values) {
      journalDrafts.set(key, structuredClone(values));
      return true;
    },
    onDone() {},
  });
  const save = node('button', 'primary', 'Save entry');
  const status = node('p', 'field-hint');
  status.setAttribute('role', 'status');
  compose.append(journalWriter.element, save, status);
  compose.addEventListener('submit', (event) => {
    event.preventDefault();
    journalWriter.flush();
    const values = journalDrafts.get(key) || initial;
    if (!values.text?.trim() && !values.title?.trim() && !values.attachments?.length) {
      journalWriter.focus();
      return;
    }
    if ((accounts?.accountId() || 'guest') !== owner) return;
    const before = state.days;
    const now = new Date();
    const entry = {
      ...values,
      id: crypto.randomUUID(),
      minute: now.getHours() * 60 + now.getMinutes(),
      allDay: true,
      dailyFree: true,
      done: false,
      task: false,
    };
    state.days = { ...before, [date]: [...(before[date] || []), entry] };
    if (!persist()) {
      state.days = before;
      status.textContent = 'Could not save. Your writing is still here.';
      return;
    }
    journalWriter.destroy();
    journalWriter = null;
    journalDrafts.delete(key);
    journalKey = null;
    undo = { days: { [date]: structuredClone(before[date] || []) } };
    renderDailyList();
    toast('Journal entry saved.', true);
  });
  journalCompose = compose;
  journal.replaceChildren(compose, journalList);
}
let scheduleDayShown = null;
function renderTimeline() {
  clearIntervalLayout();
  dayAdjust?.render();
  $('#daily-select-controls').replaceChildren(...(bulk ? [bulk.controls()] : []));
  $('#timeline').dataset.selecting = String(!!bulk?.active);
  editor?.destroy();
  editor = null;
  renderHeader();
  let nightNotice = $('#daily-night-order-notice');
  if (!nightNotice) {
    nightNotice = node('p', 'field-hint');
    nightNotice.id = 'daily-night-order-notice';
    $('#daily-quote').after(nightNotice);
  }
  const nightOrder = readNightOrder();
  nightNotice.hidden = !nightOrder.enabled;
  nightNotice.textContent =
    'Night-first timetable · intervals of the same calendar date, starting around ' +
    timeLabel(nightOrder.start, state.settings.clock);
  renderSummary();
  const now = new Date(),
    minuteNow = now.getHours() * 60 + now.getMinutes(),
    isToday = selected === dayKey(),
    fragment = document.createDocumentFragment();
  const hours = availableHours(state.settings),
    allSlots = orderDailySlots(dailyGroups(entries(), state.settings.interval), readNightOrder()),
    hiddenSlots = allSlots.filter(
      (slot) => !slot.allDay && !dailySlotVisible(slot.minute, state.settings.interval, hours),
    );
  let hoursControls = $('#daily-hours-controls');
  if (!hoursControls) {
    hoursControls = node('div', 'daily-hours-controls');
    hoursControls.id = 'daily-hours-controls';
    $('#daily-select-controls').after(hoursControls);
  }
  hoursControls.replaceChildren();
  hoursControls.hidden = !hiddenSlots.length;
  if (hiddenSlots.length) {
    const expanded = expandedDay === selected,
      hiddenNotes = hiddenSlots.reduce((sum, slot) => sum + slot.entries.length, 0);
    hoursControls.append(
      node(
        'span',
        'field-hint',
        expanded
          ? 'Full day shown.'
          : `${hiddenSlots.length} intervals${hiddenNotes ? ` (${hiddenNotes} ${hiddenNotes === 1 ? 'note' : 'notes'})` : ''} hidden by your Daily settings.`,
      ),
      button(
        expanded ? 'Use hidden-hours settings' : 'Show full day',
        expanded ? 'Restore hidden-hour preferences' : 'Show all time intervals for this day',
        () => {
          flushEditor();
          expandedDay = expanded ? null : selected;
          renderTimeline();
        },
        'secondary',
      ),
    );
  }
  for (const slot of allSlots.filter(
    (slot) =>
      slot.allDay ||
      expandedDay === selected ||
      dailySlotVisible(slot.minute, state.settings.interval, hours),
  )) {
    const row = node('section', 'slot');
    row.dataset.minute = dailySlotKey(slot, state.settings.interval);
    row.setAttribute('aria-label', timeLabel(slot.minute, state.settings.clock));
    const time = node('button', 'slot-time');
    time.type = 'button';
    time.setAttribute(
      'aria-label',
      'Add a note in the ' + timeLabel(slot.minute, state.settings.clock) + ' interval',
    );
    time.title =
      'Click between the start and end times to choose a precise note time. Keyboard activation starts at the beginning of the interval.';
    time.append(node('span', 'slot-start', timeLabel(slot.minute, state.settings.clock)));
    time.append(
      node(
        'span',
        'end-time',
        `– ${timeLabel(Math.min(1440, slot.minute + state.settings.interval), state.settings.clock)}`,
      ),
    );
    if (isToday && slot.minute <= minuteNow && minuteNow < slot.minute + state.settings.interval) {
      row.classList.add('current');
      time.append(node('span', 'now-badge', 'NOW'));
    }
    if (slot.allDay) {
      time.replaceChildren(node('span', '', untimedLabel(slot)));
      time.disabled = true;
      time.title = 'Date-only reminders';
      row.classList.add('all-day-slot');
      row.classList.remove('current');
      row.setAttribute('aria-label', untimedLabel(slot) + ' notes');
    }
    const notes = node('div', 'slot-notes');
    const precise = slot.allDay
      ? null
      : bindPreciseTime({
          row,
          time,
          notes,
          start: slot.minute,
          interval: state.settings.interval,
          clock: state.settings.clock,
          isSelecting: () => !!bulk?.active,
          onAdd: (minute) => openEditor(notes, minute),
        });
    for (const e of slot.entries) {
      const card = node('article', `entry${e.done ? ' done' : ''}`);
      card.dataset.id = e.id;
      card.dataset.minute = e.minute;
      const pick = bulk?.checkbox(selected, e);
      if (pick) card.append(pick);
      card.classList.toggle('bulk-selected', !!bulk?.isSelected(selected, e.id));
      const content = node('div', 'note-content'),
        body = node('div', 'note-body'),
        header = node('div', 'note-header'),
        heading = node('div', 'note-heading');
      const badge = tagBadges(e);
      if (badge) heading.append(badge);
      heading.append(
        button(
          e.allDay ? untimedLabel(e) : timeLabel(e.minute, state.settings.clock),
          'Edit note time: ' +
            (e.allDay ? untimedLabel(e) : timeLabel(e.minute, state.settings.clock)),
          () => openEditor(notes, slot.minute, e, true),
          'note-specific-time',
        ),
      );
      if (e.title?.trim())
        heading.append(
          button(
            e.title,
            `Edit note title: ${e.title}`,
            () => openEditor(notes, slot.minute, e),
            'daily-note-title',
          ),
        );
      if (e.yearlySource)
        heading.append(
          button(
            'Yearly intention',
            'Return to the Yearly intention',
            () => {
              switchView('yearly');
              yearly.show(e.yearlySource);
            },
            'note-yearly-link',
          ),
        );
      header.append(heading);
      const detail = node('details', 'schedule-note-details');
      detail.append(node('summary', '', 'Details'), body);
      content.append(header, detail);
      renderNoteLines(
        body,
        e.text,
        e.format,
        noteTasks(e),
        (start) => {
          const tasks = noteTasks(e).map((t) => (t.start === start ? { ...t, done: !t.done } : t));
          const saved = commit(
            entries().map((item) => (item.id === e.id ? { ...item, tasks, task: false } : item)),
            'Task updated',
          );
          if (saved && tasks.find((task) => task.start === start)?.done)
            window.dispatchEvent(
              new CustomEvent('dayline:effect', { detail: { kind: 'complete' } }),
            );
        },
        () => openEditor(notes, slot.minute, e),
        e.bullets,
        e.indents,
      );
      renderFocusReports(detail, e.focusReports);
      renderGuidedReports(detail, e.guidedActivities);
      detail.append(attachmentList(e.attachments));
      bindFileDrop(card, (files) => openEditor(notes, slot.minute, e)?.attachFiles(files));
      card.append(content);
      const tools = node('div', 'entry-tools');
      tools.append(
        button(
          'Share',
          `Share note: ${e.title || e.text.split('\n')[0] || 'Untitled note'}`,
          () => openShareNote(e, selected, state.settings.clock),
          'share-note',
        ),
        button('Duplicate', 'Duplicate note', () => duplicate(selected, e.id), 'duplicate-note'),
        button('Repeat', 'Repeat note', () => beginRepeat(selected, e.id), 'repeat-note'),
        button(
          'Reschedule',
          'Reschedule note to another date or time',
          () => openMove(e.id),
          'move-note',
        ),
        button('×', 'Delete note', () => remove(e.id), 'delete-note'),
      );
      const handle = node('span', 'drag-handle', '⠿');
      handle.tabIndex = 0;
      handle.setAttribute('role', 'button');
      handle.setAttribute('aria-label', 'Hold and drag to move, or press Enter to choose a time');
      handle.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openMove(e.id);
        }
      });
      tools.append(handle);
      const menu = node('details', 'schedule-card-menu');
      menu.append(node('summary', '', '⋯'), tools);
      header.append(menu);
      notes.append(card);
    }
    if (!slot.entries.length)
      notes.append(
        button(
          '',
          'Add a note at ' + timeLabel(slot.minute, state.settings.clock),
          precise.add,
          'empty-add',
        ),
      );
    else if (!slot.allDay)
      notes.append(
        button(
          '+ Add note',
          'Add another note in the ' + timeLabel(slot.minute, state.settings.clock) + ' interval',
          () => openEditor(notes, slot.minute),
          'slot-add',
        ),
      );
    row.append(time, notes);
    fragment.append(row);
  }
  $('#timeline').replaceChildren(fragment);
  let overview = $('#day-overview-host');
  if (!overview) {
    overview = node('div');
    overview.id = 'day-overview-host';
    $('#timeline').before(overview);
  }
  overview.replaceChildren(
    dayOverview({
      notes: entries(),
      date: selected,
      reserveUntimed: true,
      onDrop: (entry, target, minute) => dropScheduleNote(selected, entry, target, minute),
      clock: state.settings.clock,
      isToday,
      minuteNow,
      open: (entry) => openListNote({ date: selected, entry }),
      setCompletion: (entry, done) => complete(entry.id, done),
      remove: (entry) => deleteNoteAt(selected, entry.id),
      add: (minute) =>
        openListNote(
          {
            date: selected,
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
  if (scheduleDayShown !== selected) {
    scheduleDayShown = selected;
    requestAnimationFrame(() => {
      const panel = $('#daily-schedule-section');
      const row = $('#timeline .current');
      if (row)
        panel.scrollTop += row.getBoundingClientRect().top - panel.getBoundingClientRect().top - 50;
    });
  }
  clearIntervalLayout = bindIntervalLayout($('#timeline'), state.settings.interval);
  renderDailyList();
  customDailyPanel?.render();
  // Keep most empty rows quiet; the current/first visible invitation explains the action.
  const invitation = $('#timeline .current .empty-add') || $('#timeline .empty-add');
  if (invitation) {
    invitation.append(node('span', '', '+'), document.createTextNode(voice('daily.addPrompt')));
  }
}
function beginRepeat(source, id) {
  flushEditor();
  renderTimeline();
  const note = (state.days[source] || []).find(
    (entry) => entry.id === id && !entry.weekly && !entry.yearly,
  );
  if (!note) {
    toast('Write and save a note before creating a repeat cycle.');
    return;
  }
  openRepeatCycle({
    source,
    note,
    apply(rule) {
      const before = state.days;
      const result = createRepeatCycle(before, source, id, rule);
      state.days = result.days;
      if (!persist()) {
        state.days = before;
        return false;
      }
      undo = { days: result.previous };
      renderTimeline();
      if (view === 'monthly') monthly.render();
      toast(`${result.count} repeating notes added through ${result.end}.`, true);
      return true;
    },
  });
}
function openEditor(container, minute, entry, focusTime = false, repeatScope = null) {
  const schedulePanel = $('#daily-schedule-section');
  document.querySelectorAll('.daily-page-section[data-expanded]').forEach((panel) => {
    if (panel === schedulePanel) return;
    panel.removeAttribute('data-expanded');
    const control = panel.querySelector('.panel-expand');
    if (control) {
      control.textContent = 'Expand';
      control.setAttribute('aria-expanded', 'false');
    }
  });
  schedulePanel.setAttribute('data-expanded', '');
  const expandButton = schedulePanel.querySelector('.panel-expand');
  if (expandButton) {
    expandButton.textContent = 'Restore';
    expandButton.setAttribute('aria-expanded', 'true');
  }

  if (entry?.repeat && !repeatScope) {
    chooseRepeatScope('Edit', (choice) => {
      const fresh = (state.days[selected] || []).find((note) => note.id === entry.id);
      if (!fresh) {
        toast('This note is no longer available.');
        return;
      }
      const slot = $(
        `#timeline .slot[data-minute="${dailySlotKey(fresh, state.settings.interval)}"] .slot-notes`,
      );
      if (slot) openEditor(slot, fresh.minute, fresh, focusTime, choice);
    });
    return;
  }
  const slotMinute = dailySlotKey(entry || { minute }, state.settings.interval);
  if (editor) {
    flushEditor();
    renderTimeline();
    container = $(`#timeline .slot[data-minute="${slotMinute}"] .slot-notes`);
  }
  let id = entry?.id;
  const date = selected;
  const seriesPrevious = {};
  let seriesChanged = false;
  function finalizeSeriesEdit() {
    if (seriesChanged) {
      undo = { days: seriesPrevious };
      toast('Repeat notes updated.', true);
      seriesChanged = false;
    }
  }
  const noteEditor = createNoteEditor({
    entry,
    categories: categoryOptions(state.days, state.settings.tags),
    minute: entry?.minute ?? minute,
    label: entry?.allDay
      ? untimedLabel(entry) + ' note'
      : 'Note for ' + timeLabel(minute, state.settings.clock),
    onChange({
      title,
      text,
      format,
      tasks,
      bullets,
      indents,
      noteType,
      tags,
      attachments,
      minute: noteMinute,
      allDay,
      remind,
    }) {
      const list = state.days[date] || [];
      const existing = list.find((note) => note.id === id);
      if (existing?.repeat) {
        const before = state.days;
        const result = changeRepeatNotes(
          before,
          date,
          id,
          {
            kind: 'edit',
            values: {
              title,
              text,
              format,
              tasks,
              bullets,
              indents,
              noteType,
              tags,
              attachments,
              minute: noteMinute,
              allDay,
              remind,
              task: false,
            },
          },
          repeatScope || 'one',
        );
        state.days = result.days;
        if (!persist()) {
          state.days = before;
          return false;
        }
        for (const [key, notes] of Object.entries(result.previous)) seriesPrevious[key] ??= notes;
        seriesChanged = true;
        undo = null;
        $('#undo').hidden = true;
        renderSummary();
        return true;
      }
      undo = null;
      $('#undo').hidden = true;
      if (
        !attachments.length &&
        !text.trim() &&
        !title.trim() &&
        !list.find((e) => e.id === id)?.focusReports?.length &&
        !list.find((e) => e.id === id)?.guidedActivities?.length
      ) {
        if (id) state.days[date] = list.filter((e) => e.id !== id);
      } else if (id && list.some((e) => e.id === id)) {
        state.days[date] = list
          .map((e) =>
            e.id === id
              ? {
                  ...e,
                  title,
                  text,
                  minute: noteMinute,
                  allDay,
                  remind,
                  format,
                  tasks,
                  bullets,
                  indents,
                  noteType,
                  tags,
                  attachments,
                  task: false,
                }
              : e,
          )
          .sort((a, b) => a.minute - b.minute);
      } else {
        id = crypto.randomUUID();
        state.days[date] = [
          ...list,
          {
            id,
            title,
            text,
            minute: noteMinute,
            allDay,
            remind,
            done: false,
            format,
            tasks,
            bullets,
            indents,
            noteType,
            tags,
            attachments,
            task: false,
          },
        ].sort((a, b) => a.minute - b.minute);
      }
      if (!persist()) {
        state.days[date] = list;
        return false;
      }
      renderSummary();
      return true;
    },
    onDuplicate: () => id && duplicate(date, id),
    onRepeat: () => {
      noteEditor.flush();
      if (id) beginRepeat(date, id);
      else toast('Add a title, text, or attachment before repeating this note.');
    },
    onDone: () => {
      finalizeSeriesEdit();
      renderTimeline();
    },
  });
  container.querySelector('.empty-add')?.remove();
  if (entry)
    container.querySelector(`[data-id="${CSS.escape(entry.id)}"]`)?.replaceWith(noteEditor.element);
  else container.insertBefore(noteEditor.element, container.querySelector('.slot-add'));
  editor = {
    sync: noteEditor.flush,
    destroy: noteEditor.destroy,
    getId: () => id,
    finalize: finalizeSeriesEdit,
  };
  noteEditor.focus();
  if (focusTime) noteEditor.element.querySelector('input[type=time]')?.focus();
  return noteEditor;
}
function flushEditor() {
  if (editor) {
    editor.sync();
    editor.finalize?.();
    editor.destroy();
    editor = null;
  }
  monthly?.flushWeekly();
}
function openMove(id, scope = null, sourceDate = selected) {
  const current = (state.days[sourceDate] || []).find((note) => note.id === id);
  if (current?.repeat && !scope) {
    chooseRepeatScope('Reschedule', (choice) => openMove(id, choice, sourceDate));
    return;
  }
  flushEditor();
  if (view === 'daily') renderTimeline();
  const e = (state.days[sourceDate] || []).find((e) => e.id === id);
  if (!e) return;
  moveId = { id, date: sourceDate, scope: scope || 'one' };
  $('#move-date').value = sourceDate;
  $('#move-time').value =
    `${String(Math.floor(e.minute / 60)).padStart(2, '0')}:${String(e.minute % 60).padStart(2, '0')}`;
  $('#move-dialog').returnValue = '';
  $('#move-dialog').showModal();
}
$('#move-dialog').addEventListener('close', () => {
  if ($('#move-dialog').returnValue !== 'move' || !moveId) return;
  const source = moveId.date,
    target = $('#move-date').value,
    before = state.days;
  try {
    const repeat = (before[source] || []).find((note) => note.id === moveId.id)?.repeat;
    const series = repeat
      ? rescheduleRepeatNotes(
          before,
          source,
          moveId.id,
          target,
          $('#move-time').value,
          moveId.scope,
        )
      : null;
    const sourceEntry = (before[source] || []).find((note) => note.id === moveId.id);
    const parts = $('#move-time').value.split(':').map(Number);
    const next = sourceEntry?.weekly
      ? changeWeekly(before, source, moveId.id, {
          kind: 'schedule',
          date: target,
          minute: parts[0] * 60 + parts[1],
        }).days
      : series?.days || rescheduleNote(before, source, moveId.id, target, $('#move-time').value);
    state.days = next;
    if (!persist()) {
      state.days = before;
      return;
    }
    undo = {
      days: series?.previous || {
        [source]: structuredClone(before[source] || []),
        [target]: structuredClone(before[target] || []),
      },
    };
    repaintListView();
    toast(
      `Note moved to ${parseDay(target).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} at ${timeLabel(next[target].find((e) => e.id === moveId.id).minute, state.settings.clock)}`,
      true,
    );
  } catch (error) {
    toast(error.message);
  } finally {
    moveId = null;
  }
});
attachGestures($('#timeline'), {
  interval: () => state.settings.interval,
  clock: () => state.settings.clock,
  complete: (id) => complete(id, true),
  swipeLeft: (id) => entries().find((entry) => entry.id === id)?.done ? complete(id, false) : deleteNoteAt(selected, id),
  remove,
  move(id, minute, targetId) {
    moveWithinDay(selected, id, minute, targetId, null, true);
  },
  announce,
});
function openReminder(target) {
  if (target?.kind === 'commitments') {
    commitments?.open();
    return;
  }
  if (accounts?.isLoginVisible()) {
    toast('Continue past sign-in to open your planned note.');
    return;
  }
  flushEditor();
  focus.minimize();
  for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close('cancel');
  const destination = resolveReminder(state.days, target, state.settings.interval);
  selected = destination.date;
  if (
    !dailySlotVisible(destination.minute, state.settings.interval, availableHours(state.settings))
  )
    expandedDay = selected;
  switchView('daily');
  const row = $(`#timeline .slot[data-minute="${destination.minute}"]`);
  const note = destination.found
    ? row?.querySelector(`[data-id="${CSS.escape(destination.id)}"]`)
    : null;
  const destinationNode = note || row;
  destinationNode?.scrollIntoView({
    block: 'center',
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  });
  if (destinationNode) {
    destinationNode.tabIndex = -1;
    destinationNode.focus({ preventScroll: true });
  }
  if (!destination.found)
    toast('This note is no longer available. Its original interval is shown.');
}
function navigate(date) {
  flushEditor();
  expandedDay = null;
  selected = date;
  renderTimeline();
  window.scrollTo({ top: 0 });
}
$('#previous-day').onclick = () => navigate(offsetDay(selected, -1));
$('#next-day').onclick = () => navigate(offsetDay(selected, 1));
$('#today-top').onclick = () => {
  navigate(dayKey());
  jumpNow();
};
$('#date-picker').onchange = (e) => {
  if (/^\d{4}-\d{2}-\d{2}$/.test(e.target.value)) navigate(e.target.value);
};
function jumpNow() {
  if (!$('#timeline .current')) {
    flushEditor();
    expandedDay = selected;
    renderTimeline();
  }
  const row = $('#timeline .current');
  row?.scrollIntoView({
    block: 'center',
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  });
}
$('#jump-now').onclick = jumpNow;
function switchView(next) {
  flushEditor();
  view = next;
  for (const v of ['daily', 'monthly', 'yearly', 'more', 'settings']) {
    $(`#${v}-view`).hidden = v !== next;
    $(`#${v}-tab`).classList.toggle('active', v === next);
    $(`#${v}-tab`).setAttribute('aria-selected', String(v === next));
  }
  if (next === 'daily') $('#daily-search-slot').append($('#note-search'));
  else $('#planner').insertBefore($('#note-search'), $('#daily-view'));
  if (next === 'daily') requestAnimationFrame(fitDailyDashboard);
  if (next === 'settings') renderSettings();
  else if (next === 'monthly') monthly.show(selected);
  else if (next === 'daily') renderTimeline();
  else if (next === 'yearly') yearly.show();
  accounts?.refreshView();
  bulk?.updateBar();
  $('#date-footer').hidden = next !== 'daily' || accounts?.isLoginVisible();
  window.scrollTo({ top: 0 });
}
monthly = setupMonthly({
  listActions: listActions(),
  onDelete: deleteNoteAt,
  onIntervalMove: (date, id, minute) => moveWithinDay(date, id, minute),
  applyWeekly(week, id, action) {
    try {
      const before = state.days,
        result = changeWeekly(before, week, id, action);
      state.days = result.days;
      if (!persist()) {
        state.days = before;
        return false;
      }
      if (
        action.kind === 'complete' &&
        Object.values(result.previous).some((notes) =>
          notes.some((note) => note.id === id && !note.done),
        )
      )
        window.dispatchEvent(new CustomEvent('dayline:effect', { detail: { kind: 'complete' } }));
      if (action.kind !== 'update') {
        undo = { days: result.previous };
        toast(
          action.kind === 'schedule'
            ? 'Weekly note scheduled.'
            : action.kind === 'unschedule'
              ? 'Moved to Weekly Notes. This note is now undated.'
              : action.kind === 'delete'
                ? 'Weekly note deleted.'
                : 'Weekly notes updated.',
          true,
        );
      } else {
        undo = null;
        $('#undo').hidden = true;
      }
      return result;
    } catch (error) {
      toast(error.message);
      return false;
    }
  },
  root: $('#monthly-view'),
  getState: () => state,
  announce,
  selection: {
    get active() {
      return !!bulk?.active;
    },
    controls: () => bulk?.controls(),
    checkbox: (date, entry) => bulk?.checkbox(date, entry),
    isSelected: (date, id) => !!bulk?.isSelected(date, id),
  },
  onOpen(date, id) {
    selected = date;
    const target = id ? entries().find((entry) => entry.id === id) : null;
    if (
      target &&
      !dailySlotVisible(
        Math.floor(target.minute / state.settings.interval) * state.settings.interval,
        state.settings.interval,
        availableHours(state.settings),
      )
    )
      expandedDay = selected;
    switchView('daily');
    if (id) {
      const entry = (state.days[selected] || []).find((e) => e.id === id);
      if (entry?.dailyFree) {
        openListNote({ date, entry });
        return;
      }
      if (entry) {
        const slot = $(
          `#timeline .slot[data-minute="${dailySlotKey(entry, state.settings.interval)}"] .slot-notes`,
        );
        openEditor(slot, entry.minute, entry);
        slot.scrollIntoView({ block: 'center' });
      }
    }
  },
  onAdd(date, drafts) {
    const hadDay = Object.hasOwn(state.days, date),
      previous = state.days[date] || [],
      previousSettings = state.settings;
    function rollback() {
      if (hadDay) state.days[date] = previous;
      else delete state.days[date];
      state.settings = previousSettings;
    }
    try {
      const entries = quickNotes(
        drafts,
        () => crypto.randomUUID(),
        previous.map((note) => note.id),
      );
      state.days[date] = [...previous, ...entries].sort((a, b) => a.minute - b.minute);
      state.settings = { ...previousSettings };
      if (!persist()) {
        rollback();
        return false;
      }
      undo = { days: { [date]: structuredClone(previous) } };
      toast(entries.length === 1 ? 'Note added.' : `${entries.length} notes added.`, true);
      return true;
    } catch (error) {
      rollback();
      toast(error.message);
      return false;
    }
  },
  onMove(source, id, target) {
    try {
      const next = moveToDay(state.days, source, id, target);
      if (next === state.days) return;
      undo = {
        days: {
          [source]: structuredClone(state.days[source] || []),
          [target]: structuredClone(state.days[target] || []),
        },
      };
      state.days = next;
      persist();
      monthly.render();
      toast(
        'Note moved to ' +
          parseDay(target).toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          }),
        true,
      );
    } catch (error) {
      toast(error.message);
      return false;
    }
  },
});
const activityFavorites = setupActivityFavorites({ root: $('#planner'), toast });
const activities = setupActivities({
  favorites: activityFavorites,
  root: $('#more-view'),
  savePlan(report) {
    flushEditor();
    const previous = state.days;
    const result = attachGuidedPlan(previous, state.settings.interval, report);
    state.days = result.days;
    if (!persist()) {
      state.days = previous;
      return false;
    }
    undo = null;
    return result;
  },
  onSaved({ date, minute }) {
    selected = date;
    if (!dailySlotVisible(minute, state.settings.interval, availableHours(state.settings)))
      expandedDay = selected;
    switchView('daily');
    $(`#timeline .slot[data-minute="${minute}"]`)?.scrollIntoView({ block: 'center' });
  },
});
setupInspiration({
  favorites: activityFavorites,
  root: $('#more-view'),
  saveStory(story) {
    flushEditor();
    const now = new Date(),
      date = dayKey(now),
      minute = now.getHours() * 60 + now.getMinutes();
    const before = state.days[date] || [];
    const note = { id: crypto.randomUUID(), minute, done: false, task: false, ...storyNote(story) };
    state.days[date] = [...before, note].sort((a, b) => a.minute - b.minute);
    if (!persist()) {
      state.days[date] = before;
      return false;
    }
    undo = { days: { [date]: structuredClone(before) } };
    const focusWindow = document.querySelector('.focus-window');
    if (focusWindow?.open) {
      const section = focusWindow.querySelector('.focus-inspiration')?.closest('.focus-section');
      let status = section?.querySelector('.inspiration-save-status');
      if (section && !status) {
        status = node('p', 'field-hint inspiration-save-status');
        status.setAttribute('role', 'status');
        section.append(status);
      }
      if (status) status.textContent = 'Story saved as a new Daily note.';
    } else {
      selected = date;
      if (!dailySlotVisible(minute, state.settings.interval, availableHours(state.settings)))
        expandedDay = date;
      switchView('daily');
      const interval = Math.floor(minute / state.settings.interval) * state.settings.interval;
      $(`#timeline .slot[data-minute="${interval}"]`)?.scrollIntoView({ block: 'center' });
    }
    toast('Story saved as a new Daily note.', true);
    return true;
  },
});
yearly = setupYearly({
  listActions: listActions(),
  root: $('#yearly-view'),
  getState: () => state,
  toast,
  saveLife(data, expected) {
    const before = state.days,
      result = writeLife(before, data, expected);
    state.days = result.days;
    if (!persist()) {
      state.days = before;
      return false;
    }
    undo = null;
    $('#undo').hidden = true;
    return result;
  },
  planLife(data, key, expected, restoreGroup) {
    const before = state.days,
      result = scheduleLife(before, data, key, expected, dayKey(), undefined, restoreGroup);
    state.days = result.days;
    if (!persist()) {
      state.days = before;
      return false;
    }
    undo = { days: result.previous };
    toast(`${result.count} notes added.`, true);
    return result;
  },
  saveRecord(record) {
    const before = state.days;
    const result = writeYearly(before, record);
    state.days = result.days;
    if (!persist()) {
      state.days = before;
      return false;
    }
    undo = null;
    $('#undo').hidden = true;
    return result;
  },
  planStep(record, draft) {
    const before = state.days,
      result = planNextStep(before, record, draft);
    state.days = result.days;
    if (!persist()) {
      state.days = before;
      return false;
    }
    undo = { days: { [result.date]: structuredClone(before[result.date] || []) } };
    toast('Next step added. Its date is yours to change.', true);
    return result;
  },
  carry(year, ids) {
    const before = state.days;
    state.days = carryIntentions(before, year, ids);
    if (!persist()) {
      state.days = before;
      return false;
    }
    undo = null;
    $('#undo').hidden = true;
    return true;
  },
  openNote(date, entry) {
    selected = date;
    if (entry.weekly) {
      switchView('monthly');
      monthly.show(date);
      if (readLayout('monthly') === 'list') {
        openListNote({ date, entry });
        return;
      }
      const card = $(`.weekly-note[data-id="${CSS.escape(entry.id)}"]`);
      if (card) {
        card.open = true;
        card.scrollIntoView({ block: 'center' });
      }
      return;
    }
    expandedDay = date;
    switchView('daily');
    if (entry.dailyFree) {
      openListNote({ date, entry });
      return;
    }
    const minute = dailySlotKey(entry, state.settings.interval);
    const slot = $(`#timeline .slot[data-minute="${minute}"] .slot-notes`);
    if (slot) {
      openEditor(slot, minute, entry);
      slot.scrollIntoView({ block: 'center' });
    }
  },
  openCompass(source) {
    switchView('more');
    activities.openCompass(source);
  },
});
setupNoteSearch({
  root: $('#note-search'),
  getDays: () => state.days,
  prepare: flushEditor,
  openNote(date, entry) {
    selected = date;
    if (entry.yearly) {
      switchView('yearly');
      yearly.show({ year: entry.yearly.year, id: entry.id });
    } else {
      expandedDay = date;
      switchView(entry.weekly ? 'monthly' : 'daily');
      openListNote({ date, entry });
    }
  },
});
$('#yearly-tab').onclick = () => switchView('yearly');
$('#more-tab').onclick = () => switchView('more');
$('#daily-tab').onclick = () => switchView('daily');
$('#monthly-tab').onclick = () => switchView('monthly');
$('#settings-tab').onclick = () => switchView('settings');
$('#interval-shortcut').onclick = () => switchView('settings');
settingsPanel = setupSettings({
  getState: () => state,
  persist,
  toast,
  getReminders: () => reminders,
  renderTags: () => tagSettings?.render(),
  onIntervalChange: () => {
    undo = null;
  },
  onHoursChange: () => {
    expandedDay = null;
  },
});
function renderSettings() {
  settingsPanel.render();
}
function notificationStatus() {
  settingsPanel?.notificationStatus();
}
$('#undo').onclick = () => {
  if (!undo) return;
  if (undo.days) Object.assign(state.days, undo.days);
  else state.days[undo.date] = undo.entries;
  if (Object.hasOwn(undo, 'settingsTags')) {
    if (undo.settingsTags === undefined) delete state.settings.tags;
    else state.settings.tags = structuredClone(undo.settingsTags);
  }
  undo = null;
  persist();
  if (view === 'monthly') monthly.render();
  else if (view === 'daily') renderTimeline();
  else if (view === 'settings') renderSettings();
  else if (view === 'yearly') yearly.render();
  toast('Change undone.');
};
$('#dismiss-toast').onclick = () => {
  $('#toast').hidden = true;
};
const backups = setupBackups({
  getState: () => state,
  getReadFailed: () => readFailed,
  getAccounts: () => accounts,
  flushEditor,
  toast,
  onRestore(next) {
    state = next;
    readFailed = false;
    undo = null;
    renderSettings();
  },
});
window.addEventListener('pagehide', flushEditor);
window.addEventListener('storage', (event) => {
  if (event.key === 'dayline.v1' && !accounts?.isSignedIn()) {
    try {
      state = load();
      readFailed = false;
      undo = null;
      window.dispatchEvent(new Event('dayline:notes-changed'));
      if (!editor) {
        if (view === 'daily') renderTimeline();
        else if (view === 'monthly') monthly.refreshFromSync();
        else if (view === 'settings') renderSettings();
      }
      toast('Notes updated from another tab.');
    } catch {
      toast('Another tab saved data that could not be read.');
    }
  }
});
setInterval(() => {
  renderDailyQuote();
  if (view === 'daily' && !editor) {
    const current = $('#timeline .current'),
      now = new Date(),
      minute = now.getHours() * 60 + now.getMinutes();
    if (
      selected === dayKey() &&
      Number(current?.dataset.minute) !==
        Math.floor(minute / state.settings.interval) * state.settings.interval
    )
      renderTimeline();
  }
}, 30000);
window.addEventListener('focus', renderDailyQuote);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) renderDailyQuote();
});
tagSettings = setupTagSettings({
  root: $('#tag-settings'),
  getState: () => state,
  apply(result, message, undoable) {
    flushEditor();
    const before = state.days,
      beforeTags = state.settings.tags;
    state.days = result.days;
    state.settings.tags = result.config;
    if (!persist()) {
      state.days = before;
      if (beforeTags === undefined) delete state.settings.tags;
      else state.settings.tags = beforeTags;
      return false;
    }
    undo = undoable
      ? { days: structuredClone(before), settingsTags: structuredClone(beforeTags) }
      : null;
    renderSettings();
    toast(message, undoable);
    return true;
  },
});
bulk = setupBulk({
  getState: () => state,
  getView: () => view,
  flush: flushEditor,
  visible: () => !$('#planner').hidden && ['daily', 'monthly'].includes(view),
  anchor: () => (view === 'monthly' ? monthly.getMonth() + '-01' : selected),
  refresh() {
    if (view === 'daily') renderTimeline();
    else if (view === 'monthly') monthly.render();
  },
  apply(keys, action) {
    flushEditor();
    try {
      const before = state.days,
        result = bulkChange(before, keys, action);
      state.days = result.days;
      if (!persist()) {
        state.days = before;
        return false;
      }
      undo = { days: result.previous };
      toast(
        `${result.count} notes ${action.kind === 'delete' ? 'deleted' : action.kind === 'move' ? 'moved' : 'categorized'}.`,
        true,
      );
      return true;
    } catch (error) {
      toast(error.message);
      return false;
    }
  },
});
renderTimeline();
accounts = setupAccounts({
  getState: () => state,
  flushEditor,
  preserveDailyEditor: () => view === 'daily' && !!editor,
  toast,
  downloadDeviceBackup: backups.downloadDeviceBackup,
  setState(next, options = {}) {
    const monthlyChanged =
      JSON.stringify(state.days) !== JSON.stringify(next.days) ||
      JSON.stringify(state.settings) !== JSON.stringify(next.settings);
    const changed =
      JSON.stringify(state.days[selected] || []) !== JSON.stringify(next.days[selected] || []);
    // Keep a live editor only when its note was not changed by another device.
    // The refreshed day will be drawn when the editor is closed.
    const editingId = editor?.getId();
    const preserveEditor = !!editor && canKeepEditor(state.days, next.days, selected, editingId);
    state = next;
    readFailed = options.readFailed ?? readFailed;
    window.dispatchEvent(new Event('dayline:notes-changed'));
    if (changed) {
      undo = null;
      if (!preserveEditor) renderTimeline();
    }
    if (view === 'monthly' && monthlyChanged) monthly.refreshFromSync();
    else if (view === 'daily' && !editor) renderTimeline();
    if (view === 'settings') renderSettings();
    $('#restore-explanation').textContent = accounts?.isSignedIn()
      ? 'This replaces this account’s notes across devices. Download a backup first if you want to keep them.'
      : 'This replaces all notes and settings on this device. Download your current backup first if you want to keep it.';
  },
  onStatus(status, error) {
    const labels = {
      local: '● Saved on this device',
      pending: '● Saved here · waiting to sync',
      syncing: '● Syncing your notes…',
      synced: '● Synced across devices',
      error: '● Not synced · saved here',
    };
    $('#save-status').textContent = labels[status] || labels.error;
    $('#account-sync-status').textContent = error?.message || labels[status] || '';
  },
});
function refreshPlanner() {
  if (view === 'daily' && !editor) renderTimeline();
  else if (view === 'monthly') monthly.render();
}
const shortcuts = setupShortcuts();
const focusAudio = setupFocusAudio();
const focus = setupFocus({
  recordCommitmentCompletion: (practice, start, end) =>
    commitments?.recordPractice(practice, start, end),
  primeTimerSound: () => reminders.unlockAudio().catch((e) => toast(e.message)),
  ringTimer: (message) => {
    toast(message);
    return reminders.chime().catch((e) => toast(e.message));
  },
  createPracticeNote(page, practice) {
    const before = state.days;
    state.days = activatePracticeNote(before, page, practice);
    if (!persist()) {
      state.days = before;
      return false;
    }
    undo = null;
    $('#undo').hidden = true;
    selected = page.date;
    expandedDay = page.date;
    switchView('daily');
    $(`#timeline .entry[data-id="${CSS.escape(page.noteId)}"]`)?.scrollIntoView({
      block: 'center',
    });
    return true;
  },
  duplicateNote: duplicate,
  completeNote: completeNoteAt,
  deleteNote: deleteNoteAt,
  openAudio: () => focusAudio.open(),
  fadeAudio: () => focusAudio.fadeForRecovery(),
  audioMiniPlayer: () => focusAudio.miniPlayer(),
  openShortcuts: () => shortcuts.open(),
  moreActivities: () => activityFavorites.list(),
  openMoreActivity: (id) => activityFavorites.launch(id, { allowDialog: $('.focus-window') }),
  getState: () => state,
  flushEditor,
  toast,
  refresh: refreshPlanner,
  editNote(date, id, minute, values, repeatScope = 'one') {
    const found = findFocusNote(state.days, id, date),
      target = found?.date || date,
      previous = state.days[target] || [];
    if (!found && !values.attachments?.length && !values.title.trim() && !values.text.trim())
      return null;
    if (found?.entry.repeat) {
      const before = state.days;
      const result = changeRepeatNotes(
        before,
        target,
        id,
        { kind: 'edit', values: { ...values, task: false } },
        repeatScope || 'one',
      );
      state.days = result.days;
      if (!persist()) {
        state.days = before;
        return null;
      }
      undo = { days: result.previous };
      refreshPlanner();
      return { id };
    }
    const entry = {
      ...(found?.entry || { id: crypto.randomUUID(), minute, done: false }),
      ...values,
      task: false,
    };
    state.days[target] = (
      found ? previous.map((e) => (e.id === entry.id ? entry : e)) : [...previous, entry]
    ).sort((a, b) => a.minute - b.minute);
    if (!persist()) {
      state.days[target] = previous;
      return null;
    }
    undo = null;
    refreshPlanner();
    return { id: entry.id };
  },
  checkTask(date, id, start) {
    const found = findFocusNote(state.days, id, date);
    if (!found) return;
    const tasks = noteTasks(found.entry).map((t) =>
      t.start === start ? { ...t, done: !t.done } : t,
    );
    const previous = state.days[found.date];
    state.days[found.date] = previous.map((e) => (e.id === id ? { ...e, tasks, task: false } : e));
    if (!persist()) state.days[found.date] = previous;
    else {
      undo = null;
      refreshPlanner();
      if (tasks.find((task) => task.start === start)?.done)
        window.dispatchEvent(new CustomEvent('dayline:effect', { detail: { kind: 'complete' } }));
    }
  },
  extendNote(id, source, target, minute, interval) {
    try {
      const previous = state.days;
      state.days = extendFocusNote(state.days, id, source, target, minute, interval);
      if (!persist()) {
        state.days = previous;
        return false;
      }
      undo = null;
      return true;
    } catch (error) {
      toast(error.message);
      return false;
    }
  },
  saveReport(session) {
    const previous = state.days;
    state.days = attachFocusReport(state.days, session);
    if (!persist()) {
      state.days = previous;
      return false;
    }
    undo = null;
    return true;
  },
});
if (readFailed)
  toast(
    'Stored data could not be read. Saving is paused to protect it. Open Settings to export a recovery copy or restore a backup.',
  );

applyPersonality();
window.addEventListener('dayline:appearance', () => {
  applyPersonality();
  if (view === 'daily' && !editor) renderTimeline();
  else {
    renderHeader();
    renderSummary();
  }
  if (view === 'monthly') monthly.show(selected);
  if (view === 'yearly') yearly.render();
});

setupWelcome({
  getState: () => state,
  canOpen: () =>
    !!accounts && !accounts.isLoginVisible() && $('#auth-view').hidden && !$('#planner').hidden,
  showDaily: () => switchView('daily'),
  toast,
  saveInterval(interval) {
    flushEditor();
    const previous = state.settings.interval;
    state.settings.interval = interval;
    if (!persist()) {
      state.settings.interval = previous;
      return false;
    }
    undo = null;
    renderSettings();
    if (view === 'daily') renderTimeline();
    else if (view === 'monthly') monthly.render();
    return true;
  },
});

setupVisualizations({
  plannerLaunch: $('#launch-meet-day'),
  planning: {
    prepare: flushEditor,
    scope: () => accounts?.accountId(),
    hours: readAwakeHours,
    read(today, yesterday) {
      const dailyNotes = (date) =>
        (state.days[date] || []).filter((note) => !note.weekly && !note.yearly);
      const hours = readAwakeHours();
      const overnight = hours.to <= hours.from;
      const forPlanningDay = (date) => {
        const next = offsetDay(date, 1);
        const regular = dailyNotes(date).filter(
          (note) => !overnight || note.allDay || note.minute >= hours.to,
        );
        const late = overnight
          ? dailyNotes(next)
              .filter((note) => !note.allDay && note.minute < hours.to)
              .map((note) => ({ ...note, calendarDay: next, minute: note.minute + 1440 }))
          : [];
        return [...regular, ...late];
      };
      const items = commitments?.getPlanningItems(today) || { all: [], pending: [] };
      return {
        notes: forPlanningDay(today),
        oldNotes: forPlanningDay(yesterday),
        commitments: items.all,
        pending: items.pending,
        clock: state.settings.clock,
        hours,
      };
    },
    writeBatch(edits) {
      const before = state.days;
      const next = { ...before };
      for (const { day, update } of edits) {
        const notes = update(next[day] || []);
        if (!notes) return false;
        next[day] = notes.sort((a, b) => a.minute - b.minute);
      }
      state.days = next;
      if (!persist()) {
        state.days = before;
        return false;
      }
      refreshPlanner();
      return true;
    },
    finish(today) {
      flushEditor();
      selected = today;
      expandedDay = today;
      switchView('daily');
    },
  },
  favorites: activityFavorites,
  root: $('#more-view'),
  settings: $('#settings-view'),
  toast,
  canInvite: () => {
    const mini = document.querySelector('.focus-mini');
    return (
      !!accounts &&
      !accounts.isLoginVisible() &&
      !$('#planner').hidden &&
      !editor &&
      !document.querySelector('.editor') &&
      !document.querySelector('dialog[open]') &&
      (!mini || mini.hidden)
    );
  },
  saveAction(exercise, action) {
    const now = new Date(),
      date = dayKey(now),
      minute = now.getHours() * 60 + now.getMinutes();
    const before = state.days;
    const previous = before[date] || [];
    const note = {
      id: crypto.randomUUID(),
      minute,
      done: false,
      task: false,
      title: 'Visualization · ' + exercise.title,
      text: exercise.guidance + '\n\n' + exercise.prompt + '\n\nMy next action: ' + action,
    };
    state.days = { ...before, [date]: [...previous, note].sort((a, b) => a.minute - b.minute) };
    if (!persist()) {
      state.days = before;
      return false;
    }
    undo = { days: { [date]: structuredClone(previous) } };
    refreshPlanner();
    toast('Visualization action saved to Daily.', true);
    return true;
  },
});

setupSummarySettings({ root: $('#settings-view'), toast });

dayAdjust = setupDayAdjust({
  root: $('#daily-adjust'),
  settingsRoot: $('#settings-view'),
  getState: () => state,
  getDate: () => selected,
  toast,
  openNote(date, id) {
    flushEditor();
    const note = state.days[date]?.find((n) => n.id === id);
    if (!note) {
      toast('This note changed. Please choose again.');
      return;
    }
    selected = date;
    expandedDay = date;
    switchView('daily');
    const minute = dailySlotKey(note, state.settings.interval);
    const slot = $(`#timeline .slot[data-minute="${minute}"] .slot-notes`);
    if (slot) {
      openEditor(slot, note.minute, note);
      slot.scrollIntoView({ block: 'center' });
    }
  },
  apply(draft) {
    flushEditor();
    const before = state.days;
    const next = applySchedule(before, draft);
    state.days = next;
    if (!persist()) {
      state.days = before;
      return false;
    }
    undo = { days: structuredClone(draft.before) };
    refreshPlanner();
    toast('Day adjusted. Undo restores the previous schedule.', true);
    return true;
  },
});

commitments = setupCommitments({
  embeddedRoot: $('#daily-commitments'),
  showEmbedded: () => switchView('daily'),
  getAccountId: () => accounts?.accountId() || null,
  saveAccountState(value, expected, resolveId) {
    const before = state.days;
    state.days = writeCommitmentAccount(before, value, expected, resolveId);
    if (!persist()) {
      state.days = before;
      return false;
    }
    return true;
  },
  getState: () => state,
  startPractice: (item) => focus.startPractice(item),
  prepareTimeline() {
    const hadEditor = !!editor;
    flushEditor();
    if (view !== 'daily') switchView('daily');
    else if (hadEditor) renderTimeline();
    const schedulePanel = $('#daily-schedule-section');
    document
      .querySelectorAll('.daily-page-section[data-expanded]')
      .forEach((panel) => panel.removeAttribute('data-expanded'));
    schedulePanel.setAttribute('data-expanded', '');
    const expandButton = schedulePanel.querySelector('.panel-expand');
    if (expandButton) {
      expandButton.textContent = 'Restore';
      expandButton.setAttribute('aria-expanded', 'true');
    }
    schedulePanel.scrollIntoView({ block: 'start' });
    toast('Drop the commitment at a time on the timeline.');
    return true;
  },
  schedulePractice(item, minute) {
    flushEditor();
    const before = state.days;
    const note = {
      id: crypto.randomUUID(),
      minute,
      title: item.title,
      commitmentId: item.id,
      text: item.body || '',
      tags: [...(item.tags || [])],
      done: false,
      task: false,
    };
    state.days = {
      ...before,
      [selected]: [...(before[selected] || []), note].sort((a, b) => a.minute - b.minute),
    };
    if (!persist()) {
      state.days = before;
      return false;
    }
    undo = { days: before };
    renderTimeline();
    toast('Commitment added to your day.', true);
    return true;
  },
  openAwakeSettings: () => {
    switchView('settings');
    $('#awake-hours-settings').scrollIntoView({ block: 'center' });
    $('#awake-hours-settings h2')?.focus();
  },
  canNotify: () => !$('#planner').hidden && !accounts?.isLoginVisible(),
  notify: (entry, token) => {
    if (state.settings.sound) reminders.chime().catch((e) => toast(e.message));
    reminders.notify(entry, { kind: 'commitments' }, token);
  },
});
setupNightOrder({
  root: $('#settings-view'),
  toast,
  onChange: () => {
    if (view === 'daily') {
      flushEditor();
      renderTimeline();
    }
  },
});

setupTimingSettings({
  root: $('#settings-view'),
  toast,
  primeSound: () => reminders.unlockAudio().catch((e) => toast(e.message)),
  playSound: () => reminders.chime(),
});

setupAwakeHours({ root: $('#settings-view'), toast });

// Size the four Daily panels from their actual position below the app header.
function fitDailyDashboard() {
  const dashboard = $('#daily-dashboard');
  if (!dashboard || $('#daily-view').hidden || $('#planner').hidden) return;
  const top = dashboard.getBoundingClientRect().top + window.scrollY;
  const height = Math.max(240, window.innerHeight - top - 76);
  dashboard.style.setProperty('--daily-dashboard-height', height + 'px');
}
window.addEventListener('resize', fitDailyDashboard);
window.addEventListener('dayline:entry-view', fitDailyDashboard);
if (globalThis.ResizeObserver) {
  const observer = new ResizeObserver(fitDailyDashboard);
  observer.observe(document.querySelector('.topbar'));
  observer.observe($('#note-search'));
  observer.observe($('.date-heading'));
}
fitDailyDashboard();

$('#daily-search-slot').append($('#note-search'));
$('.date-heading').prepend($('#date-footer'));
customDailyPanel = setupCustomDailyPanel({
  root: $('#daily-custom-panel'),
  getState: () => state,
  getDate: () => selected,
  openDate(date) {
    selected = date;
    switchView('daily');
  },
  activities: activityFavorites,
  openAudio: () => focusAudio.open(),
  toast,
});
for (const panel of document.querySelectorAll('.daily-page-section')) {
  const heading = panel.querySelector('h2');
  const control = node('button', 'secondary panel-expand', 'Expand');
  control.type = 'button';
  control.setAttribute('aria-label', 'Expand ' + heading.textContent);
  control.setAttribute('aria-expanded', 'false');
  function collapse() {
    panel.removeAttribute('data-expanded');
    control.textContent = 'Expand';
    control.setAttribute('aria-expanded', 'false');
    control.setAttribute('aria-label', 'Expand ' + heading.textContent);
  }
  control.addEventListener('click', () => {
    const expanding = !panel.hasAttribute('data-expanded');
    document.querySelectorAll('.daily-page-section[data-expanded]').forEach((other) => {
      other.removeAttribute('data-expanded');
      const button = other.querySelector('.panel-expand');
      button.textContent = 'Expand';
      button.setAttribute('aria-expanded', 'false');
    });
    if (expanding) {
      panel.setAttribute('data-expanded', '');
      control.textContent = 'Restore';
      control.setAttribute('aria-expanded', 'true');
      control.setAttribute('aria-label', 'Restore all Daily sections');
    } else collapse();
  });
  panel.addEventListener('keydown', (event) => {
    if (
      event.key === 'Escape' &&
      panel.hasAttribute('data-expanded') &&
      !document.querySelector('dialog[open]')
    ) {
      collapse();
      control.focus();
    }
  });
  const header = node('div', 'daily-panel-header');
  heading.before(header);
  header.append(heading, control);
}
fitDailyDashboard();

setupDailyCardFit($('#daily-dashboard'));
