import {
  parse,
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  addWeeks,
  isBefore,
  isAfter,
  isEqual,
  getDay,
  isToday,
  differenceInCalendarDays,
  isSameMonth,
} from 'date-fns';
import { ja } from 'date-fns/locale';

export const DATE_FORMAT = 'yyyy-MM-dd';
export const DISPLAY_DATE_FORMAT = 'M月d日';
export const DISPLAY_MONTH_FORMAT = 'yyyy年M月';

/** Parse a YYYY-MM-DD string as local time (avoids UTC off-by-one) */
export function parseDate(dateStr: string): Date {
  return parse(dateStr, DATE_FORMAT, new Date());
}

/** Format a Date to YYYY-MM-DD */
export function formatDate(date: Date): string {
  return format(date, DATE_FORMAT);
}

/** Format a Date for display */
export function formatDisplayDate(date: Date): string {
  return format(date, DISPLAY_DATE_FORMAT, { locale: ja });
}

/** Format a month for display */
export function formatDisplayMonth(date: Date): string {
  return format(date, DISPLAY_MONTH_FORMAT, { locale: ja });
}

/** Get all days to display in the calendar grid for a given month */
export function getCalendarDays(year: number, month: number): Date[] {
  const monthStart = startOfMonth(new Date(year, month - 1));
  const monthEnd = endOfMonth(monthStart);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 0 }); // Sunday
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });

  const days: Date[] = [];
  let cursor = gridStart;
  while (!isAfter(cursor, gridEnd)) {
    days.push(cursor);
    cursor = addDays(cursor, 1);
  }
  return days;
}

/** Get window start and end for a calendar month grid */
export function getCalendarWindow(year: number, month: number): { start: Date; end: Date } {
  const monthStart = startOfMonth(new Date(year, month - 1));
  const monthEnd = endOfMonth(monthStart);
  return {
    start: startOfWeek(monthStart, { weekStartsOn: 0 }),
    end: endOfWeek(monthEnd, { weekStartsOn: 0 }),
  };
}

/** Today as YYYY-MM-DD */
export function todayStr(): string {
  return formatDate(new Date());
}

/** Compare two date strings */
export function isDateBefore(a: string, b: string): boolean {
  return isBefore(parseDate(a), parseDate(b));
}

export function isDateAfter(a: string, b: string): boolean {
  return isAfter(parseDate(a), parseDate(b));
}

export function isDateEqual(a: string, b: string): boolean {
  return isEqual(parseDate(a), parseDate(b));
}

export function isDateToday(dateStr: string): boolean {
  return isToday(parseDate(dateStr));
}

export function isDateInCurrentMonth(dateStr: string, year: number, month: number): boolean {
  return isSameMonth(parseDate(dateStr), new Date(year, month - 1));
}

/** Get day of week (0=Sun) for a date string */
export function getDayOfWeek(dateStr: string): number {
  return getDay(parseDate(dateStr));
}

/** Add days to a date string */
export function addDaysToStr(dateStr: string, n: number): string {
  return formatDate(addDays(parseDate(dateStr), n));
}

/** Add months to a date string */
export function addMonthsToStr(dateStr: string, n: number): string {
  return formatDate(addMonths(parseDate(dateStr), n));
}

/** Add weeks to a date string */
export function addWeeksToStr(dateStr: string, n: number): string {
  return formatDate(addWeeks(parseDate(dateStr), n));
}

/** Add N weekdays (Mon-Fri) to a date */
export function addWeekdays(date: Date, n: number): Date {
  let remaining = n;
  let cur = date;
  while (remaining > 0) {
    cur = addDays(cur, 1);
    const dow = getDay(cur);
    if (dow !== 0 && dow !== 6) remaining--;
  }
  return cur;
}

/** Days difference (positive if b is after a) */
export function daysDiff(a: string, b: string): number {
  return differenceInCalendarDays(parseDate(b), parseDate(a));
}

/** Start of this week (Sunday) */
export function startOfThisWeek(): string {
  return formatDate(startOfWeek(new Date(), { weekStartsOn: 0 }));
}

/** End of this week (Saturday) */
export function endOfThisWeek(): string {
  return formatDate(endOfWeek(new Date(), { weekStartsOn: 0 }));
}

/** Start of this month */
export function startOfThisMonth(): string {
  return formatDate(startOfMonth(new Date()));
}

/** End of this month */
export function endOfThisMonth(): string {
  return formatDate(endOfMonth(new Date()));
}

const WEEKDAY_LABELS = ['日', '月', '火', '水', '木', '金', '土'];
export function getWeekdayLabel(dow: number): string {
  return WEEKDAY_LABELS[dow];
}
