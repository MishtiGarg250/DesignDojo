/**
 * Pure XP and level calculation helpers.
 * Single source of truth shared between server services, UI, and tests.
 */

export const XP_REWARDS = {
  LESSON_COMPLETE: 20,
  QUIZ_CORRECT: 10,
  DRILL_COMPLETE: 30,
  REFACTOR_PASS: 50,
  BOARD_REVIEW_PASS: 25,
  ROADMAP_ITEM_COMPLETE: 5,
} as const;

export const XP_PER_LEVEL = 100;

export function calculateLevel(xp: number): number {
  const safeXp = Number.isFinite(xp) && xp > 0 ? Math.floor(xp) : 0;
  return Math.floor(safeXp / XP_PER_LEVEL) + 1;
}

export interface LevelProgress {
  xp: number;
  level: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
  percentComplete: number;
}

export function getLevelProgress(xp: number): LevelProgress {
  const safeXp = Number.isFinite(xp) && xp > 0 ? Math.floor(xp) : 0;
  const level = calculateLevel(safeXp);
  const xpIntoLevel = safeXp % XP_PER_LEVEL;
  const xpForNextLevel = XP_PER_LEVEL - xpIntoLevel;
  const percentComplete = Math.round((xpIntoLevel / XP_PER_LEVEL) * 100);

  return {
    xp: safeXp,
    level,
    xpIntoLevel,
    xpForNextLevel,
    percentComplete,
  };
}

export function addXp(currentXp: number, delta: number): { xp: number; level: number; leveledUp: boolean } {
  const safeCurrent = Number.isFinite(currentXp) && currentXp > 0 ? Math.floor(currentXp) : 0;
  const safeDelta = Number.isFinite(delta) && delta > 0 ? Math.floor(delta) : 0;
  const prevLevel = calculateLevel(safeCurrent);
  const xp = safeCurrent + safeDelta;
  const level = calculateLevel(xp);

  return {
    xp,
    level,
    leveledUp: level > prevLevel,
  };
}
