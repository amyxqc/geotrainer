import { describe, expect, it } from "vitest";
import { contentHash, isDue, newReviewState, review, srsKey } from "./index.ts";
import { parsePack, type Card } from "../schema/pack.ts";

const T0 = new Date("2026-01-01T00:00:00Z");

const drill: Card = parsePack({
  pack: "t",
  license: "CC-BY-SA-4.0",
  cards: [
    {
      id: "cap-br",
      type: "drill",
      mode: "blind-map",
      region: "BR",
      prompt: "Locate the capital of Brazil.",
      answer: { name: "Brasília", lat: -15.79, lng: -47.88 },
      source: "https://example.com/br",
      confidence: "reviewed",
    },
  ],
}).cards[0];

describe("scheduling", () => {
  it("a fresh card is due immediately", () => {
    expect(isDue(newReviewState(T0), T0)).toBe(true);
  });

  it("grading 'good' pushes the due date into the future", () => {
    const next = review(newReviewState(T0), "good", T0);
    expect(next.due.getTime()).toBeGreaterThan(T0.getTime());
  });

  it("'again' schedules sooner than 'easy'", () => {
    const state = newReviewState(T0);
    const again = review(state, "again", T0);
    const easy = review(state, "easy", T0);
    expect(again.due.getTime()).toBeLessThan(easy.due.getTime());
  });
});

describe("content-hash keying (fix: card edit must not reuse stale state)", () => {
  it("is stable for the same card content", () => {
    expect(srsKey(drill)).toBe(srsKey(drill));
    expect(contentHash(drill)).toMatch(/^[0-9a-f]{8}$/);
  });

  it("changes the key when the answer is edited", () => {
    const edited = {
      ...drill,
      answer: { name: "Rio de Janeiro", lat: -22.91, lng: -43.17 },
    } as Card;
    expect(srsKey(edited)).not.toBe(srsKey(drill));
  });

  it("changes the key when the prompt is edited but keeps the same id prefix", () => {
    const edited = { ...drill, prompt: "Where is Brazil's capital?" } as Card;
    expect(srsKey(edited)).not.toBe(srsKey(drill));
    expect(srsKey(edited).startsWith("cap-br@")).toBe(true);
  });

  it("is insensitive to key ordering (stable stringify)", () => {
    // Same content, different property insertion order → same hash.
    const reordered = {
      tolerance_km: 250,
      confidence: "reviewed",
      source: "https://example.com/br",
      answer: { lng: -47.88, lat: -15.79, name: "Brasília" },
      prompt: "Locate the capital of Brazil.",
      region: "BR",
      mode: "blind-map",
      type: "drill",
      id: "cap-br",
    } as unknown as Card;
    expect(contentHash(reordered)).toBe(contentHash(drill));
  });
});
