// Japanese national holidays using @holiday-jp/holiday_jp
// Falls back to empty map if package unavailable

let HolidayJp: any = null;

async function loadHolidayJp() {
  try {
    const mod = await import('@holiday-jp/holiday_jp');
    HolidayJp = mod.default ?? mod;
  } catch {
    HolidayJp = null;
  }
}

// Load eagerly (non-blocking)
loadHolidayJp();

import { parseDate, formatDate } from './dateUtils';
import { addDays, endOfMonth, startOfMonth } from 'date-fns';

/** Returns a map of { 'YYYY-MM-DD': '祝日名' } for the given month */
export function getHolidaysInMonth(year: number, month: number): Map<string, string> {
  const map = new Map<string, string>();
  if (!HolidayJp) return map;

  try {
    const start = startOfMonth(new Date(year, month - 1));
    const end = endOfMonth(start);
    const holidays = HolidayJp.between(start, end);

    for (const h of holidays) {
      // h.date may be a Date or string
      const d = h.date instanceof Date ? h.date : parseDate(h.date);
      map.set(formatDate(d), h.name);
    }
  } catch {
    // silently ignore
  }
  return map;
}

/** Check if a specific date string is a holiday */
export function getHolidayName(dateStr: string, holidayMap: Map<string, string>): string | undefined {
  return holidayMap.get(dateStr);
}

// Synchronous fallback: hardcoded 2024–2026 holidays for reliability
const HARDCODED_HOLIDAYS: Record<string, string> = {
  // 2024
  '2024-01-01': '元日',
  '2024-01-08': '成人の日',
  '2024-02-11': '建国記念の日',
  '2024-02-12': '建国記念の日 振替休日',
  '2024-02-23': '天皇誕生日',
  '2024-03-20': '春分の日',
  '2024-04-29': '昭和の日',
  '2024-05-03': '憲法記念日',
  '2024-05-04': 'みどりの日',
  '2024-05-05': 'こどもの日',
  '2024-05-06': 'こどもの日 振替休日',
  '2024-07-15': '海の日',
  '2024-08-11': '山の日',
  '2024-08-12': '山の日 振替休日',
  '2024-09-16': '敬老の日',
  '2024-09-22': '秋分の日',
  '2024-09-23': '秋分の日',
  '2024-10-14': 'スポーツの日',
  '2024-11-03': '文化の日',
  '2024-11-04': '文化の日 振替休日',
  '2024-11-23': '勤労感謝の日',
  // 2025
  '2025-01-01': '元日',
  '2025-01-13': '成人の日',
  '2025-02-11': '建国記念の日',
  '2025-02-23': '天皇誕生日',
  '2025-02-24': '天皇誕生日 振替休日',
  '2025-03-20': '春分の日',
  '2025-04-29': '昭和の日',
  '2025-05-03': '憲法記念日',
  '2025-05-04': 'みどりの日',
  '2025-05-05': 'こどもの日',
  '2025-05-06': 'こどもの日 振替休日',
  '2025-07-21': '海の日',
  '2025-08-11': '山の日',
  '2025-09-15': '敬老の日',
  '2025-09-23': '秋分の日',
  '2025-10-13': 'スポーツの日',
  '2025-11-03': '文化の日',
  '2025-11-23': '勤労感謝の日',
  '2025-11-24': '勤労感謝の日 振替休日',
  // 2026
  '2026-01-01': '元日',
  '2026-01-12': '成人の日',
  '2026-02-11': '建国記念の日',
  '2026-02-23': '天皇誕生日',
  '2026-03-20': '春分の日',
  '2026-04-29': '昭和の日',
  '2026-05-03': '憲法記念日',
  '2026-05-04': 'みどりの日',
  '2026-05-05': 'こどもの日',
  '2026-07-20': '海の日',
  '2026-08-11': '山の日',
  '2026-09-21': '敬老の日',
  '2026-09-23': '秋分の日',
  '2026-10-12': 'スポーツの日',
  '2026-11-03': '文化の日',
  '2026-11-23': '勤労感謝の日',
};

export function getHolidaysInMonthSync(year: number, month: number): Map<string, string> {
  const map = new Map<string, string>();
  const prefix = `${year}-${String(month).padStart(2, '0')}`;
  for (const [date, name] of Object.entries(HARDCODED_HOLIDAYS)) {
    if (date.startsWith(prefix)) {
      map.set(date, name);
    }
  }
  // Also try the async-loaded library data
  if (HolidayJp) {
    try {
      const start = startOfMonth(new Date(year, month - 1));
      const end = endOfMonth(start);
      const holidays = HolidayJp.between(start, end);
      for (const h of holidays) {
        const d = h.date instanceof Date ? h.date : new Date(h.date);
        const key = formatDate(d);
        map.set(key, h.name);
      }
    } catch {
      // keep hardcoded
    }
  }
  return map;
}
