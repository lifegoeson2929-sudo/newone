import { addDays, addMonths, addWeeks, getDay, isAfter, isBefore, isEqual, min } from 'date-fns';
import { Task, CalendarEvent, TaskOccurrence, RecurringRule } from '../types';
import { parseDate, formatDate, addWeekdays } from './dateUtils';

function makeOccurrence(
  item: Task | CalendarEvent,
  occurrenceDate: string
): TaskOccurrence {
  const isTask = item.type === 'task';
  const task = isTask ? (item as Task) : null;

  // Apply occurrence-level status override
  let status: TaskOccurrence['status'] = undefined;
  if (isTask && task) {
    const override = task.occurrenceOverrides[occurrenceDate];
    status = override ? override.status : task.status;
  }

  return {
    taskId: item.id,
    type: item.type,
    occurrenceDate,
    isRecurring: item.recurring.frequency !== 'none',
    title: item.title,
    status,
    projectId: isTask && task ? task.projectId : undefined,
    startTime: item.startTime,
    endTime: item.endTime,
    endDate: item.endDate,
    order: item.order,
    blocker: isTask && task ? task.blocker : undefined,
  };
}

/** Advance cursor to next occurrence after current based on recurring rule */
function nextOccurrence(cursor: Date, rule: RecurringRule): Date {
  switch (rule.frequency) {
    case 'daily':
      return addDays(cursor, 1);

    case 'weekly-same':
      return addWeeks(cursor, 1);

    case 'weekly-select': {
      const weekdays = rule.weekdays ?? [];
      if (weekdays.length === 0) return addDays(cursor, 1);
      let next = addDays(cursor, 1);
      // Find next day that is in the selected weekdays
      for (let i = 0; i < 7; i++) {
        if (weekdays.includes(getDay(next))) return next;
        next = addDays(next, 1);
      }
      return next;
    }

    case 'monthly':
      return addMonths(cursor, 1);

    case 'weekday-n-days': {
      const n = rule.interval ?? 1;
      return addWeekdays(cursor, n);
    }

    default:
      return addDays(cursor, 1);
  }
}

/** Align cursor to the first valid occurrence >= windowStart and >= startDate */
function alignCursor(startDate: Date, windowStart: Date, rule: RecurringRule): Date {
  const effectiveStart = isAfter(windowStart, startDate) ? windowStart : startDate;

  if (rule.frequency === 'weekly-select') {
    const weekdays = rule.weekdays ?? [];
    if (weekdays.length === 0) return effectiveStart;

    // Find first valid weekday >= effectiveStart
    let cursor = effectiveStart;
    for (let i = 0; i < 7; i++) {
      if (weekdays.includes(getDay(cursor))) return cursor;
      cursor = addDays(cursor, 1);
    }
    return cursor;
  }

  if (rule.frequency === 'weekly-same') {
    // Align to the same day of week as startDate
    const targetDow = getDay(startDate);
    let cursor = effectiveStart;
    for (let i = 0; i < 7; i++) {
      if (getDay(cursor) === targetDow) return cursor;
      cursor = addDays(cursor, 1);
    }
    return cursor;
  }

  if (rule.frequency === 'monthly') {
    // Align to same day-of-month as startDate
    const targetDay = startDate.getDate();
    let cursor = new Date(effectiveStart.getFullYear(), effectiveStart.getMonth(), targetDay);
    if (isBefore(cursor, effectiveStart)) {
      cursor = addMonths(cursor, 1);
    }
    return cursor;
  }

  // For daily and weekday-n-days, start from effectiveStart
  return effectiveStart;
}

/** Expand a recurring task/event into occurrences within [windowStart, windowEnd] */
export function expandRecurring(
  item: Task | CalendarEvent,
  windowStart: Date,
  windowEnd: Date
): TaskOccurrence[] {
  const startDate = parseDate(item.startDate);

  if (item.recurring.frequency === 'none') {
    // Non-recurring: just check if startDate is within window
    if (
      (isAfter(startDate, windowEnd) || isEqual(startDate, windowEnd)) &&
      !isEqual(startDate, windowEnd)
    ) {
      return [];
    }
    if (isBefore(startDate, windowStart) && !isEqual(startDate, windowStart)) {
      // Check if it's a multi-day event that overlaps with window
      if (item.endDate) {
        const endDate = parseDate(item.endDate);
        if (isBefore(endDate, windowStart)) return [];
      } else {
        return [];
      }
    }
    return [makeOccurrence(item, item.startDate)];
  }

  const rule = item.recurring;
  const ruleEnd = rule.endDate
    ? min([parseDate(rule.endDate), windowEnd])
    : windowEnd;

  // Don't expand if task starts after window ends
  if (isAfter(startDate, windowEnd)) return [];

  const occurrences: TaskOccurrence[] = [];
  let cursor = alignCursor(startDate, windowStart, rule);

  let safety = 0;
  const MAX_ITER = 500;

  while (!isAfter(cursor, ruleEnd) && safety < MAX_ITER) {
    safety++;
    if (!isBefore(cursor, windowStart)) {
      occurrences.push(makeOccurrence(item, formatDate(cursor)));
    }
    cursor = nextOccurrence(cursor, rule);
  }

  return occurrences;
}

/** Build a map of { dateStr: TaskOccurrence[] } for all tasks/events in a window */
export function buildOccurrenceMap(
  tasks: Task[],
  events: CalendarEvent[],
  windowStart: Date,
  windowEnd: Date
): Map<string, TaskOccurrence[]> {
  const map = new Map<string, TaskOccurrence[]>();

  for (const item of [...tasks, ...events]) {
    const occs = expandRecurring(item, windowStart, windowEnd);
    for (const occ of occs) {
      const existing = map.get(occ.occurrenceDate) ?? [];
      existing.push(occ);
      map.set(occ.occurrenceDate, existing);
    }
  }

  // Sort each day by order
  for (const [date, occs] of map) {
    map.set(date, occs.sort((a, b) => a.order - b.order));
  }

  return map;
}
