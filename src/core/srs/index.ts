import {
  createEmptyCard,
  fsrs,
  generatorParameters,
  Rating as FsrsRating,
  type Card as FsrsCard,
  type Grade,
} from "ts-fsrs";
import type { Card } from "../schema/pack.ts";

/**
 * Spaced-repetition wrapper around ts-fsrs.
 *
 * Two responsibilities:
 *  1. schedule reviews (new state → grade → next due date), and
 *  2. KEY that state by card id + a hash of the card's content, so that when a
 *     pack author edits a card the scheduling state does not silently carry over
 *     to different content. Editing a card mints a new key; the stale state is
 *     orphaned rather than mis-applied.
 */

export type Rating = "again" | "hard" | "good" | "easy";

/** Serializable per-card scheduling state (ts-fsrs Card; dates persisted as ISO by the store). */
export type ReviewState = FsrsCard;

const scheduler = fsrs(generatorParameters({ enable_fuzz: false }));

const RATING_MAP: Record<Rating, Grade> = {
  again: FsrsRating.Again,
  hard: FsrsRating.Hard,
  good: FsrsRating.Good,
  easy: FsrsRating.Easy,
};

/** Fresh scheduling state for a not-yet-seen card (due immediately). */
export function newReviewState(now: Date): ReviewState {
  return createEmptyCard(now);
}

/** Apply a grade and return the next scheduling state. Pure w.r.t. `now`. */
export function review(state: ReviewState, rating: Rating, now: Date): ReviewState {
  return scheduler.next(state, now, RATING_MAP[rating]).card;
}

/** Is this card due for review at `now`? */
export function isDue(state: ReviewState, now: Date): boolean {
  return state.due <= now;
}

// --- content-hash keying -------------------------------------------------

/** Deterministic JSON with sorted keys, so hashing is stable across runs. */
function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  const obj = value as Record<string, unknown>;
  const body = Object.keys(obj)
    .sort()
    .map((k) => `${JSON.stringify(k)}:${stableStringify(obj[k])}`)
    .join(",");
  return `{${body}}`;
}

/** 32-bit FNV-1a hash of a string, hex-encoded. */
function fnv1a(str: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

/** Stable hash of a card's content — changes whenever any field of the card changes. */
export function contentHash(card: Card): string {
  return fnv1a(stableStringify(card));
}

/**
 * localStorage key for a card's scheduling state: `<card id>@<content hash>`.
 * A content edit changes the hash → a new key → the old state is not reused.
 */
export function srsKey(card: Card): string {
  return `${card.id}@${contentHash(card)}`;
}
