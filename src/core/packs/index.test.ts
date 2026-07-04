import { describe, expect, it } from "vitest";
import { buildIndex } from "./index.ts";
import { parsePack } from "../schema/pack.ts";

function pack(name: string, cards: unknown[]) {
  return parsePack({ pack: name, license: "CC-BY-SA-4.0", cards });
}

const meta = {
  id: "br-bollards", type: "meta", region: "BR", zone: null,
  skill: "road-infrastructure", title: "Brazil bollards",
  tells: [{ text: "t", how_to_spot: "h", source: "https://example.com", image: null, confidence: "reviewed" }],
};
const drill = {
  id: "cap-br", type: "drill", mode: "blind-map", region: "BR",
  prompt: "?", answer: { name: "Brasília", lat: -15.79, lng: -47.88 },
  source: "https://example.com", confidence: "reviewed",
};

describe("buildIndex", () => {
  it("indexes by id, region, type, and skill", () => {
    const idx = buildIndex([pack("p1", [meta, drill])]);
    expect(idx.all).toHaveLength(2);
    expect(idx.byId["br-bollards"].type).toBe("meta");
    expect(idx.byRegion["BR"]).toHaveLength(2);
    expect(idx.byType.meta).toHaveLength(1);
    expect(idx.byType.drill).toHaveLength(1);
    expect(idx.bySkill["road-infrastructure"]).toHaveLength(1);
    expect(idx.packNames).toEqual(["p1"]);
  });

  it("merges regions across multiple packs", () => {
    const idx = buildIndex([pack("p1", [meta]), pack("p2", [drill])]);
    expect(idx.byRegion["BR"]).toHaveLength(2);
  });

  it("throws on a duplicate card id", () => {
    expect(() => buildIndex([pack("p1", [drill]), pack("p2", [drill])])).toThrow(/duplicate card id/);
  });
});
