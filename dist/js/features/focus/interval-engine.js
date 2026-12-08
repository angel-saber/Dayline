// Pure interval clock. All timestamps are supplied by the caller.
const minute = 60000;
export function startCycle(timing, now) {
  return { round: 1, stage: 'prep', deadline: now + timing.prepMinutes * minute, workMs: 0 };
}
export function beginRound(cycle, timing, now, round = cycle.round) {
  const { pausedAt, ...rest } = cycle;
  return { ...rest, round, stage: 'work', workStarted: now, deadline: now + timing.workMinutes * minute };
}
export function remaining(cycle, now) {
  return Math.max(0, cycle.deadline - (cycle.pausedAt ?? now));
}
export function productiveTime(cycle, now) {
  return (cycle.workMs || 0) + (cycle.stage === 'work' ? Math.max(0, Math.min(cycle.pausedAt ?? now, cycle.deadline) - cycle.workStarted) : 0);
}
export function togglePause(cycle, now) {
  if (cycle.stage !== 'work' && cycle.stage !== 'break' && cycle.stage !== 'prep') return cycle;
  if (cycle.pausedAt === undefined) return { ...cycle, pausedAt: now };
  const { pausedAt, ...rest } = cycle;
  const delta = Math.max(0, now - pausedAt);
  return { ...rest, deadline: cycle.deadline + delta, ...(cycle.stage === 'work' ? { workStarted: cycle.workStarted + delta } : {}) };
}
export function startBreak(cycle, timing, now) {
  const { pausedAt, ...rest } = cycle;
  const long = cycle.round % timing.longEvery === 0;
  return { ...rest, stage: 'break', deadline: now + (long ? timing.longBreakMinutes : timing.breakMinutes) * minute };
}
export function endRound(cycle, timing, now) {
  if (cycle.stage !== 'work') return cycle;
  const { pausedAt, ...rest } = cycle;
  const next = { ...rest, workMs: productiveTime(cycle, now) };
  return cycle.round % timing.rounds === 0
    ? { ...next, stage: 'checkin', deadline: now }
    : startBreak(next, timing, now);
}
export function advanceCycle(cycle, timing, now) {
  if (cycle.pausedAt !== undefined || remaining(cycle, now) > 0) return cycle;
  if (cycle.stage === 'prep') return beginRound(cycle, timing, now);
  if (cycle.stage === 'work') return endRound(cycle, timing, now);
  if (cycle.stage === 'break') return beginRound(cycle, timing, now, cycle.round + 1);
  return cycle;
}
