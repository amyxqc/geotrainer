import { describe, expect, it } from "vitest";
import {
  canPublish,
  parsePack,
  publishGateViolations,
  type Pack,
} from "./pack.ts";
import capitals from "../../../content/packs/countries-capitals.json";

const validMeta = {
  id: "br-bollards",
  type: "meta",
  region: "BR",
  zone: null,
  skill: "road-infrastructure",
  title: "Brazil bollards",
  tells: [
    {
      text: "White bollard with a single reflective red band near the top.",
      how_to_spot: "Look at guard posts on rural highways.",
      source: "https://plonkit.net/brazil",
      image: null,
      confidence: "reviewed",
    },
  ],
};

const validBlindMap = {
  id: "cap-br",
  type: "drill",
  mode: "blind-map",
  region: "BR",
  prompt: "Locate the capital of Brazil.",
  answer: { name: "Brasília", lat: -15.79, lng: -47.88 },
  source: "https://www.wikidata.org/wiki/Q2844",
  confidence: "reviewed",
};

function pack(cards: unknown[]): unknown {
  return { pack: "test", license: "CC-BY-SA-4.0", cards };
}

describe("parsePack — schema", () => {
  it("accepts a valid meta card", () => {
    expect(() => parsePack(pack([validMeta]))).not.toThrow();
  });

  it("accepts each drill mode", () => {
    const mc = {
      id: "mc1", type: "drill", mode: "multiple-choice", region: "AU",
      prompt: "Capital of Australia?", answer: { name: "Canberra" },
      choices: ["Sydney", "Canberra"], source: "https://example.com/au", confidence: "reviewed",
    };
    const flash = {
      id: "f1", type: "drill", mode: "flashcard", region: "JP",
      prompt: "Capital of Japan?", answer: { name: "Tokyo" },
      source: "https://example.com/jp", confidence: "reviewed",
    };
    expect(() => parsePack(pack([validBlindMap, mc, flash]))).not.toThrow();
  });

  it("defaults blind-map tolerance_km when omitted", () => {
    const parsed = parsePack(pack([validBlindMap])) as Pack;
    const card = parsed.cards[0];
    expect(card.type).toBe("drill");
    if (card.type === "drill" && card.mode === "blind-map") {
      expect(card.tolerance_km).toBe(250);
    }
  });

  it("rejects a missing source", () => {
    const { source: _drop, ...noSource } = validBlindMap;
    void _drop;
    expect(() => parsePack(pack([noSource]))).toThrow();
  });

  it("rejects a malformed source url", () => {
    expect(() => parsePack(pack([{ ...validBlindMap, source: "not-a-url" }]))).toThrow();
  });

  it("rejects a bad ISO region", () => {
    expect(() => parsePack(pack([{ ...validBlindMap, region: "Brazil" }]))).toThrow();
  });

  it("rejects a mode/answer mismatch (blind-map without lat/lng)", () => {
    const bad = { ...validBlindMap, answer: { name: "Brasília" } };
    expect(() => parsePack(pack([bad]))).toThrow();
  });

  it("rejects multiple-choice without choices", () => {
    const bad = {
      id: "mc-bad", type: "drill", mode: "multiple-choice", region: "AU",
      prompt: "?", answer: { name: "Canberra" }, source: "https://example.com", confidence: "reviewed",
    };
    expect(() => parsePack(pack([bad]))).toThrow();
  });
});

describe("publishGateViolations — trust gate", () => {
  it("passes reviewed content", () => {
    const p = parsePack(pack([validMeta, validBlindMap]));
    expect(publishGateViolations(p)).toEqual([]);
    expect(canPublish(p)).toBe(true);
  });

  it("blocks a draft tell", () => {
    const draftTell = { ...validMeta, tells: [{ ...validMeta.tells[0], confidence: "draft" }] };
    const p = parsePack(pack([draftTell]));
    expect(canPublish(p)).toBe(false);
    expect(publishGateViolations(p)[0]).toContain("draft");
  });

  it("blocks a draft drill", () => {
    const p = parsePack(pack([{ ...validBlindMap, confidence: "draft" }]));
    expect(canPublish(p)).toBe(false);
    expect(publishGateViolations(p)[0]).toContain("drill is draft");
  });
});

describe("seed pack — countries-capitals", () => {
  it("parses and passes the publish gate", () => {
    const p = parsePack(capitals);
    expect(canPublish(p)).toBe(true);
    expect(p.cards.length).toBeGreaterThanOrEqual(4);
  });
});
