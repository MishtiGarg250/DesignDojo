import { describe, expect, it } from "vitest";
import { evaluateEligibleBadges } from "@/domain/gamification/badges";

describe("Badge eligibility predicates", () => {
  const baseStats = {
    completedHldLessons: 0,
    completedLldLessons: 0,
    totalHldLessons: 8,
    totalLldLessons: 8,
    currentStreak: 0,
    longestStreak: 0,
    quizCorrectCount: 0,
    passedBoardReview: false,
    passedParkingLotDrill: false,
    passedRefactorCount: 0,
  };

  it("unlocks first_lesson after 1 completed lesson and ignores already earned", () => {
    const stats = { ...baseStats, completedHldLessons: 1 };
    expect(evaluateEligibleBadges(stats, new Set())).toEqual(["first_lesson"]);
    expect(evaluateEligibleBadges(stats, new Set(["first_lesson"]))).toEqual([]);
  });

  it("unlocks track scholar and streak badges when thresholds are met", () => {
    const unlocked = evaluateEligibleBadges(
      {
        ...baseStats,
        completedHldLessons: 8,
        currentStreak: 7,
        longestStreak: 7,
      },
      new Set()
    );
    expect(unlocked).toContain("first_lesson");
    expect(unlocked).toContain("hld_scholar");
    expect(unlocked).toContain("streak_3");
    expect(unlocked).toContain("streak_7");
    expect(unlocked).not.toContain("lld_scholar");
  });
});
