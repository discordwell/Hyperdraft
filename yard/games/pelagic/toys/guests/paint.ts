// What is drawn by hand beside the guests themselves: her six places, and the number of a strike on its own run. In the
// stage's units, in the water's own paper and ink; the places are the seventh's (toys/seventh/paint.ts `nest`), so that
// a place is one thing in the game.

import { p as C } from "../../skin/palette.ts";
import type { Pt } from "../../client/board/measure.ts";
import { TAU } from "../../client/board/measure.ts";
import type { G } from "../base/table.ts";

/** One of her six places with nobody in it: a dent of light in the water; `lit` where someone would take it. */
export function nest(g: G, at: Pt, lit: number, clock: number): void {
  g.save();
  g.translate(at.x, at.y + 8);
  const breath = 1 + 0.015 * Math.sin(clock * 1.4 + at.y);
  g.scale(breath, 0.58 * breath);
  const f = g.createRadialGradient(0, 0, 12, 0, 0, 62);
  f.addColorStop(0, `rgba(252,255,245,${0.2 + 0.24 * lit})`);
  f.addColorStop(1, "rgba(252,255,245,0)");
  g.fillStyle = f;
  g.beginPath();
  g.arc(0, 0, 62, 0, TAU);
  g.fill();
  g.globalAlpha = 0.5 + 0.5 * lit;
  g.strokeStyle = C.foam;
  g.lineWidth = 2.6 + 1.4 * lit;
  g.setLineDash([9, 9]);
  g.lineDashOffset = -clock * 7 * lit;
  g.beginPath();
  g.arc(0, 0, 56, 0, TAU);
  g.stroke();
  g.restore();
}

let face = "";
/** What one strike comes to, on its run. */
export function struckFor(g: G, n: number, at: Pt, size: number, alpha: number): void {
  if (alpha < 0.02) return;
  face ||= getComputedStyle(document.documentElement).getPropertyValue("--font-display");
  g.save();
  g.globalAlpha *= alpha;
  g.font = `800 ${size}px ${face}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  const h = size * 1.36;
  const w = Math.max(h, g.measureText(`${n}`).width + size * 0.8);
  g.beginPath();
  g.roundRect(at.x - w / 2, at.y - h / 2, w, h, h / 2);
  g.fillStyle = C.ink;
  g.fill();
  g.strokeStyle = "#c8f07a";
  g.lineWidth = size * 0.1;
  g.stroke();
  g.fillStyle = C.foam;
  g.fillText(`${n}`, at.x, at.y + size * 0.05);
  g.restore();
}
