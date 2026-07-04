import { describe, expect, it } from "vitest";
import { haversineKm, knownRegionCodes, resolveRegion } from "./index.ts";
import capitals from "../../../content/packs/countries-capitals.json";

describe("haversineKm", () => {
  it("is ~0 for the same point", () => {
    expect(haversineKm({ lng: 0, lat: 0 }, { lng: 0, lat: 0 })).toBeLessThan(0.001);
  });
  it("matches a known distance (Brasília → Lima ≈ 3170 km)", () => {
    const d = haversineKm({ lng: -47.88, lat: -15.79 }, { lng: -77.04, lat: -12.06 });
    expect(d).toBeGreaterThan(3000);
    expect(d).toBeLessThan(3350);
  });
});

describe("region dataset integrity", () => {
  it("every code is a valid ISO alpha-2 (no -99 leaked through)", () => {
    for (const iso of knownRegionCodes()) {
      expect(iso).toMatch(/^[A-Z]{2}$/);
    }
  });

  // T1 property test: the hero flow silently fails if a pack references a region
  // the geo asset can't resolve. Assert every seed region exists in the dataset.
  it("every seed pack region resolves to a polygon", () => {
    const codes = knownRegionCodes();
    for (const card of capitals.cards) {
      expect(codes.has(card.region)).toBe(true);
    }
  });
});

describe("resolveRegion", () => {
  it("resolves an inland point to its country (exact hit)", () => {
    const r = resolveRegion(-47.88, -15.79); // Brasília
    expect(r?.iso).toBe("BR");
    expect(r?.exact).toBe(true);
  });

  it("resolves Nairobi to Kenya", () => {
    expect(resolveRegion(36.82, -1.29)?.iso).toBe("KE");
  });

  it("falls back to a country for an ocean click (not exact)", () => {
    const r = resolveRegion(-30, -30); // mid South Atlantic
    expect(r).not.toBeNull();
    expect(r?.exact).toBe(false);
    expect(r?.iso).toMatch(/^[A-Z]{2}$/);
  });

  it("maps a disputed sliver via the crosswalk (Somaliland → SO)", () => {
    const r = resolveRegion(46.5, 9.5); // Hargeisa region
    expect(r?.iso).toBe("SO");
  });
});
