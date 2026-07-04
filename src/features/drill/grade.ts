import { haversineKm } from "../../core/geo/distance.ts";
import { GRADE_TOLERANCE_KM, type DrillCard } from "../../core/schema/pack.ts";
import type { Rating } from "../../core/srs/index.ts";

/**
 * Pure grading for each drill mode. Separated from the UI so correctness is
 * unit-testable without a DOM or a map.
 */

/** True if a map click is within the card's tolerance of the answer point. */
export function gradeBlindMap(
  click: { lng: number; lat: number },
  answer: { lng: number; lat: number },
  toleranceKm: number = GRADE_TOLERANCE_KM,
): boolean {
  return haversineKm(click, answer) <= toleranceKm;
}

/** True if the chosen option matches the answer (exact string match). */
export function gradeMultipleChoice(choice: string, answerName: string): boolean {
  return choice === answerName;
}

/**
 * Map a correctness outcome to an FSRS rating. Flashcards let the user self-grade
 * (they pass a rating directly), so this covers only the auto-graded modes.
 * Correct → "good"; incorrect → "again".
 */
export function ratingFromCorrect(correct: boolean): Rating {
  return correct ? "good" : "again";
}

/** Mastery buckets a drill card contributes to (skill is meta-only, so region here). */
export function drillBuckets(card: DrillCard): string[] {
  return [`region:${card.region}`];
}
