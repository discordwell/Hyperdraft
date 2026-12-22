// What is drawn by hand of a seventh that joins: her six places, whoever would be there or would go as a pale shape, the
// food that would fall, a crab's snap on its way, a card that would be drawn. In the stage's units, in the water's own
// paper and ink.

import type { Act } from "../../skin/palette.ts";
import { p as C } from "../../skin/palette.ts";
import { drawFlat } from "../../client/board/cast.ts";
import type { Figure } from "../../client/board/cast.ts";
import type { Pt } from "../../client/board/measure.ts";
import { TAU, clamp, smooth } from "../../client/board/measure.ts";
import { WATER, heapAt, pearl } from "../../client/board/skin-paint.ts";
import type { G } from "../base/table.ts";
import { arc } from "./places.ts";

/** One of her six places: a dent of light in the water, plainer while nobody is in it. */
export function nest(g: G, at: Pt, empty: number, lit: number, clock: number): void {
  g.save();
  g.translate(at.x, at.y + 6);
  const breath = 1 + 0.015 * Math.sin(clock * 1.4 + at.y);
  g.scale(breath, 0.62 * breath);
  const f = g.createRadialGradient(0, 0, 12, 0, 0, 62);
  f.addColorStop(0, `rgba(252,255,245,${0.13 + 0.12 * empty + 0.24 * lit})`);
  f.addColorStop(1, "rgba(252,255,245,0)");
  g.fillStyle = f;
  g.beginPath();
  g.arc(0, 0, 62, 0, TAU);
  g.fill();
  g.globalAlpha = 0.26 + 0.34 * empty + 0.5 * lit;
  g.strokeStyle = C.foam;
  g.lineWidth = 2 + 1.4 * lit;
  g.setLineDash([9, 9]);
  g.lineDashOffset = -clock * 7 * lit;
  g.beginPath();
  g.arc(0, 0, 56, 0, TAU);
  g.stroke();
  g.restore();
}

/** An animal that is not there yet, or will not be: its own drawing, the water showing through it. */
export function shape(g: G, x: Pick<Figure, "art" | "x" | "y" | "h" | "rot" | "f" | "sy">, act: Act, alpha: number, pale: number): void {
  drawFlat(g, x, act, alpha);
  if (pale > 0.02) drawFlat(g, x, act, alpha * pale, WATER.pale);
}
/** Its flat drawings are made before they are first needed. */
export const ready = (g: G, art: string, act: Act): void => {
  drawFlat(g, { art, x: 0, y: 0, h: 1, rot: 0, f: 1, sy: 1 }, act, 0);
  drawFlat(g, { art, x: 0, y: 0, h: 1, rot: 0, f: 1, sy: 1 }, act, 0, WATER.pale);
};

/** `n` food as it would fall from `from` onto the heap at `heap`, over and over. */
export function wouldFall(g: G, from: Pt, heap: Pt, n: number, clock: number, alpha: number, seed = 0): void {
  const many = Math.min(n, 7);
  for (let i = 0; i < many; i++) {
    const t = (clock * 0.4 + i / many + seed * 0.37) % 1;
    const q = heapAt(i % 3, 3, 11);
    const at = arc({ x: from.x + (i - (many - 1) / 2) * 9, y: from.y }, { x: heap.x + q.x, y: heap.y - 34 }, 30, t ** 1.25);
    pearl(g, at.x, at.y, 10.5, i, alpha * Math.sin(Math.PI * t) ** 0.6, true);
  }
}

/** The heap as it would be: what is not there yet, on what is. */
export function wouldLie(g: G, heap: Pt, now: number, then: number, alpha: number): void {
  const at = (n: number): readonly Pt[] => Array.from({ length: n }, (_, i) => heapAt(i, n, 11));
  const lies = at(now);
  const free = at(then).filter((q) => lies.every((p) => Math.hypot(p.x - q.x, p.y - q.y) > 12.5));
  for (const [i, q] of free.slice(0, then - now).entries()) pearl(g, heap.x + q.x, heap.y + q.y, 10.5, i, alpha * 0.9, true);
}

/** What one thing does to another, meant or under way: beads of foam that run from `a` to `b`. */
export function beads(g: G, a: Pt, b: Pt, lift: number, clock: number, alpha: number): void {
  if (alpha < 0.02) return;
  g.save();
  g.lineCap = "round";
  for (const [w, col, k] of [[7.5, C.ink, 0.34], [4.2, C.foam, 1]] as const) {
    g.globalAlpha = alpha * k;
    g.strokeStyle = col;
    g.lineWidth = w;
    g.setLineDash([0.5, 15]);
    g.lineDashOffset = -clock * 46;
    g.beginPath();
    for (let i = 0; i <= 28; i++) {
      const q = arc(a, b, lift, 0.04 + (0.92 * i) / 28);
      if (i === 0) g.moveTo(q.x, q.y);
      else g.lineTo(q.x, q.y);
    }
    g.stroke();
  }
  g.restore();
}

/** A crab's snap on its way to the hunter, `u` of the way: two claws of foam that shut as they get there. */
export function snap(g: G, a: Pt, b: Pt, u: number): void {
  if (u <= 0 || u >= 1) return;
  const at = arc(a, b, 90, u * u * (3 - 2 * u));
  g.save();
  for (let i = 1; i < 6; i++) {
    const q = arc(a, b, 90, clamp(u - i * 0.035) ** 2 * (3 - 2 * clamp(u - i * 0.035)));
    g.globalAlpha = 0.5 * (1 - i / 6);
    g.fillStyle = C.foam;
    g.beginPath();
    g.arc(q.x, q.y, 7 - i, 0, TAU);
    g.fill();
  }
  g.globalAlpha = 1;
  g.translate(at.x, at.y);
  g.rotate(Math.atan2(at.dy, at.dx));
  const open = 0.62 * (1 - smooth(0.7, 1, u));
  for (const side of [-1, 1]) {
    g.save();
    g.scale(1, side);
    g.rotate(-open);
    g.beginPath();
    g.moveTo(-15, -2);
    g.quadraticCurveTo(-2, -19, 25, -1);
    g.quadraticCurveTo(4, -7, -15, -2);
    g.closePath();
    g.fillStyle = C.foam;
    g.strokeStyle = C.ink;
    g.lineWidth = 2.6;
    g.lineJoin = "round";
    g.fill();
    g.stroke();
    g.restore();
  }
  g.restore();
}

/** A card face down that would be drawn, or the place in the hand one would take. `h`: how high it stands. */
export function cardBack(g: G, x: number, y: number, h: number, rot: number, alpha: number): void {
  if (alpha < 0.02) return;
  const w = h * 0.706;
  g.save();
  g.globalAlpha *= alpha;
  g.translate(x, y);
  g.rotate(rot);
  g.beginPath();
  g.roundRect(-w / 2, -h / 2, w, h, h * 0.07);
  g.fillStyle = "#1d5a4c";
  g.fill();
  g.strokeStyle = C.foam;
  g.lineWidth = h * 0.024;
  g.stroke();
  g.lineWidth = h * 0.016;
  g.globalAlpha *= 0.75;
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.arc(0, h * 0.06, h * (0.09 + i * 0.075), Math.PI * 1.08, Math.PI * 1.92);
    g.stroke();
  }
  g.restore();
}

let face = "";
/** A number that flies: `s` in the page's own letters, paper on ink. */
export function words(g: G, s: string, at: Pt, size: number, alpha: number, col: string = C.foam): void {
  if (alpha < 0.02) return;
  face ||= getComputedStyle(document.documentElement).getPropertyValue("--font-display");
  g.save();
  g.globalAlpha *= alpha;
  g.font = `800 ${size}px ${face}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.lineJoin = "round";
  g.lineWidth = size * 0.3;
  g.strokeStyle = C.ink;
  g.strokeText(s, at.x, at.y);
  g.fillStyle = col;
  g.fillText(s, at.x, at.y);
  g.restore();
}
