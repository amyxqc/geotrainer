/**
 * A0 — build the bundled basemap / region-resolution asset.
 *
 * Pipeline: Natural Earth 50m admin-0 countries
 *   → normalize every feature to a stable ISO alpha-2 code (ISO_A2_EH, then
 *     ISO_A2, then a hand-checked crosswalk for the 3 disputed slivers that are
 *     -99 in both fields) + an English name
 *   → simplify with mapshaper (keep-shapes so microstates/islands survive)
 *   → write src/assets/geo/ne_50m_admin_0.simplified.json with ONLY {iso,name}.
 *
 * The same asset drives turf point-in-polygon (companion + blind-map) and the
 * rendered basemap — no external tiles, no keys. Run: tsx scripts/build-geo.ts
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import mapshaper from "mapshaper";

const SOURCE_URL =
  "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson";
const RAW_PATH = join(process.cwd(), "scripts", "data", "ne_50m_admin_0_countries.geojson");
const OUT_PATH = join(process.cwd(), "src", "assets", "geo", "ne_50m_admin_0.simplified.json");
const SIMPLIFY = "12%";

// Disputed slivers with no ISO_A2/ISO_A2_EH — mapped to their likely-answer
// country for a country-level trainer. Keyed by Natural Earth WIKIDATAID.
const ISO_CROSSWALK: Record<string, string> = {
  Q34754: "SO", // Somaliland → Somalia
  Q23681: "CY", // Northern Cyprus → Cyprus
  Q333946: "IN", // Siachen Glacier → India-administered
};

const isIso = (s: unknown): s is string => typeof s === "string" && /^[A-Z]{2}$/.test(s);

async function fetchSource(): Promise<string> {
  if (existsSync(RAW_PATH)) return readFileSync(RAW_PATH, "utf8");
  console.log(`Fetching ${SOURCE_URL} ...`);
  const res = await fetch(SOURCE_URL);
  if (!res.ok) throw new Error(`source fetch failed: ${res.status}`);
  const text = await res.text();
  mkdirSync(dirname(RAW_PATH), { recursive: true });
  writeFileSync(RAW_PATH, text);
  return text;
}

interface RawFeature {
  type: "Feature";
  properties: Record<string, unknown>;
  geometry: unknown;
}

function resolveIso(props: Record<string, unknown>): string | null {
  if (isIso(props.ISO_A2_EH)) return props.ISO_A2_EH;
  if (isIso(props.ISO_A2)) return props.ISO_A2;
  const wd = props.WIKIDATAID;
  if (typeof wd === "string" && ISO_CROSSWALK[wd]) return ISO_CROSSWALK[wd];
  return null;
}

async function main(): Promise<void> {
  const raw = JSON.parse(await fetchSource()) as { features: RawFeature[] };

  const normalized = { type: "FeatureCollection" as const, features: [] as unknown[] };
  const skipped: string[] = [];
  for (const f of raw.features) {
    const iso = resolveIso(f.properties);
    if (!iso) {
      skipped.push(String(f.properties.ADMIN ?? "?"));
      continue;
    }
    const name = (f.properties.NAME_EN as string) ?? (f.properties.ADMIN as string) ?? iso;
    normalized.features.push({ type: "Feature", properties: { iso, name }, geometry: f.geometry });
  }
  console.log(`Normalized ${normalized.features.length} features${skipped.length ? `, skipped: ${skipped.join(", ")}` : ""}`);

  const out = await mapshaper.applyCommands(
    "-i input.geojson -simplify " + SIMPLIFY + " keep-shapes -clean -o output.geojson format=geojson precision=0.001",
    { "input.geojson": JSON.stringify(normalized) },
  );
  const outStr = out["output.geojson"] as string;

  mkdirSync(dirname(OUT_PATH), { recursive: true });
  writeFileSync(OUT_PATH, outStr);
  const kb = Math.round(Buffer.byteLength(outStr) / 1024);
  const count = (JSON.parse(outStr) as { features: unknown[] }).features.length;
  console.log(`✓ Wrote ${OUT_PATH} — ${count} countries, ${kb} KB`);
}

main();
