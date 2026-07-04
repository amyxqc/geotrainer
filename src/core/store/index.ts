import type { ReviewState } from "../srs/index.ts";

/**
 * Local progress store — FSRS review states + per-skill/region mastery, in
 * localStorage. No account, no backend (design.md). Survives a browser-data
 * clear via JSON export/import. Versioned so the shape can migrate.
 *
 * Storage is injected (any `KV`) so the logic is testable without a DOM and so
 * export/import is just serialize/deserialize of the same structure.
 */

export const STORE_VERSION = 1;
const STORE_KEY = "geotrainer.progress.v1";

export interface KV {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface MasteryStat {
  seen: number;
  correct: number;
}

export interface Progress {
  version: number;
  /** FSRS state keyed by srsKey (`<card id>@<content hash>`). */
  reviews: Record<string, ReviewState>;
  /** mastery keyed by a caller-chosen bucket, e.g. `skill:road-infrastructure` or `region:BR`. */
  mastery: Record<string, MasteryStat>;
}

export function emptyProgress(): Progress {
  return { version: STORE_VERSION, reviews: {}, mastery: {} };
}

// --- (de)serialization: ReviewState carries Date fields -----------------

interface SerializedState extends Omit<ReviewState, "due" | "last_review"> {
  due: string;
  last_review?: string;
}

function serializeProgress(p: Progress): string {
  const reviews: Record<string, SerializedState> = {};
  for (const [k, s] of Object.entries(p.reviews)) {
    reviews[k] = {
      ...s,
      due: s.due.toISOString(),
      last_review: s.last_review ? s.last_review.toISOString() : undefined,
    };
  }
  return JSON.stringify({ version: p.version, reviews, mastery: p.mastery });
}

function reviveProgress(raw: string): Progress {
  const parsed = JSON.parse(raw) as {
    version: number;
    reviews: Record<string, SerializedState>;
    mastery: Record<string, MasteryStat>;
  };
  const reviews: Record<string, ReviewState> = {};
  for (const [k, s] of Object.entries(parsed.reviews ?? {})) {
    reviews[k] = {
      ...s,
      due: new Date(s.due),
      last_review: s.last_review ? new Date(s.last_review) : undefined,
    } as ReviewState;
  }
  return { version: STORE_VERSION, reviews, mastery: parsed.mastery ?? {} };
}

/** Load progress, migrating older versions. Corrupt/absent data → a clean empty store. */
export function loadProgress(kv: KV): Progress {
  const raw = kv.getItem(STORE_KEY);
  if (!raw) return emptyProgress();
  try {
    const revived = reviveProgress(raw);
    return migrate(revived);
  } catch {
    // Corrupt data must never crash the app — reset cleanly (design.md failure mode).
    return emptyProgress();
  }
}

export function saveProgress(kv: KV, progress: Progress): void {
  kv.setItem(STORE_KEY, serializeProgress(progress));
}

/** Migrate an older store to the current version. Only v1 exists today. */
function migrate(p: Progress): Progress {
  // Future versions add cases here; v1 is the current shape.
  return { ...p, version: STORE_VERSION };
}

/** Record one review: update mastery buckets. Returns a new Progress (immutable). */
export function recordMastery(progress: Progress, buckets: string[], correct: boolean): Progress {
  const mastery = { ...progress.mastery };
  for (const bucket of buckets) {
    const prev = mastery[bucket] ?? { seen: 0, correct: 0 };
    mastery[bucket] = { seen: prev.seen + 1, correct: prev.correct + (correct ? 1 : 0) };
  }
  return { ...progress, mastery };
}

/** Mastery ratio 0..1 for a bucket (0 when never seen). */
export function masteryRatio(progress: Progress, bucket: string): number {
  const stat = progress.mastery[bucket];
  return stat && stat.seen > 0 ? stat.correct / stat.seen : 0;
}

// --- export / import (survives a data clear) ----------------------------

export function exportProgress(progress: Progress): string {
  return serializeProgress(progress);
}

/** Parse an exported blob. Throws on malformed JSON so the caller can keep current state. */
export function importProgress(raw: string): Progress {
  return migrate(reviveProgress(raw));
}
