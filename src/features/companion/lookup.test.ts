import { describe, expect, it } from "vitest";
import { explainRegion, hasMeta } from "./lookup.ts";
import { buildIndex } from "../../core/packs/index.ts";
import { parsePack } from "../../core/schema/pack.ts";
import roadMeta from "../../../content/packs/road-meta-101.json";

const index = buildIndex([parsePack(roadMeta)]);

describe("explainRegion", () => {
  it("returns the meta cards for a region with content (Kenya)", () => {
    const cards = explainRegion(index, "KE");
    expect(cards).toHaveLength(1);
    expect(cards[0].title).toBe("Kenya road tells");
    expect(cards[0].tells.length).toBeGreaterThanOrEqual(3);
    // every tell carries a source (the trust contract)
    for (const tell of cards[0].tells) expect(tell.source).toMatch(/^https?:\/\//);
  });

  it("returns only meta cards, not drills, for a mixed region (Brazil)", () => {
    const cards = explainRegion(index, "BR");
    expect(cards.every((c) => c.type === "meta")).toBe(true);
    expect(cards.map((c) => c.id)).toContain("br-bollards");
    expect(cards.map((c) => c.id)).not.toContain("mc-bollard-br");
  });

  it("returns empty for a region with no pack yet", () => {
    expect(explainRegion(index, "ZZ")).toEqual([]);
    expect(hasMeta(index, "ZZ")).toBe(false);
  });
});
