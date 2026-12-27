// A container of hers that is home turns gold: light goes over it from the stern to the bow and stays on it. It lies on her, under her arms (asked for so, 2026-12-23).

import type { Spot } from "./arms-types.ts";

const clamp = (x: number): number => Math.max(0, Math.min(1, x));

/** `at`: the container, `r` half as long as it is, and how high where it is known. `progress`: 1 when the light has gone all over it; it is brightest then, and settles until 4. */
export function gold(ctx: CanvasRenderingContext2D, at: Spot & { readonly r: number; readonly high?: number }, progress: number, calm: boolean): void {
  const p = calm ? 9 : progress; if (p <= 0) return;
  const r = Math.max(12, at.r), w = r * 2, h = at.high ?? r * 1.12, left = at.x - w / 2, top = at.y - h / 2 + (at.high === undefined ? 0.05 * r : 0), far = clamp(p), bright = clamp(1 - (p - 1) / 3);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(left, top, w, h, 0.05 * r); ctx.clip();
  // Lit from over her, as she is.
  const lit = ctx.createLinearGradient(0, top, 0, top + h);
  lit.addColorStop(0, "rgba(255,232,164,.92)"); lit.addColorStop(0.16, "rgba(255,206,104,.72)"); lit.addColorStop(1, "rgba(206,132,38,.55)");
  ctx.globalAlpha = 0.72 + 0.28 * bright; ctx.fillStyle = lit; ctx.fillRect(left, top, w * far, h);
  if (far < 1) {
    // The edge of the light as it goes over.
    const x = left + w * far, edge = ctx.createLinearGradient(x - 0.5 * r, 0, x + 0.12 * r, 0);
    edge.addColorStop(0, "rgba(255,246,214,0)"); edge.addColorStop(0.8, "rgba(255,246,214,.85)"); edge.addColorStop(1, "rgba(255,246,214,0)");
    ctx.globalAlpha = 1; ctx.fillStyle = edge; ctx.fillRect(x - 0.5 * r, top, 0.62 * r, h);
  }
  ctx.restore();
}
