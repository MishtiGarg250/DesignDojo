/**
 * Badge catalog and pure unlock predicate evaluation.
 */

export interface BadgeDefinition {
  key: string;
  name: string;
  description: string;
  icon: string;
}

export const BADGE_CATALOG: readonly BadgeDefinition[] = [
  {
    key: "first_lesson",
    name: "First Step",
    description: "Complete your first HLD or LLD lesson.",
    icon: "BookOpen",
  },
  {
    key: "hld_scholar",
    name: "HLD Scholar",
    description: "Complete all 8 High-Level Design lessons.",
    icon: "Network",
  },
  {
    key: "lld_scholar",
    name: "LLD Scholar",
    description: "Complete all 8 Low-Level Design lessons.",
    icon: "Blocks",
  },
  {
    key: "architect",
    name: "Certified Architect",
    description: "Pass all 6 design review checks on an HLD board.",
    icon: "ShieldCheck",
  },
  {
    key: "streak_3",
    name: "3-Day Spark",
    description: "Earn XP for 3 consecutive days.",
    icon: "Flame",
  },
  {
    key: "streak_7",
    name: "Week Warrior",
    description: "Earn XP for 7 consecutive days.",
    icon: "Zap",
  },
  {
    key: "quiz_ace_10",
    name: "Pattern Spotter",
    description: "Answer 10 quiz questions correctly.",
    icon: "Target",
  },
  {
    key: "parking_lot_pro",
    name: "Parking Lot Pro",
    description: "Pass the Parking Lot class-design drill.",
    icon: "Car",
  },
  {
    key: "refactor_master",
    name: "Refactor Master",
    description: "Pass your first code refactor challenge.",
    icon: "Sparkles",
  },
] as const;

export interface BadgeEvaluationStats {
  completedHldLessons: number;
  completedLldLessons: number;
  totalHldLessons: number;
  totalLldLessons: number;
  currentStreak: number;
  longestStreak: number;
  quizCorrectCount: number;
  passedBoardReview: boolean;
  passedParkingLotDrill: boolean;
  passedRefactorCount: number;
}

export function evaluateEligibleBadges(
  stats: BadgeEvaluationStats,
  alreadyEarnedKeys: ReadonlySet<string>
): string[] {
  const unlocked: string[] = [];
  const check = (key: string, condition: boolean) => {
    if (condition && !alreadyEarnedKeys.has(key)) {
      unlocked.push(key);
    }
  };

  const totalCompleted = stats.completedHldLessons + stats.completedLldLessons;
  const maxStreak = Math.max(stats.currentStreak, stats.longestStreak);

  check("first_lesson", totalCompleted >= 1);
  check("hld_scholar", stats.totalHldLessons > 0 && stats.completedHldLessons >= stats.totalHldLessons);
  check("lld_scholar", stats.totalLldLessons > 0 && stats.completedLldLessons >= stats.totalLldLessons);
  check("architect", stats.passedBoardReview);
  check("streak_3", maxStreak >= 3);
  check("streak_7", maxStreak >= 7);
  check("quiz_ace_10", stats.quizCorrectCount >= 10);
  check("parking_lot_pro", stats.passedParkingLotDrill);
  check("refactor_master", stats.passedRefactorCount >= 1);

  return unlocked;
}
