/**
 * Publish gate — run in CI on every PR and again before deploy.
 *
 * Fails (exit 1) if any pack:
 *   - does not match the schema (parsePack throws),
 *   - has any draft-confidence tell or drill (publishGateViolations),
 *   - has a `source` URL that does not resolve (link-check, unless --no-net).
 *
 * The gate enforces provenance FORMAT + REACHABILITY, not correctness. Whether a
 * source actually supports its claim is the job of human PR review.
 *
 * Usage: tsx scripts/validate-packs.ts [--no-net]
 */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { parsePack, publishGateViolations, type Pack } from "../src/core/schema/pack.ts";

const PACKS_DIR = join(process.cwd(), "content", "packs");
const checkNet = !process.argv.includes("--no-net");

function collectSources(pack: Pack): string[] {
  const urls: string[] = [];
  for (const card of pack.cards) {
    if (card.type === "meta") {
      for (const tell of card.tells) urls.push(tell.source);
    } else {
      urls.push(card.source);
    }
  }
  return [...new Set(urls)];
}

async function linkOk(url: string): Promise<boolean> {
  try {
    // HEAD first; some hosts reject HEAD, so fall back to a ranged GET.
    const head = await fetch(url, { method: "HEAD", redirect: "follow" });
    if (head.ok) return true;
    const get = await fetch(url, { method: "GET", redirect: "follow", headers: { Range: "bytes=0-0" } });
    return get.ok;
  } catch {
    return false;
  }
}

async function main(): Promise<void> {
  let files: string[] = [];
  try {
    files = readdirSync(PACKS_DIR).filter((f: string) => f.endsWith(".json"));
  } catch {
    console.error(`No packs directory at ${PACKS_DIR}`);
    process.exit(1);
  }
  if (files.length === 0) {
    console.error("No content packs found.");
    process.exit(1);
  }

  const errors: string[] = [];
  const allSources = new Set<string>();

  for (const file of files) {
    const raw = JSON.parse(readFileSync(join(PACKS_DIR, file), "utf8"));
    let pack: Pack;
    try {
      pack = parsePack(raw);
    } catch (e) {
      errors.push(`${file}: schema invalid — ${e instanceof Error ? e.message : String(e)}`);
      continue;
    }
    const gate = publishGateViolations(pack);
    for (const v of gate) errors.push(`${file}: ${v}`);
    for (const s of collectSources(pack)) allSources.add(s);
    console.log(`✓ ${file}: ${pack.cards.length} cards parsed, gate ${gate.length === 0 ? "PASS" : "FAIL"}`);
  }

  if (checkNet) {
    console.log(`\nLink-checking ${allSources.size} unique sources...`);
    const results = await Promise.all(
      [...allSources].map(async (url) => ({ url, ok: await linkOk(url) })),
    );
    for (const { url, ok } of results) {
      if (!ok) errors.push(`unreachable source: ${url}`);
    }
  } else {
    console.log("\nSkipping link-check (--no-net).");
  }

  if (errors.length > 0) {
    console.error(`\n✗ Publish gate FAILED with ${errors.length} error(s):`);
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }
  console.log("\n✓ Publish gate PASSED — all packs publishable.");
}

main();
