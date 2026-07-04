import { z } from "zod";

/**
 * Content-pack schema — the contract everything depends on.
 *
 * One pack file (JSON) holds many cards. Two card types share the envelope:
 *   - `meta`  : an image-reading "tell" card (the companion's output)
 *   - `drill` : a map-mastery / recall card (blind-map | multiple-choice | flashcard)
 *
 * Non-negotiables (design.md): every tell and every drill carries a REQUIRED,
 * verifiable `source` and a per-item `confidence`. The publish gate (below)
 * refuses to ship any card whose confidence is still `draft`.
 */

/** Default correctness radius for a country-level blind-map answer. */
export const GRADE_TOLERANCE_KM = 250;

const Confidence = z.enum(["draft", "reviewed"]);
const IsoA2 = z.string().regex(/^[A-Z]{2}$/, "region must be an ISO alpha-2 code");

export const TellSchema = z.object({
  text: z.string().min(1),
  how_to_spot: z.string().min(1),
  source: z.string().url(), // REQUIRED, verifiable
  image: z.string().url().nullable(), // optional; must be openly licensed if present
  confidence: Confidence,
});
export type Tell = z.infer<typeof TellSchema>;

export const MetaCardSchema = z.object({
  id: z.string().min(1),
  type: z.literal("meta"),
  region: IsoA2, // ISO alpha-2 primary key
  zone: z.string().nullable(), // optional freeform meta-zone tag (e.g. "BR-cerrado")
  skill: z.string().min(1),
  title: z.string().min(1),
  tells: z.array(TellSchema).min(1),
});
export type MetaCard = z.infer<typeof MetaCardSchema>;

// Shared base for every drill card. Spread into each mode so `mode` and `answer`
// can never disagree (a per-mode discriminated union, not a loose object).
const drillBase = {
  id: z.string().min(1),
  type: z.literal("drill"),
  region: IsoA2,
  prompt: z.string().min(1),
  source: z.string().url(),
  confidence: Confidence, // drills are gated too, not just tells
};

export const BlindMapCardSchema = z.object({
  ...drillBase,
  mode: z.literal("blind-map"),
  answer: z.object({ name: z.string().min(1), lat: z.number(), lng: z.number() }),
  tolerance_km: z.number().positive().default(GRADE_TOLERANCE_KM),
});
export const MultipleChoiceCardSchema = z.object({
  ...drillBase,
  mode: z.literal("multiple-choice"),
  answer: z.object({ name: z.string().min(1) }),
  choices: z.array(z.string().min(1)).min(2),
});
export const FlashcardCardSchema = z.object({
  ...drillBase,
  mode: z.literal("flashcard"),
  answer: z.object({ name: z.string().min(1) }),
});

export const DrillCardSchema = z.discriminatedUnion("mode", [
  BlindMapCardSchema,
  MultipleChoiceCardSchema,
  FlashcardCardSchema,
]);
export type DrillCard = z.infer<typeof DrillCardSchema>;

// Card is a plain union (MetaCard is an object, DrillCard is itself a union).
export const CardSchema = z.union([MetaCardSchema, DrillCardSchema]);
export type Card = z.infer<typeof CardSchema>;

export const PackSchema = z.object({
  pack: z.string().min(1),
  license: z.string().min(1),
  cards: z.array(CardSchema).min(1),
});
export type Pack = z.infer<typeof PackSchema>;

/** Parse + validate raw JSON into a Pack. Throws ZodError on any violation. */
export function parsePack(raw: unknown): Pack {
  return PackSchema.parse(raw);
}

/**
 * Publish gate. Returns the list of reasons a pack cannot be published; empty
 * means publishable. A card cannot publish if any of its tells (meta) or the
 * card itself (drill) is still `confidence: draft`. Missing/malformed sources
 * already fail `parsePack`, so by the time a pack reaches the gate its sources
 * are format-valid; CI additionally link-checks that they resolve. The gate
 * enforces provenance, NOT correctness — human PR review is the accuracy gate.
 */
export function publishGateViolations(pack: Pack): string[] {
  const violations: string[] = [];
  for (const card of pack.cards) {
    if (card.type === "meta") {
      card.tells.forEach((tell, i) => {
        if (tell.confidence === "draft") {
          violations.push(`${card.id}: tell[${i}] is draft`);
        }
      });
    } else if (card.confidence === "draft") {
      violations.push(`${card.id}: drill is draft`);
    }
  }
  return violations;
}

/** True when the pack passes the publish gate (no draft content). */
export function canPublish(pack: Pack): boolean {
  return publishGateViolations(pack).length === 0;
}
