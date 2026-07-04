import { describe, expect, it } from "vitest";
import {
  emptyProgress,
  exportProgress,
  importProgress,
  loadProgress,
  masteryRatio,
  recordMastery,
  saveProgress,
  type KV,
} from "./index.ts";
import { newReviewState, review } from "../srs/index.ts";

function fakeKV(seed?: string): KV {
  const map = new Map<string, string>();
  if (seed !== undefined) map.set("geotrainer.progress.v1", seed);
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => void map.set(k, v),
  };
}

const T0 = new Date("2026-01-01T00:00:00Z");

describe("progress persistence", () => {
  it("returns an empty store when nothing is saved", () => {
    expect(loadProgress(fakeKV()).reviews).toEqual({});
  });

  it("round-trips review state through save/load with dates intact", () => {
    const kv = fakeKV();
    const progress = emptyProgress();
    progress.reviews["cap-br@abc"] = review(newReviewState(T0), "good", T0);
    saveProgress(kv, progress);

    const loaded = loadProgress(kv);
    const s = loaded.reviews["cap-br@abc"];
    expect(s.due instanceof Date).toBe(true);
    expect(s.due.getTime()).toBe(progress.reviews["cap-br@abc"].due.getTime());
  });

  it("resets cleanly on corrupt data instead of throwing", () => {
    expect(loadProgress(fakeKV("{not valid json")).reviews).toEqual({});
  });
});

describe("mastery", () => {
  it("accumulates seen/correct per bucket", () => {
    let p = emptyProgress();
    p = recordMastery(p, ["region:BR"], true);
    p = recordMastery(p, ["region:BR"], false);
    p = recordMastery(p, ["region:BR"], true);
    expect(p.mastery["region:BR"]).toEqual({ seen: 3, correct: 2 });
    expect(masteryRatio(p, "region:BR")).toBeCloseTo(2 / 3);
  });

  it("is 0 for an unseen bucket", () => {
    expect(masteryRatio(emptyProgress(), "region:ZZ")).toBe(0);
  });

  it("does not mutate the input progress", () => {
    const p = emptyProgress();
    recordMastery(p, ["region:BR"], true);
    expect(p.mastery["region:BR"]).toBeUndefined();
  });
});

describe("export / import (survives a data clear)", () => {
  it("round-trips the full store", () => {
    let p = emptyProgress();
    p.reviews["cap-br@abc"] = review(newReviewState(T0), "easy", T0);
    p = recordMastery(p, ["region:BR"], true);
    const blob = exportProgress(p);

    const restored = importProgress(blob);
    expect(restored.mastery["region:BR"]).toEqual({ seen: 1, correct: 1 });
    expect(restored.reviews["cap-br@abc"].due.getTime()).toBe(p.reviews["cap-br@abc"].due.getTime());
  });

  it("throws on a malformed import blob", () => {
    expect(() => importProgress("{garbage")).toThrow();
  });
});
