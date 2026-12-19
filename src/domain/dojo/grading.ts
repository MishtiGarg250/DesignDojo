import type { DrillCandidateSeed } from "@/domain/dojo/drills-data";

export interface DrillItemFeedback {
  id: string;
  name: string;
  selected: boolean;
  shouldSelect: boolean;
  outcome: "hit" | "missed" | "false_positive" | "correct_reject";
  feedback: string;
}

export interface DrillGradeResult {
  score: number;
  passed: boolean;
  hits: number;
  misses: number;
  falsePositives: number;
  totalCorrectClasses: number;
  items: DrillItemFeedback[];
}

export const DRILL_PASS_THRESHOLD = 80;

/**
 * Grades a multi-select class-design drill.
 * Score rewards picking every true class and penalizes picking distractors:
 *   raw = (hits / totalCorrect) * 100 - falsePositives * 12
 * Clamped to [0, 100]. Pass threshold is 80.
 */
export function gradeClassDrill(
  candidates: readonly DrillCandidateSeed[],
  selectedIds: readonly string[]
): DrillGradeResult {
  const selectedSet = new Set(selectedIds);
  let hits = 0;
  let misses = 0;
  let falsePositives = 0;
  let totalCorrectClasses = 0;

  const items: DrillItemFeedback[] = candidates.map((c) => {
    const selected = selectedSet.has(c.id);
    if (c.isCorrect) totalCorrectClasses += 1;

    let outcome: DrillItemFeedback["outcome"];
    if (c.isCorrect && selected) {
      hits += 1;
      outcome = "hit";
    } else if (c.isCorrect && !selected) {
      misses += 1;
      outcome = "missed";
    } else if (!c.isCorrect && selected) {
      falsePositives += 1;
      outcome = "false_positive";
    } else {
      outcome = "correct_reject";
    }

    return {
      id: c.id,
      name: c.name,
      selected,
      shouldSelect: c.isCorrect,
      outcome,
      feedback: c.feedback,
    };
  });

  const recallScore = totalCorrectClasses > 0 ? (hits / totalCorrectClasses) * 100 : 0;
  const penalty = falsePositives * 12;
  const score = Math.max(0, Math.min(100, Math.round(recallScore - penalty)));

  return {
    score,
    passed: score >= DRILL_PASS_THRESHOLD,
    hits,
    misses,
    falsePositives,
    totalCorrectClasses,
    items,
  };
}
