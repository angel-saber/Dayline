import {
  readTiming,
  sessionTiming,
  workDeadline,
  timerDue,
  sessionBreakSuggestion,
} from './timing.js?v=abd8c6e611a3';
import { timingControls } from './timing-view.js?v=abd8c6e611a3';
import {
  recoverySection,
} from './flow-view.js?v=abd8c6e611a3';
import { newFlow, newRecovery } from './flow-model.js?v=abd8c6e611a3';
import { setupBreakTimer } from './break-timer.js?v=abd8c6e611a3';
import { chooseRepeatScope } from '../repeating/scope.js?v=abd8c6e611a3';
import { node } from '../../shared/dom.js?v=abd8c6e611a3';
import { indentLevel } from '../notes/formatting/indents.js?v=abd8c6e611a3';
import { attachmentList, bindFileDrop } from '../attachments/attachments.js?v=abd8c6e611a3';
import { tagBadges, categoryOptions, noteTags } from '../notes/note-types.js?v=abd8c6e611a3';
import { voice, focusMantras, focusIdeas } from '../../personalities/index.js?v=abd8c6e611a3';
import { dayKey, timeLabel, bucket } from '../../shared/schedule.js?v=abd8c6e611a3';
import {
  focusTimeSummary,
  focusIntervalNotes,
  newFocus,
  newPracticeFocus,
  advanceFocus,
  commitFocus,
  findFocusNote,
  validFocusDraft,
  durationLabel,
  MANTRAS,
  INSPIRATION,
} from './model.js?v=abd8c6e611a3';
import { createNoteEditor } from '../notes/note-editor.js?v=abd8c6e611a3';
import { renderFormatted } from '../notes/formatting/format.js?v=abd8c6e611a3';
import { noteTasks } from '../notes/formatting/tasks.js?v=abd8c6e611a3';
import { bindCompletionSwipe } from '../daily/completion-swipe.js?v=abd8c6e611a3';
import { startCycle, beginRound, remaining as cycleRemaining, productiveTime, togglePause, startBreak, endRound, advanceCycle } from './interval-engine.js?v=abd8c6e611a3';
const KEY = 'dayline.focus.v1';

const button = (text, action, className = 'secondary') => {
  const el = node('button', className, text);
  el.type = 'button';
  el.addEventListener('click', action);
  return el;
};
export function setupFocus(api) {
  const owner = crypto.randomUUID(),
    launch = document.querySelector('#launch-focus');
  const dialog = node('dialog', 'focus-window');
  dialog.setAttribute('aria-label', 'Daydreamer Focus Mode');
  document.body.append(dialog);
  const mini = button('', () => open(), 'focus-mini');
  mini.hidden = true;
  document.body.append(mini);
  let flowView = null;
  const breakTimer = setupBreakTimer({
    canShow: () => !document.querySelector('#planner')?.hidden,
    onComplete: (sound) => {
      if (sound) api.ringTimer?.('Break complete');
    },
  });
  let notesSignature = '',
    session = null,
    noteEditor = null,
    error = '',
    unreadable = false,
    transition = false;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) session = validFocusDraft(JSON.parse(raw));
  } catch {
    unreadable = true;
  }
  function save(claim = false) {
    if (!session) return true;
    try {
      const raw = localStorage.getItem(KEY),
        other = raw && JSON.parse(raw);
      if (!claim && other && other.owner !== owner) {
        error = 'This session is open in another tab. Resume here to take over.';
        status();
        return false;
      }
      session.owner = owner;
      localStorage.setItem(KEY, JSON.stringify(validFocusDraft(structuredClone(session))));
      error = '';
      status();
      return true;
    } catch {
      error =
        'Your browser could not save this session draft. Keep this tab open and try saving again.';
      status();
      return false;
    }
  }
  function status() {
    dialog.querySelector('.focus-save-status')?.replaceChildren(document.createTextNode(error));
  }
  let lastPhase;
  function buttons() {
    const phase = session?.phase || 'closed';
    if (phase !== lastPhase) {
      lastPhase = phase;
      window.dispatchEvent(new CustomEvent('dayline:focus-state', { detail: { phase } }));
    }
    launch.hidden = !!session;
    launch.textContent = unreadable ? 'Recover Focus draft' : 'Launch Focus Mode';
    mini.hidden = !session || dialog.open;
    if (session) {
      const elapsed = session.startedAt
        ? durationLabel((session.endedAt || Date.now()) - session.startedAt)
        : 'Ready when you are';
      mini.textContent = `${session.phase === 'reflect' ? 'Finish reflection' : 'Return to Focus'}${session.flow?.hideClock && session.phase === 'active' ? '' : ' · ' + elapsed}`;
    }
  }
  function page() {
    return session.pages[session.viewIndex];
  }
  function resolve(p = page()) {
    return findFocusNote(api.getState().days, p.noteId, p.date);
  }
  function flushNote() {
    if (noteEditor) {
      noteEditor.flush();
      noteEditor.destroy();
      noteEditor = null;
    }
  }
  function base(title) {
    flowView?.destroy();
    flowView = null;
    flushNote();
    dialog.classList.remove('focus-preparing', 'focus-working');
    dialog.replaceChildren();
    const header = node('div', 'focus-window-header'),
      heading = node('h1', '', title);
    heading.tabIndex = -1;
    header.append(
      node('span', 'eyebrow', 'DAYDREAMER · FOCUS MODE'),
      button('Shortcuts', () => api.openShortcuts?.(), 'secondary focus-open-shortcuts'),
      button('Open Focus Audio', () => api.openAudio(), 'secondary focus-open-audio'),
      button('Minimize', minimize, 'focus-minimize'),
    );
    dialog.append(header, heading, node('p', 'focus-save-status', error));
    dialog.querySelector('.focus-save-status').setAttribute('role', 'status');
  }
  function minimize() {
    flowView?.destroy();
    flowView = null;
    flushNote();
    if (session && session.owner === owner) save();
    dialog.close();
    buttons();
    api.refresh();
  }
  function refreshPageSnapshot(p = page()) {
    const choices = focusIntervalNotes(api.getState(), p);
    const entry =
      choices.find((e) => e.id === p.noteId) || choices.find((e) => !e.done) || choices[0];
    if (entry) {
      p.title = entry.title || '';
      p.text = entry.text;
      p.noteId = entry.id;
    } else if (p.practiceNoteId) {
      // Retain the practice snapshot if its source note was removed.
      return;
    } else if (p === session.pages.at(-1)) {
      p.title = '';
      p.text = '';
      p.noteId = null;
    } else {
      const found = resolve(p);
      if (found) {
        p.title = found.entry.title || '';
        p.text = found.entry.text;
      }
    }
  }
  function editNote(host, entry = null, repeatScope = null) {
    if (entry?.repeat && !repeatScope) {
      chooseRepeatScope('Edit', (choice) => editNote(host, entry, choice));
      return;
    }
    const switching = !!noteEditor;
    flushNote();
    if (switching) {
      dialog.querySelector('.focus-notes-section')?.replaceWith(noteSection());
      host = entry
        ? dialog.querySelector(`[data-note-id="${CSS.escape(entry.id)}"] .focus-note`)
        : dialog.querySelector('.focus-add-note');
      if (!host) {
        api.toast('This note has moved or is no longer available in this interval.');
        return;
      }
    }
    const p = page(),
      found = entry ? findFocusNote(api.getState().days, entry.id, p.date) : null;
    if (entry && !found) {
      render();
      api.toast('This note is no longer available.');
      return;
    }
    entry = found?.entry || null;
    if (!host.isConnected) {
      host = entry
        ? dialog.querySelector(`[data-note-id="${CSS.escape(entry.id)}"] .focus-note`)
        : dialog.querySelector('.focus-add-note');
      if (!host) return;
    }
    const date = found?.date || p.date;
    let id = entry?.id || null;
    noteEditor = createNoteEditor({
      entry,
      categories: categoryOptions(api.getState().days, api.getState().settings.tags),
      minute: p.minute,
      label: 'Focus interval note',
      onDuplicate: () => id && api.duplicateNote?.(date, id),
      onChange(values) {
        const result = api.editNote(date, id, p.minute, values, repeatScope || 'one');
        if (result) {
          id = result.id;
          p.noteId = id;
          p.title = values.title;
          p.text = values.text;
          save();
        }
        return !!result;
      },
      onDone() {
        flushNote();
        dialog.querySelector('.focus-notes-section')?.replaceWith(noteSection());
      },
    });
    host.replaceChildren(noteEditor.element);
    noteEditor.focus();
    return noteEditor;
  }
  function noteSignature() {
    const p = page();
    return JSON.stringify({
      page: p.key,
      clock: api.getState().settings.clock,
      entries: focusIntervalNotes(api.getState(), p),
    });
  }
  function noteSection() {
    refreshPageSnapshot();
    const p = page(),
      choices = focusIntervalNotes(api.getState(), p);
    const section = node('section', 'focus-section focus-notes-section'),
      heading = node('div', 'focus-section-heading');
    const addHost = node('div', 'focus-add-note');
    heading.append(
      node('h2', '', 'Workspace'),
      ...(session.practice ? [] : [button('Add a note', () => editNote(addHost))]),
    );
    section.append(
      heading,
      node(
        'p',
        'focus-interval-label',
        session.practice
          ? `${session.practice.minutes}-minute daily practice target · finish when you are ready`
          : `${p.date} · ${timeLabel(p.minute, api.getState().settings.clock)} – ${timeLabel(Math.min(1440, p.minute + (p.interval || session.interval)), api.getState().settings.clock)}`,
      ),
    );
    if (choices.length > 1)
      section.append(
        node(
          'p',
          'field-hint',
          'All notes in this interval. Choose which note receives the session summary.',
        ),
      );
    for (const entry of choices) {
      const card = node(
          'article',
          `focus-note-card${entry.id === p.noteId ? ' selected-focus-note' : ''}`,
        ),
        body = node('div', 'focus-note'),
        tools = node('div', 'focus-note-actions');
      card.dataset.noteId = entry.id;
      card.classList.toggle('focus-note-done', !!entry.done);
      const check = node('input', 'focus-note-check');
      check.type = 'checkbox';
      check.checked = !!entry.done;
      check.setAttribute('aria-label', (entry.done ? 'Reopen note: ' : 'Complete note: ') + (entry.title || 'Untitled note'));
      const setDone = (done) => { flushNote(); if (!api.completeNote?.(p.date, entry.id, done)) check.checked = !!entry.done; refreshNotes(); };
      check.addEventListener('change', () => setDone(check.checked));
      const remove = () => { flushNote(); api.deleteNote?.(p.date, entry.id); refreshNotes(); };
      bindCompletionSwipe(card, () => setDone(true), () => entry.done ? setDone(false) : remove());
      card.append(check);
      const badge = tagBadges(entry);
      if (badge) card.append(badge);
      card.append(
        node('p', 'focus-interval-label', timeLabel(entry.minute, api.getState().settings.clock)),
      );
      if (entry.title) body.append(node('h3', '', entry.title));
      let start = 0;
      for (const line of entry.text.split('\n')) {
        const row = node('div', 'note-line');
        row.style.setProperty('--indent-level', indentLevel(entry.indents, start));
        const task = noteTasks(entry).find((t) => t.start === start),
          anchor = start;
        if (task) {
          const check = node('input', 'line-checkbox');
          check.type = 'checkbox';
          check.checked = task.done;
          check.setAttribute('aria-label', `Complete focus task: ${line}`);
          check.addEventListener('change', () => {
            api.checkTask(p.date, entry.id, anchor);
            refreshPageSnapshot();
            render();
          });
          row.append(check);
        }
        if (!task && entry.bullets?.some((item) => item.start === start)) {
          const marker = node('span', 'bullet-marker', '•');
          marker.setAttribute('aria-hidden', 'true');
          row.append(marker);
        }
        const text = node('span', 'note-text');
        const marks = (entry.format || [])
          .filter((m) => m.start < start + line.length && m.end > start)
          .map((m) => ({
            ...m,
            start: Math.max(0, m.start - start),
            end: Math.min(line.length, m.end - start),
          }));
        renderFormatted(text, line || '\u200b', marks);
        text.classList.toggle('task-completed', !!task?.done);
        row.append(text);
        body.append(row);
        start += line.length + 1;
      }
      card.tabIndex = 0;
      card.setAttribute('role', 'group');
      card.setAttribute(
        'aria-label',
        `Note: ${entry.title || entry.text.split('\n')[0] || 'Untitled note'}. Press Enter to edit.`,
      );
      card.addEventListener('click', (event) => {
        if (event.target.closest('.editor,button,input,select,textarea,a,details,summary')) return;
        editNote(body, entry);
      });
      card.addEventListener('keydown', (event) => {
        if (event.target === card && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          editNote(body, entry);
        }
      });

      if (choices.length > 1) {
        const choose = button(
          entry.id === p.noteId ? 'Session summary note' : 'Use for session summary',
          () => {
            flushNote();
            p.noteId = entry.id;
            refreshPageSnapshot();
            save();
            render();
          },
        );
        choose.setAttribute('aria-pressed', String(entry.id === p.noteId));
        tools.append(choose);
      }
      body.append(attachmentList(entry.attachments));
      bindFileDrop(card, (files) => editNote(body, entry)?.attachFiles(files));
      card.append(body);
      if (tools.childNodes.length) card.append(tools);
      section.append(card);
    }
    if (!choices.length)
      section.append(
        node(
          'p',
          'field-hint',
          'No note is planned for this interval yet. You can add one here.',
        ),
      );
    section.append(addHost);
    notesSignature = noteSignature();
    return section;
  }
  function refreshNotes() {
    syncOutcomeTags();
    if (!session || !dialog.open || transition || noteEditor || session.phase === 'reflect') return;
    const signature = noteSignature();
    if (signature === notesSignature) return;
    const section = dialog.querySelector('.focus-notes-section');
    if (section) {
      section.replaceWith(noteSection());
      if (session.owner === owner) save();
    }
  }
  function flow() {
    if (!session.flow) session.flow = newFlow(noteTags(resolve()?.entry || {}));
    return session.flow;
  }
  function syncOutcomeTags() {
    if (!session || session.phase === 'reflect') return;
    const found = resolve();
    if (!found) return;
    const tags = noteTags(found.entry);
    if (JSON.stringify(flow().tags) !== JSON.stringify(tags)) {
      flow().tags = [...tags];
      noteEditor?.setTags(tags);
      if (session.owner === owner) save();
    }
  }
  function beginFocus() {
    if (!session.practice && session.timing?.mode === 'interval') session.cycle ||= startCycle(session.timing, Date.now());
    for (const input of session.timing?.mode === 'timed'
      ? dialog.querySelectorAll('.focus-timing-controls input')
      : []) {
      if (input.reportValidity && !input.reportValidity()) return;
    }
    if (session.timing?.sound) api.primeTimerSound?.();
    const mantra = dialog.querySelector('.focus-mantra-input');
    if (!session.mantra.trim() && session.cycle?.stage === 'prep' && Date.now() >= session.cycle.deadline) session.mantra = focusMantras(MANTRAS)[0] || 'One thing at a time.';
    if (!session.mantra.trim()) {
      mantra?.setCustomValidity('Choose or write a mantra first.');
      mantra?.reportValidity();
      api.toast('Choose or write a commitment mantra first.');
      return;
    }
    mantra?.setCustomValidity('');
    flowView?.destroy();
    flowView = null;
    flushNote();
    commitFocus(session, api.getState(), Date.now());
    if (session.cycle) session.cycle = beginRound(session.cycle, session.timing, Date.now());
    breakTimer.stop();
    const committed = save();
    transition = true;
    dialog.classList.add('focus-committing');
    dialog.querySelectorAll('button').forEach((b) => (b.disabled = true));
    setTimeout(() => {
      transition = false;
      dialog.classList.remove('focus-committing');
      if (session && dialog.open) render();
      if (committed && session?.phase === 'active')
        window.dispatchEvent(
          new CustomEvent('dayline:effect', { detail: { kind: 'focus-commit' } }),
        );
    }, 1100);
  }
  function prepare() {
    base(voice('focus.preparationHeading'));
    dialog.classList.add('focus-preparing');
    const fields = node('div', 'focus-prep-fields focus-prep-scroll');
    const intention = node('label', 'focus-simple-intention', 'Intention / goal');
    const goal = node('textarea');
    goal.rows = 3;
    goal.value = session.intention || '';
    goal.placeholder = 'What do you want to accomplish?';
    goal.oninput = () => { session.intention = goal.value; save(); };
    intention.append(goal);
    fields.append(intention);
    session.timing ||= sessionTiming(readTiming());
    const settings = node('details', 'focus-prep-settings');
    settings.append(node('summary', '', 'Timer settings'));
    settings.append(timingControls(session.timing, () => {
      if (!session.practice && session.timing.mode === 'interval') {
        session.cycle = startCycle(session.timing, Date.now());
      } else delete session.cycle;
      save();
      tickLabels();
    }));
    if (!session.practice && session.timing.mode === 'interval') {
      session.cycle ||= startCycle(session.timing, Date.now());

      save();
    }
    if (session.cycle) fields.prepend(stageDial('Preparation'), breathingQuote());
    const commitment = node('section', 'focus-commitment');
    commitment.append(node('h2', '', voice('focus.commitmentHeading')));
    const mantra = node('textarea', 'focus-mantra-input');
    mantra.rows = 2;
    mantra.value = session.mantra;
    mantra.setAttribute('aria-label', 'Commitment mantra');
    mantra.addEventListener('input', () => {
      mantra.setCustomValidity('');
      session.mantra = mantra.value;
      save();
    });
    const controls = node('div', 'inline');
    controls.append(
      button('Reshuffle mantra', () => {
        const pool = focusMantras(MANTRAS);
        let next = pool[Math.floor(Math.random() * pool.length)];
        if (next === session.mantra) next = pool[(pool.indexOf(next) + 1) % pool.length];
        session.mantra = next;
        mantra.value = next;
        save();
      }),
      button('Commit', beginFocus, 'primary'),
    );
    controls.prepend(
      button(
        'Cancel preparation',
        () => {
          clear();
          dialog.close();
          buttons();
        },
        'text-button',
      ),
    );
    commitment.append(mantra, controls);
    dialog.append(fields, commitment, settings);
    tickLabels();
  }
  function active() {
    base(voice('focus.activeHeading'));
    dialog.classList.add('focus-working');
    const stats = node('div', 'focus-stats');
    stats.append(node('span', 'focus-elapsed'), node('span', 'focus-live-position'));
    const clockToggle = button(
      flow().hideClock ? 'Show session clock' : 'Hide session clock',
      () => {
        flow().hideClock = !flow().hideClock;
        clockToggle.textContent = flow().hideClock ? 'Show session clock' : 'Hide session clock';
        save();
        tickLabels();
      },
    );
    stats.append(clockToggle);
    if (session.timing?.mode === 'timed' || session.practice) {
      const target = node('p', 'practice-time-target');
      target.setAttribute('role', 'status');
      stats.append(target);
    }
    if (session.cycle) stats.append(node('p', 'focus-next-break', 'Next · ' + (session.cycle.round % session.timing.longEvery === 0 ? session.timing.longBreakMinutes + ' min long break' : session.timing.breakMinutes + ' min short break')));
    const timer = node('section', 'focus-work-timer');
    const dial = node('div', 'focus-work-dial');
    dial.append(node('span', 'focus-work-clock'));
    timer.append(node('h2', '', session.cycle ? 'Round ' + session.cycle.round + ' of ' + (Math.ceil(session.cycle.round / session.timing.rounds) * session.timing.rounds) : 'Work session'), dial, stats);
    if (session.cycle) {
      const controls = node('div', 'focus-timer-controls');
      const pause = button('', () => {
        session.cycle = togglePause(session.cycle, Date.now());
        save();
        syncPause();
        tickLabels();
      });
      const icon = (control, label, path) => {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('aria-hidden', 'true');
        const shape = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        shape.setAttribute('d', path);
        shape.setAttribute('fill', 'none');
        shape.setAttribute('stroke', 'currentColor');
        shape.setAttribute('stroke-width', '2');
        shape.setAttribute('stroke-linecap', 'round');
        shape.setAttribute('stroke-linejoin', 'round');
        svg.append(shape);
        control.replaceChildren(svg);
        control.setAttribute('aria-label', label);
        control.setAttribute('title', label);
      };
      const syncPause = () => {
        const paused = session.cycle.pausedAt !== undefined;
        icon(pause, paused ? 'Resume' : 'Pause', paused ? 'M8 5l12 7-12 7z' : 'M9 5v14M15 5v14');
      };
      syncPause();
      const skip = button('', () => {
        if (!window.confirm('End this work round early and move on?')) return;
        flushNote();
        session.cycle = endRound(session.cycle, session.timing, Date.now());
        save();
        render();
      });
      icon(skip, 'Skip to break', 'M5 5l12 7-12 7zM19 5v14');
      controls.append(pause, skip);
      timer.append(controls);
    }
    const pages = node('div', 'focus-page-nav');
    const previous = button('← Previous interval', () => {
        flushNote();
        session.viewIndex--;
        save();
        render();
      }),
      next = button('Next interval →', () => {
        flushNote();
        session.viewIndex++;
        save();
        render();
      });
    previous.disabled = session.viewIndex === 0;
    next.disabled = session.viewIndex === session.pages.length - 1;
    pages.append(
      previous,
      node('span', '', `${session.viewIndex + 1} / ${session.pages.length}`),
      next,
    );
    if (session.viewIndex !== session.pages.length - 1)
      pages.append(
        button('Return to current interval', () => {
          flushNote();
          session.viewIndex = session.pages.length - 1;
          save();
          render();
        }),
      );
    const workspace = node('section', 'focus-workspace');
    const work = node('section', 'focus-work-note');
    const intention = node('section', 'focus-session-intention');
    intention.append(node('h2', '', 'Session Intention'), node('p', 'focus-intention-display', session.intention?.trim() || 'Focus on the current task.'));
    workspace.append(intention);
    if (session.pages.length > 1) work.append(pages);
    work.append(noteSection());
    const found = resolve(),
      current = session.pages.at(-1);
    if (
      session.viewIndex < session.pages.length - 1 &&
      found &&
      !found.entry.done &&
      current.noteId !== page().noteId
    ) {
      const extend = node('div', 'focus-extend');
      extend.append(
        node(
          'p',
          'field-hint',
          'Continue this unfinished note in the current interval. That interval’s existing notes move together to the next empty slot.',
        ),
        button('Continue this note in current interval', () => {
          flushNote();
          if (
            api.extendNote(
              page().noteId,
              page().date,
              current.date,
              current.minute,
              session.interval,
            )
          ) {
            current.noteId = page().noteId;
            session.viewIndex = session.pages.length - 1;
            refreshPageSnapshot();
            save();
            render();
          }
        }),
      );
      work.append(extend);
    }
    const inspiration = node('section', 'focus-section focus-inspiration-pocket focus-encouragement');
    inspiration.append(
      node('h2', '', voice('focus.inspirationHeading')),
      node('p', 'focus-inspiration'),
    );
    const quickActivities = node('div', 'focus-activity-shortcuts');
    quickActivities.setAttribute('aria-label', 'More activities');
    for (const { id, title } of api.moreActivities?.() || []) {
      const quick = button(title, () => {
        noteEditor?.flush();
        api.openMoreActivity?.(id);
      });
      quick.dataset.moreActivity = id;
      quickActivities.append(quick);
    }
    const activities = node('details', 'focus-work-activities');
    activities.append(node('summary', '', 'More activities'), quickActivities);
    const audioMini = api.audioMiniPlayer?.();
    if (audioMini) {
      timer.append(audioMini);
      dialog.querySelector('.focus-open-audio')?.remove();
    }
    workspace.append(work, timer, inspiration);
    dialog.append(workspace);
    const interruptions = node('section', 'focus-section');
    interruptions.append(
      node('h2', '', 'Interruption log'),
      node('p', 'field-hint', voice('focus.interruptionHint')),
    );
    if (flow().parked.trim()) {
      const before = node('details', 'focus-before-starting');
      before.append(
        node('summary', '', 'Before starting'),
        node('p', 'yearly-copy', flow().parked),
      );
      interruptions.append(before);
    }
    const log = node('textarea', 'focus-log-input');
    log.rows = 3;
    log.placeholder = voice('focus.interruptionPlaceholder');
    log.value = page().log;
    log.setAttribute(
      'aria-label',
      'Interruption log for ' + page().date + ' ' + timeLabel(page().minute),
    );
    const p = page();
    log.addEventListener('input', () => {
      p.log = log.value;
      save();
    });
    interruptions.append(log);
    const footer = node('div', 'focus-work-footer');
    footer.append(button('Finish session', finish, 'primary focus-finish'));
    dialog.append(interruptions, activities, footer);
    tickLabels();
  }
  function finish(at = null, timedOut = false) {
    const endAt = Math.min(
      Number.isFinite(at) ? at : Date.now(),
      session.practice || session.cycle ? Infinity : (workDeadline(session) ?? Infinity),
    );
    syncOutcomeTags();
    flushNote();
    advanceFocus(session, api.getState(), Math.max(session.startedAt, endAt - 1));
    session.endedAt = Math.max(session.startedAt, endAt);
    if (session.cycle?.stage === 'work') session.cycle = { ...session.cycle, workMs: productiveTime(session.cycle, endAt) };
    session.phase = 'reflect';
    const timing = session.timing || sessionTiming(readTiming());
    session.recovery ||= newRecovery(session.endedAt - session.startedAt);
    session.recovery.minutes = sessionBreakSuggestion({ ...session, timing });
    if (timedOut) timing.alerted = true;
    if (!session.cycle && timing.mode === 'timed' && timing.autoBreak && !timing.breakStarted) {
      session.recovery.startTimer = true;
    }
    api.fadeAudio?.()?.catch?.((e) => api.toast(e.message));
    if (
      save() &&
      session.practice &&
      session.endedAt - session.startedAt >= session.practice.minutes * 60000
    )
      api.recordCommitmentCompletion?.(session.practice, session.startedAt, session.endedAt);
    render();
  }
  function reflect() {
    base(voice('focus.reflectionHeading'));
    dialog.append(
      node('p', 'focus-mantra', session.mantra),
      node(
        'p',
        'focus-lead',
        `${durationLabel(session.cycle?.workMs ?? (session.endedAt - session.startedAt))} ${voice('focus.reflectionDurationSuffix')}`,
      ),
    );
    for (const [key, label] of [
      ['progress', 'What moved forward?'],
      ['learned', 'What did you learn, if anything?'],
      ['next', 'Where will you pick up next?'],
    ]) {
      const field = node('label', 'focus-reflection-label', label),
        input = node('textarea');
      input.rows = 3;
      input.value = session.reflection[key];
      input.setAttribute('aria-label', label);
      input.addEventListener('input', () => {
        session.reflection[key] = input.value;
        save();
      });
      field.append(input);
      dialog.append(field);
    }
    session.recovery ||= newRecovery(session.endedAt - session.startedAt);
    const recoveryView = recoverySection(session.recovery, save);
    if (session.timing?.breakStarted) {
      recoveryView.querySelector('[aria-label^="Start the suggested"]')?.parentElement.remove();
      recoveryView.append(node('p', 'focus-recovery-break'));
    }
    dialog.append(recoveryView);
    const controls = node('div', 'inline');
    const saveButton = button('Save reflection & close', () => complete(false), 'primary'),
      skip = button('Skip reflection & close', () => complete(true));
    function complete(skipReflection) {
      if (skipReflection) session.reflection = { progress: '', learned: '', next: '' };
      save();
      let saved = false;
      try {
        saved = api.saveReport(session);
      } catch (cause) {
        error = 'Could not save the session: ' + cause.message;
        status();
        return;
      }
      if (saved) {
        if (
          session.practice &&
          session.endedAt - session.startedAt >= session.practice.minutes * 60000
        )
          api.recordCommitmentCompletion?.(session.practice, session.startedAt, session.endedAt);
        const recovery = session.recovery;
        const breakSound = session.timing?.sound ?? readTiming().sound;
        clear();
        if (recovery.startTimer) {
          if (breakSound) api.primeTimerSound?.();
          breakTimer.start(recovery.minutes, Date.now(), breakSound);
        }
        dialog.close();
        buttons();
        api.refresh();
        api.toast('Focus session saved inside its interval note.');
        if (recovery.celebrate)
          window.dispatchEvent(
            new CustomEvent('dayline:effect', { detail: { kind: 'focus-finish' } }),
          );
      } else {
        error = 'Your session could not be saved. Your draft is kept here so you can try again.';
        status();
      }
    }
    controls.append(saveButton, skip);
    dialog.append(controls);
  }
  function render() {
    if (!session) return;
    refreshPageSnapshot();
    syncOutcomeTags();
    if (session.cycle && ['break', 'checkin'].includes(session.cycle.stage) && session.phase === 'active') cycleRest();
    else if (session.phase === 'prepare') prepare();
    else if (session.phase === 'reflect') reflect();
    else active();
    buttons();
  }
  function clear() {
    flowView?.destroy();
    flowView = null;
    flushNote();
    if (session?.owner === owner) {
      try {
        const draft = JSON.parse(localStorage.getItem(KEY) || 'null');
        if (draft?.owner === owner) localStorage.removeItem(KEY);
      } catch {}
    }
    session = null;
    transition = false;
    dialog.classList.remove('focus-committing');
  }
  function recover() {
    dialog.replaceChildren(
      node('h1', '', 'Recover your Focus draft'),
      node('p', '', 'This draft could not be read. Download it before starting fresh.'),
    );
    dialog.append(
      button('Download draft', () => {
        const raw = localStorage.getItem(KEY) || '';
        const url = URL.createObjectURL(new Blob([raw], { type: 'application/json' })),
          a = node('a');
        a.href = url;
        a.download = 'dayline-focus-recovery.json';
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }),
      button('Discard draft and start fresh', () => {
        localStorage.removeItem(KEY);
        unreadable = false;
        dialog.close();
        start();
      }),
      button('Close', () => dialog.close()),
    );
    dialog.showModal();
  }
  function start() {
    if (unreadable) {
      recover();
      return;
    }
    api.flushEditor();
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) session = validFocusDraft(JSON.parse(raw));
    } catch {
      unreadable = true;
      recover();
      return;
    }
    if (!session) {
      session = newFocus(api.getState(), Date.now(), crypto.randomUUID(), owner);
      session.timing = sessionTiming(readTiming());
      session.mantra = focusMantras(MANTRAS)[0];
    }
    open();
  }
  function open() {
    if (!session) return;
    if (session.timing?.sound) api.primeTimerSound?.();
    api.flushEditor();
    session.owner = owner;
    advanceFocus(session, api.getState(), Date.now());
    save(true);
    render();
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    tick();
    buttons();
  }
  launch.addEventListener('click', start);
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    minimize();
  });
  dialog.addEventListener('close', buttons);
  // Only a gesture that starts and ends on the backdrop minimizes the session.
  // Selecting text or dragging a control out of the window must not dismiss it.
  let backdropPress = false;
  function onBackdrop(event) {
    const rect = dialog.getBoundingClientRect();
    return (
      event.target === dialog &&
      (event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom)
    );
  }
  dialog.addEventListener('pointerdown', (event) => {
    backdropPress = event.isPrimary && event.button === 0 && onBackdrop(event);
  });
  dialog.addEventListener('pointercancel', () => {
    backdropPress = false;
  });
  dialog.addEventListener('click', (event) => {
    const dismiss = backdropPress && onBackdrop(event);
    backdropPress = false;
    if (dismiss) minimize();
  });
  function stageDial(label) {
    const section = node('section', 'focus-stage-timer');
    const dial = node('div', 'focus-work-dial');
    dial.append(node('span', 'focus-work-clock'));
    section.append(node('h2', '', label), dial);
    return section;
  }
  function breathingQuote() {
    const ideas = focusIdeas(INSPIRATION);
    return node('blockquote', 'focus-breathing-quote', ideas[session.seed % ideas.length]);
  }
  function cycleRest() {
    base(session.cycle.stage === 'checkin' ? 'Round goal reached' : 'Time to rest');
    const restClock = node('p', 'focus-cycle-clock focus-rest-clock');
    restClock.setAttribute('data-stage', session.cycle.stage);
    if (session.cycle.stage === 'break') dialog.append(stageDial('Rest'), breathingQuote());
    else dialog.append(restClock);
    if (session.cycle.stage === 'break') dialog.append(button(session.cycle.pausedAt === undefined ? 'Pause break' : 'Resume break', () => { session.cycle = togglePause(session.cycle, Date.now()); save(); render(); }));
    const next = () => {
      session.cycle = session.cycle.stage === 'checkin'
        ? startBreak(session.cycle, session.timing, Date.now())
        : beginRound(session.cycle, session.timing, Date.now(), session.cycle.round + 1);
      save();
      render();
    };
    dialog.append(button(session.cycle.stage === 'checkin' ? 'Keep going' : 'Skip break', next), button('Finish session', () => finish(), 'primary'));
    tickLabels();
  }
  function tickLabels() {
    if (!session) return;
    const cycleClock = dialog.querySelector('.focus-cycle-clock');
    if (cycleClock && session.cycle) cycleClock.textContent = 'Round ' + session.cycle.round + ' · ' + (session.cycle.stage === 'checkin' ? 'Choose whether to continue' : durationLabel(cycleRemaining(session.cycle, Date.now())));
    const elapsed = Math.max(
      0,
      (session.endedAt || Date.now()) - (session.startedAt || Date.now()),
    );
    const dial = dialog.querySelector('.focus-work-dial');
    if (cycleClock) cycleClock.setAttribute('data-paused', String(session.cycle?.pausedAt !== undefined));
    if (dial) {
      dial.setAttribute('data-paused', String(session.cycle?.pausedAt !== undefined));
      const deadline = session.cycle?.deadline ?? workDeadline(session);
      const total = (session.cycle?.stage === 'prep' ? session.timing.prepMinutes : session.cycle?.stage === 'break' ? (session.cycle.round % session.timing.longEvery === 0 ? session.timing.longBreakMinutes : session.timing.breakMinutes) : session.timing?.workMinutes || 25) * 60000;
      const remaining = session.cycle ? cycleRemaining(session.cycle, Date.now()) : deadline === null ? elapsed : Math.max(0, deadline - Date.now());
      const seconds = Math.ceil(remaining / 1000);
      dial.querySelector('.focus-work-clock').textContent = String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
      dial.style.setProperty('--focus-progress', String(deadline === null ? 100 : Math.max(0, Math.min(100, remaining / total * 100))) + '%');
    }
    const elapsedNode = dialog.querySelector('.focus-elapsed');
    if (elapsedNode) elapsedNode.hidden = !!session.flow?.hideClock;
    if (elapsedNode) elapsedNode.textContent = session.cycle ? 'Focused · ' + durationLabel(focusTimeSummary(session).workMs) + ' · Session · ' + durationLabel(elapsed) : 'Session · ' + durationLabel(elapsed);
    const position = dialog.querySelector('.focus-live-position');
    if (position)
      position.textContent = session.practice
        ? 'Daily practice · ' + session.practice.title
        : session.viewIndex === session.pages.length - 1
          ? 'Current interval'
          : 'Reviewing an earlier interval';
    const target = dialog.querySelector('.practice-time-target');
    const deadline = workDeadline(session);
    if (target && deadline !== null && !session.cycle) {
      const remaining = Math.max(0, deadline - Date.now());
      target.textContent =
        session.practice && remaining === 0
          ? `Target reached · ${durationLabel(Math.max(0, Date.now() - deadline))} overtime. Finish when ready; your break will reflect actual time worked.`
          : `Time remaining · ${durationLabel(remaining)}`;
      target.hidden = !!session.flow?.hideClock;
    }
    const breakLabel = dialog.querySelector('.focus-recovery-break');
    if (breakLabel) {
      const remaining = breakTimer.remaining();
      breakLabel.textContent =
        remaining === null
          ? 'Break timer dismissed.'
          : remaining > 0
            ? `Break · ${durationLabel(remaining)}`
            : 'Break complete · return when ready';
    }
    const idea = dialog.querySelector('.focus-inspiration');
    if (idea)
      idea.textContent =
        focusIdeas(INSPIRATION)[
          (session.seed + Math.floor(elapsed / 600000)) % focusIdeas(INSPIRATION).length
        ];
    buttons();
  }
  function tick() {
    if (!session) return;
    if (session.cycle && session.owner === owner && session.phase !== 'reflect' && !transition && !document.querySelector('#planner')?.hidden) {
      const previous = session.cycle;
      const now = Date.now();
      if (previous.pausedAt === undefined && cycleRemaining(previous, now) === 0) {
        if (previous.stage === 'prep') beginFocus();
        else {
          const next = advanceCycle(previous, session.timing, now);
          if (next !== previous) {
            flushNote();
            session.cycle = next;
            save();
            if (dialog.open) render();
            if (session.timing.sound) api.ringTimer?.(previous.stage === 'work' ? 'Work round complete' : 'Break complete');
          }
        }
      }
    }
    if (
      !session.cycle && session.owner === owner &&
      !document.querySelector('#planner')?.hidden &&
      timerDue(session, Date.now())
    ) {
      const ring = session.timing.sound;
      if (session.practice) {
        session.timing.alerted = true;
        if (save())
          api.recordCommitmentCompletion?.(
            session.practice,
            session.startedAt,
            workDeadline(session),
          );
        api.toast('Practice target reached. Keep going if you are in flow, or finish for a break.');
      } else finish(workDeadline(session), true);
      if (ring) api.ringTimer?.(session.practice ? 'Practice target reached' : 'Focus time is up');
    }
    if (!session.practice && session.owner === owner && session.phase !== 'reflect' && (!session.cycle || (session.cycle.stage === 'work' && session.cycle.pausedAt === undefined))) {
      const slot = api.getState(),
        last = session.pages.at(-1).key;
      // Flush an open note before changing its interval page.
      const now = new Date(),
        key = `${dayKey(now)}:${bucket(now.getHours() * 60 + now.getMinutes(), slot.settings.interval)}:${slot.settings.interval}`;
      if (last !== key) {
        flushNote();
        if (advanceFocus(session, slot, Date.now())) {
          save();
          if (
            dialog.open &&
            !transition &&
            !dialog.querySelector('.focus-help-sections')?.contains(document.activeElement)
          )
            render();
        }
      }
    }
    refreshNotes();
    tickLabels();
  }
  setInterval(tick, 1000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) tick();
  });
  window.addEventListener('pagehide', () => {
    flushNote();
    if (session?.owner === owner) save();
  });
  window.addEventListener('storage', (event) => {
    if (event.key !== KEY) return;
    try {
      const incoming = event.newValue ? validFocusDraft(JSON.parse(event.newValue)) : null;
      if (incoming?.owner === owner) return;
      flushNote();
      session = incoming;
      dialog.close();
      buttons();
    } catch {
      error = 'A focus draft from another tab could not be read.';
      status();
    }
  });
  window.addEventListener('dayline:appearance', () => {
    if (session && dialog.open && !transition) render();
  });
  window.addEventListener('dayline:notes-changed', refreshNotes);
  buttons();
  return {
    startPractice(practice) {
      api.flushEditor();
      let stored;
      try {
        stored = localStorage.getItem(KEY);
      } catch {
        api.toast('Focus storage is unavailable. No practice was started.');
        return false;
      }
      let canRetarget = false;
      try {
        const saved = stored ? validFocusDraft(JSON.parse(stored)) : null;
        canRetarget =
          session?.phase === 'prepare' &&
          session.owner === owner &&
          (!saved ||
            (saved.id === session.id && saved.owner === owner && saved.phase === 'prepare'));
      } catch {
        /* Unreadable drafts retain the existing recovery path. */
      }
      if (unreadable || ((session || stored) && !canRetarget)) {
        api.toast('Finish your existing Focus Session before starting a daily practice.');
        start();
        return false;
      }
      flushNote();
      const previous = session ? structuredClone(session) : null;
      function restorePrevious() {
        session = previous;
        try {
          if (stored) localStorage.setItem(KEY, stored);
          else localStorage.removeItem(KEY);
        } catch {
          api.toast('Focus draft storage could not be restored. Keep this tab open.');
        }
        buttons();
      }
      const now = Date.now();
      session = newPracticeFocus(
        api.getState(),
        practice,
        now,
        previous?.id || crypto.randomUUID(),
        crypto.randomUUID(),
        owner,
        readTiming(),
      );
      if (previous?.flow) session.flow = previous.flow;
      session.mantra = previous?.mantra?.trim() || focusMantras(MANTRAS)[0];
      if (!save()) {
        restorePrevious();
        api.toast('Could not save the Focus draft. No practice was started.');
        return false;
      }
      if (!api.createPracticeNote(session.pages[0], session.practice)) {
        restorePrevious();
        return false;
      }
      render();
      if (!dialog.open) dialog.showModal();
      dialog.scrollTop = 0;
      buttons();
      return true;
    },
    refresh() {
      buttons();
      refreshNotes();
    },
    minimize,
  };
}
