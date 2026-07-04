import type { MetaCard } from "../../core/schema/pack.ts";

/**
 * Share-card renderer. Turns an "explain my miss" result into a downloadable PNG
 * with the site URL burned in, so a card posted to Discord/Reddit/X drives people
 * back (design.md premise 4: the built-in share loop is the growth engine).
 *
 * `buildShareLines` is pure and testable; drawing/encoding needs a browser canvas.
 */

export const SITE_URL = "amyxqc.github.io/geotrainer";
export const SHARE_WIDTH = 1200;
export const SHARE_HEIGHT = 630;

export interface ShareLines {
  title: string;
  tells: string[];
  footer: string;
}

/** Build the text content of a share card. Caps tells and always burns in the URL. */
export function buildShareLines(regionName: string, cards: MetaCard[], maxTells = 4): ShareLines {
  const allTells = cards.flatMap((c) => c.tells.map((t) => t.text));
  const tells = allTells.slice(0, maxTells);
  if (allTells.length > maxTells) {
    tells.push(`…and ${allTells.length - maxTells} more`);
  }
  return {
    title: `${regionName}: what to look for`,
    tells,
    footer: `GeoTrainer · ${SITE_URL}`,
  };
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Draw a share card onto a 2d context (1200×630). */
export function drawShareCard(ctx: CanvasRenderingContext2D, lines: ShareLines): void {
  const pad = 72;
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, SHARE_WIDTH, SHARE_HEIGHT);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 56px system-ui, sans-serif";
  for (const [i, l] of wrap(ctx, lines.title, SHARE_WIDTH - pad * 2).entries()) {
    ctx.fillText(l, pad, pad + 56 + i * 66);
  }

  ctx.font = "34px system-ui, sans-serif";
  let y = pad + 170;
  for (const tell of lines.tells) {
    ctx.fillStyle = "#38bdf8";
    ctx.fillText("•", pad, y);
    ctx.fillStyle = "#e2e8f0";
    for (const l of wrap(ctx, tell, SHARE_WIDTH - pad * 2 - 36)) {
      ctx.fillText(l, pad + 36, y);
      y += 46;
    }
    y += 12;
  }

  ctx.fillStyle = "#94a3b8";
  ctx.font = "28px system-ui, sans-serif";
  ctx.fillText(lines.footer, pad, SHARE_HEIGHT - pad + 20);
}

/** Render a share card to a PNG blob (browser only). */
export function renderShareCardBlob(lines: ShareLines): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = SHARE_WIDTH;
  canvas.height = SHARE_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) return Promise.reject(new Error("no 2d context"));
  drawShareCard(ctx, lines);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("toBlob failed"))), "image/png");
  });
}

/** Trigger a browser download of a blob. */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
