/**
 * Pure, DST-safe consecutive local-day streak calculation.
 *
 * Uses Intl.DateTimeFormat("en-CA", { timeZone }) to convert an instant to a
 * YYYY-MM-DD calendar date in the user's local timezone, then compares dates via
 * UTC midnight epochs so DST transitions (23h / 25h days) never cause off-by-one bugs.
 */

const LOCAL_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 86_400_000;

export function isValidTimeZone(timeZone: string): boolean {
  if (!timeZone || typeof timeZone !== "string" || timeZone.length > 64) {
    return false;
  }
  try {
    Intl.DateTimeFormat("en-US", { timeZone });
    return true;
  } catch {
    return false;
  }
}

export function normalizeTimeZone(timeZone?: string | null): string {
  if (timeZone && isValidTimeZone(timeZone)) {
    return timeZone;
  }
  return "UTC";
}

export function formatLocalDate(date: Date, timeZone: string): string {
  const tz = normalizeTimeZone(timeZone);
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const parts = formatter.formatToParts(date);
  const year = parts.find((p) => p.type === "year")?.value ?? "1970";
  const month = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

function parseDateToUtcEpoch(localDate: string): number | null {
  const match = LOCAL_DATE_PATTERN.exec(localDate);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return Date.UTC(year, month - 1, day);
}

export function calendarDayDiff(fromLocalDate: string, toLocalDate: string): number | null {
  const fromMs = parseDateToUtcEpoch(fromLocalDate);
  const toMs = parseDateToUtcEpoch(toLocalDate);
  if (fromMs === null || toMs === null) return null;
  return Math.round((toMs - fromMs) / MS_PER_DAY);
}

export interface StreakInput {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  now: Date;
  timeZone: string;
}

export interface StreakResult {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string;
  incremented: boolean;
  reset: boolean;
}

export function computeNextStreak(input: StreakInput): StreakResult {
  const todayLocal = formatLocalDate(input.now, input.timeZone);
  const current = Math.max(0, Math.floor(input.currentStreak));
  const longest = Math.max(0, Math.floor(input.longestStreak));

  if (!input.lastActiveDate) {
    return {
      currentStreak: 1,
      longestStreak: Math.max(longest, 1),
      lastActiveDate: todayLocal,
      incremented: true,
      reset: false,
    };
  }

  const diff = calendarDayDiff(input.lastActiveDate, todayLocal);

  if (diff === null) {
    return {
      currentStreak: 1,
      longestStreak: Math.max(longest, 1),
      lastActiveDate: todayLocal,
      incremented: true,
      reset: true,
    };
  }

  // Same local day (or clock slightly behind last recorded active date): no change.
  if (diff <= 0) {
    return {
      currentStreak: current === 0 ? 1 : current,
      longestStreak: Math.max(longest, current === 0 ? 1 : current),
      lastActiveDate: diff === 0 ? todayLocal : input.lastActiveDate,
      incremented: false,
      reset: false,
    };
  }

  // Consecutive local day: extend streak.
  if (diff === 1) {
    const next = current + 1;
    return {
      currentStreak: next,
      longestStreak: Math.max(longest, next),
      lastActiveDate: todayLocal,
      incremented: true,
      reset: false,
    };
  }

  // Gap of 2+ local days: reset streak to 1.
  return {
    currentStreak: 1,
    longestStreak: Math.max(longest, 1),
    lastActiveDate: todayLocal,
    incremented: true,
    reset: current > 0,
  };
}

/**
 * Returns the effective active streak for display (0 if the user missed yesterday).
 */
export function getActiveStreak(
  currentStreak: number,
  lastActiveDate: string | null,
  now: Date,
  timeZone: string
): number {
  if (!lastActiveDate || currentStreak <= 0) return 0;
  const todayLocal = formatLocalDate(now, timeZone);
  const diff = calendarDayDiff(lastActiveDate, todayLocal);
  if (diff === null || diff > 1) return 0;
  return currentStreak;
}
