import {
  parsePack,
  publishGateViolations,
  type Card,
  type DrillCard,
  type MetaCard,
  type Pack,
} from "../schema/pack.ts";

/** In-memory index over all loaded cards, built once at startup. */
export interface PackIndex {
  all: Card[];
  packNames: string[];
  byId: Record<string, Card>;
  byRegion: Record<string, Card[]>;
  byType: { meta: MetaCard[]; drill: DrillCard[] };
  bySkill: Record<string, MetaCard[]>;
}

/**
 * Build the index from already-parsed packs. Pure and synchronous so it is
 * trivially unit-testable without touching the filesystem or Vite glob.
 * Throws on a duplicate card id — ids must be globally unique (they key FSRS state).
 */
export function buildIndex(packs: Pack[]): PackIndex {
  const all: Card[] = [];
  const byId: Record<string, Card> = {};
  const byRegion: Record<string, Card[]> = {};
  const meta: MetaCard[] = [];
  const drill: DrillCard[] = [];
  const bySkill: Record<string, MetaCard[]> = {};

  for (const pack of packs) {
    for (const card of pack.cards) {
      if (byId[card.id]) {
        throw new Error(`duplicate card id: ${card.id}`);
      }
      byId[card.id] = card;
      all.push(card);
      (byRegion[card.region] ??= []).push(card);
      if (card.type === "meta") {
        meta.push(card);
        (bySkill[card.skill] ??= []).push(card);
      } else {
        drill.push(card);
      }
    }
  }

  return {
    all,
    packNames: packs.map((p) => p.pack),
    byId,
    byRegion,
    byType: { meta, drill },
    bySkill,
  };
}

/**
 * Load, validate, and gate every bundled content pack, then build the index.
 * Runs at app startup. A pack that fails validation or the publish gate throws
 * here — that should never happen in a shipped build because CI runs the same
 * checks (scripts/validate-packs.ts), but failing loud beats rendering bad data.
 */
export function loadPacks(): PackIndex {
  const modules = import.meta.glob<{ default: unknown }>(
    "/content/packs/*.json",
    { eager: true },
  );
  const packs: Pack[] = [];
  for (const [path, mod] of Object.entries(modules)) {
    const pack = parsePack(mod.default);
    const violations = publishGateViolations(pack);
    if (violations.length > 0) {
      throw new Error(`${path} failed the publish gate: ${violations.join("; ")}`);
    }
    packs.push(pack);
  }
  return buildIndex(packs);
}
