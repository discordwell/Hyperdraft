// A berth's own edge catches warm light. The glow never draws another container.

import type { Spot } from "./arms-types.ts";

const clamp = (x: number): number => Math.max(0, Math.min(1, x));

export function gold(ctx: CanvasRenderingContext2D, at: Spot & { readonly r: number }, progress: number, calm: boolean): void {
  const p = clamp(progress); if (p <= 0) return;
  const r = Math.max(12, at.r), w = r * 2.15, h = r * 1.18, left = at.x - w / 2, top = at.y - h / 2, radius = Math.min(r * 0.2, 16);
  ctx.save();
  ctx.globalAlpha = calm ? 0.7 : 0.34 + 0.36 * p;
  ctx.shadowColor = "rgba(255,205,112,.72)";
  ctx.shadowBlur = 14;
  ctx.strokeStyle = "rgba(255,211,125,.92)";
  ctx.lineWidth = Math.max(1.5, r * 0.045);
  ctx.beginPath(); ctx.roundRect(left, top, w, h, radius); ctx.stroke();
  if (p < 1 && !calm) {
    ctx.shadowBlur = 20;
    ctx.globalAlpha = 0.9;
    ctx.lineWidth = Math.max(2, r * 0.07);
    const x = left + w * p;
    ctx.beginPath(); ctx.moveTo(x, top + h * 0.12); ctx.lineTo(x, top + h * 0.88); ctx.stroke();
  }
  ctx.restore();
}
