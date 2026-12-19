import { describe, expect, it } from "vitest";
import { addXp, calculateLevel, getLevelProgress, XP_PER_LEVEL, XP_REWARDS } from "@/domain/gamification/xp";

describe("XP and Level calculations", () => {
  it("starts at level 1 with 0 XP", () => {
    expect(calculateLevel(0)).toBe(1);
    expect(getLevelProgress(0)).toEqual({
      xp: 0,
      level: 1,
      xpIntoLevel: 0,
      xpForNextLevel: XP_PER_LEVEL,
      percentComplete: 0,
    });
  });

  it("levels up every 100 XP", () => {
    expect(calculateLevel(99)).toBe(1);
    expect(calculateLevel(100)).toBe(2);
    expect(calculateLevel(199)).toBe(2);
    expect(calculateLevel(200)).toBe(3);
    expect(calculateLevel(550)).toBe(6);
  });

  it("clamps negative or invalid XP to 0", () => {
    expect(calculateLevel(-50)).toBe(1);
    expect(calculateLevel(Number.NaN)).toBe(1);
    expect(getLevelProgress(-10).xp).toBe(0);
  });

  it("computes level progress accurately", () => {
    const progress = getLevelProgress(240);
    expect(progress.level).toBe(3);
    expect(progress.xpIntoLevel).toBe(40);
    expect(progress.xpForNextLevel).toBe(60);
    expect(progress.percentComplete).toBe(40);
  });

  it("detects level-up transitions when adding XP", () => {
    expect(addXp(80, XP_REWARDS.LESSON_COMPLETE)).toEqual({
      xp: 100,
      level: 2,
      leveledUp: true,
    });
    expect(addXp(20, XP_REWARDS.LESSON_COMPLETE)).toEqual({
      xp: 40,
      level: 1,
      leveledUp: false,
    });
  });
});
