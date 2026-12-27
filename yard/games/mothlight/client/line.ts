// The slack line of lights across the top of every page of a run (string.tsx): where it hangs, where on it each relic
// does, and how it stirs. Pip's lantern hangs at its lowest point, the relics out from there to both sides in the order
// they were found, so none has to move for the next.

import type { DesignBox } from "../../../packages/shell/src/game.ts";
import { topOf } from "./table.tsx";

/** How often each relic has gone off, for its lamp to flare each time. */
export type Flares = Readonly<Record<string, number>>;
/** A gust over the line: `n` counts them, `hard` is 1 for a blow that shakes everything. */
export type Gust = { readonly n: number; readonly hard: number };

/** A place on the line, and how long the thread is that hangs there. */
export type Hook = { readonly x: number; readonly y: number; readonly thread: number };
type Point = { readonly x: number; readonly y: number };

export type Line = {
  /** The line's ends, off the window at the left and at its post on the quay, and its lowest point. */
  readonly from: Point;
  readonly to: Point;
  readonly low: Point;
  /** How far down anything on it may hang. */
  readonly foot: number;
  /** A relic's side, Pip's lantern's, and how far apart relics hang while there is room. */
  readonly lamp: number;
  readonly pip: number;
  readonly apart: number;
  /** The least a thing on the quay is to press, and how wide the quay is. */
  readonly press: number;
  readonly quay: number;
};

/** The deck, the map, the rules, the sound and the settings, in the corner of every page of a run (string.tsx `Quay`). */
export const QUAY = 5;

/** A lamp and its thread, as high as it is wide times this. */
export const LAMP_H = 1.06;

export function lineOf(box: DesignBox): Line {
  const phone = box.form === "phone", { w } = box.size, left = box.bleed?.left ?? 0;
  const press = phone ? Math.ceil(44 / Math.min(1, box.scale)) : 48, quay = QUAY * press + (phone ? 2 : 16);
  const to = { x: w - quay - (phone ? 4 : 12), y: phone ? 1 : 3 }, pip = phone ? 34 : 52, foot = topOf(box);
  return { from: { x: -left - 12, y: phone ? -15 : -30 }, to, low: { x: Math.round(to.x * 0.485), y: foot - pip - (phone ? 1.3 : 2.2) }, foot, lamp: phone ? 26 : 44, pip, apart: phone ? 33 : 58, press, quay };
}

/** How high the line hangs at `x`: a lantern's weight in its middle, and the line's own on both sides of it. */
export function heightAt({ from, to, low }: Line, x: number): number {
  const end = x < low.x ? from : to, u = Math.min(1, Math.max(0, (low.x - x) / (low.x - end.x)));
  return low.y - (low.y - end.y) * (0.5 * u + 0.5 * u * u);
}

/** How far each thing on the line draws it down, and how near to it, in shares of a lamp. */
const DRAWS = 0.05, NEAR = 0.6;
/** How high the line is at `x`, with what hangs at `loads` on it. */
export const drawnAt = (line: Line, x: number, loads: readonly number[]): number =>
  heightAt(line, x) + line.lamp * DRAWS * loads.reduce((most, at) => Math.max(most, 1 - Math.abs(x - at) / (line.lamp * NEAR)), 0);

/** Threads are as long as they were at hand, in shares of a lamp. */
const THREADS = [0.09, 0, 0.2, 0.05, 0.26, 0.13, 0.02, 0.22];

/** Where `n` relics hang, the first found first, clear of the first `clear` px; `next`: where the one after them will. */
export function hooksOf(line: Line, n: number, clear = 0): { readonly hooks: readonly Hook[]; readonly next: Hook } {
  const { low, lamp, pip, to } = line, first = (pip + lamp) / 2 + lamp * 0.2, edge = lamp * 0.6;
  // The quay stands nearer than the shore the line comes from.
  const room = Math.min(low.x - clear - edge, to.x - low.x - edge) - first, each = Math.max(1, Math.ceil((n + 1) / 2) - 1);
  const apart = Math.min(line.apart, room / each);
  const hook = (i: number): Hook => {
    const x = low.x + (i % 2 === 0 ? -1 : 1) * (first + Math.floor(i / 2) * apart);
    const y = heightAt(line, x) + lamp * DRAWS;
    return { x, y, thread: Math.max(0, Math.min(lamp * THREADS[i % THREADS.length]!, line.foot - y - lamp * LAMP_H)) };
  };
  return { hooks: Array.from({ length: n }, (_, i) => hook(i)), next: hook(n) };
}

/** How long the line stirs, in ms, and how long a gust takes along the whole of it. */
export const STIR_MS = 2200, GUST_MS = 320;

/** How far what hangs `along` the line (0 to 1) stands off its place, `ms` after a gust as hard as `hard` came over it: px down, and degrees. Each thing has its own beat. */
export function stirred(along: number, ms: number, hard: number, own = 0): { readonly y: number; readonly turn: number } {
  const t = ms - along * GUST_MS;
  if (t <= 0 || ms >= STIR_MS) return { y: 0, turn: 0 };
  const dies = Math.exp(-t / 460) * Math.min(1, (STIR_MS - ms) / 300), slack = Math.sin(Math.PI * Math.min(1, Math.max(0, along)));
  return { y: hard * 4.5 * slack * dies * Math.sin(t / 88), turn: hard * 11 * dies * Math.sin(t / (118 + (own % 5) * 9)) };
}
