import { describe, expect, it } from "vitest";
import { buildShareLines, SITE_URL } from "./shareCard.ts";
import { buildIndex } from "../../core/packs/index.ts";
import { parsePack } from "../../core/schema/pack.ts";
import { explainRegion } from "../companion/lookup.ts";
import roadMeta from "../../../content/packs/road-meta-101.json";

const index = buildIndex([parsePack(roadMeta)]);

describe("buildShareLines", () => {
  it("titles the card by region and includes the tells", () => {
    const cards = explainRegion(index, "KE");
    const lines = buildShareLines("Kenya", cards);
    expect(lines.title).toBe("Kenya: what to look for");
    expect(lines.tells.length).toBeGreaterThan(0);
    expect(lines.tells[0]).toContain("yellow");
  });

  it("always burns the site URL into the footer (the growth loop)", () => {
    const lines = buildShareLines("Kenya", explainRegion(index, "KE"));
    expect(lines.footer).toContain(SITE_URL);
  });

  it("caps tells and notes how many more there are", () => {
    const cards = explainRegion(index, "KE"); // Kenya has 3 tells
    const lines = buildShareLines("Kenya", cards, 2);
    expect(lines.tells).toHaveLength(3); // 2 + the "…and N more" line
    expect(lines.tells[2]).toBe("…and 1 more");
  });

  it("handles a region with no cards", () => {
    const lines = buildShareLines("Nowhere", []);
    expect(lines.tells).toEqual([]);
    expect(lines.footer).toContain(SITE_URL);
  });
});
