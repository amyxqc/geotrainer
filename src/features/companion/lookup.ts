import type { PackIndex } from "../../core/packs/index.ts";
import type { MetaCard } from "../../core/schema/pack.ts";

/**
 * Companion lookup — given the region the user clicked, return the meta cards
 * (ranked tells) that teach that region. Pure and DOM-free so the "explain my
 * miss" content logic is testable without a map. The map (CompanionMap) only
 * turns a click into an ISO code and hands it here.
 */
export function explainRegion(index: PackIndex, iso: string): MetaCard[] {
  return (index.byRegion[iso] ?? []).filter((c): c is MetaCard => c.type === "meta");
}

/** True when we have at least one meta card to teach this region. */
export function hasMeta(index: PackIndex, iso: string): boolean {
  return explainRegion(index, iso).length > 0;
}
