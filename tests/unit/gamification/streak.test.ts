import { describe, expect, it } from "vitest";
import {
  calendarDayDiff,
  computeNextStreak,
  formatLocalDate,
  getActiveStreak,
  isValidTimeZone,
  normalizeTimeZone,
} from "@/domain/gamification/streak";

describe("Timezone-safe streak calculations", () => {
  it("validates IANA timezones safely", () => {
    expect(isValidTimeZone("Asia/Kolkata")).toBe(true);
    expect(isValidTimeZone("America/New_York")).toBe(true);
    expect(isValidTimeZone("Mars/Olympus_Mons")).toBe(false);
    expect(normalizeTimeZone("Invalid/Zone")).toBe("UTC");
  });

  it("formats UTC instants to the correct local calendar date", () => {
    // 2026-12-19 20:00 UTC is already 2026-12-20 01:30 IST (+05:30)
    const instant = new Date("2026-12-19T20:00:00.000Z");
    expect(formatLocalDate(instant, "UTC")).toBe("2026-12-19");
    expect(formatLocalDate(instant, "Asia/Kolkata")).toBe("2026-12-20");
    expect(formatLocalDate(instant, "America/Los_Angeles")).toBe("2026-12-19");
  });

  it("starts a streak at 1 on the first XP action", () => {
    const result = computeNextStreak({
      currentStreak: 0,
      longestStreak: 0,
      lastActiveDate: null,
      now: new Date("2026-12-19T12:00:00.000Z"),
      timeZone: "UTC",
    });
    expect(result).toEqual({
      currentStreak: 1,
      longestStreak: 1,
      lastActiveDate: "2026-12-19",
      incremented: true,
      reset: false,
    });
  });

  it("keeps the streak unchanged on the same local day", () => {
    const result = computeNextStreak({
      currentStreak: 4,
      longestStreak: 6,
      lastActiveDate: "2026-12-19",
      now: new Date("2026-12-19T23:45:00.000Z"),
      timeZone: "UTC",
    });
    expect(result.currentStreak).toBe(4);
    expect(result.longestStreak).toBe(6);
    expect(result.incremented).toBe(false);
    expect(result.reset).toBe(false);
  });

  it("increments streak on consecutive local days", () => {
    const result = computeNextStreak({
      currentStreak: 4,
      longestStreak: 4,
      lastActiveDate: "2026-12-19",
      now: new Date("2026-12-20T00:05:00.000Z"),
      timeZone: "UTC",
    });
    expect(result).toEqual({
      currentStreak: 5,
      longestStreak: 5,
      lastActiveDate: "2026-12-20",
      incremented: true,
      reset: false,
    });
  });

  it("resets streak to 1 after missing a full local day while keeping longestStreak", () => {
    const result = computeNextStreak({
      currentStreak: 7,
      longestStreak: 7,
      lastActiveDate: "2026-12-17",
      now: new Date("2026-12-19T10:00:00.000Z"),
      timeZone: "UTC",
    });
    expect(result).toEqual({
      currentStreak: 1,
      longestStreak: 7,
      lastActiveDate: "2026-12-19",
      incremented: true,
      reset: true,
    });
  });

  it("handles year rollover accurately", () => {
    expect(calendarDayDiff("2026-12-31", "2027-01-01")).toBe(1);
    const result = computeNextStreak({
      currentStreak: 2,
      longestStreak: 2,
      lastActiveDate: "2026-12-31",
      now: new Date("2027-01-01T08:00:00.000Z"),
      timeZone: "UTC",
    });
    expect(result.currentStreak).toBe(3);
  });

  it("handles US DST spring-forward and fall-back transitions without off-by-one errors", () => {
    // Spring forward: 2026-03-08 in America/New_York (23-hour day)
    const springResult = computeNextStreak({
      currentStreak: 2,
      longestStreak: 2,
      lastActiveDate: "2026-03-08",
      now: new Date("2026-03-09T04:30:00.000Z"), // 00:30 EDT on Mar 9
      timeZone: "America/New_York",
    });
    expect(springResult.currentStreak).toBe(3);

    // Fall back: 2026-11-01 in America/New_York (25-hour day)
    const fallResult = computeNextStreak({
      currentStreak: 5,
      longestStreak: 5,
      lastActiveDate: "2026-11-01",
      now: new Date("2026-11-02T05:30:00.000Z"), // 00:30 EST on Nov 2
      timeZone: "America/New_York",
    });
    expect(fallResult.currentStreak).toBe(6);
  });

  it("returns 0 for effective active streak if yesterday was missed", () => {
    const now = new Date("2026-12-19T12:00:00.000Z");
    expect(getActiveStreak(5, "2026-12-19", now, "UTC")).toBe(5);
    expect(getActiveStreak(5, "2026-12-18", now, "UTC")).toBe(5);
    expect(getActiveStreak(5, "2026-12-17", now, "UTC")).toBe(0);
    expect(getActiveStreak(5, null, now, "UTC")).toBe(0);
  });
});
