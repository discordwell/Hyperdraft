// The shield round her in the fight. Its outline is taken off her own canvas, once for all fights on a window of this size; after that it goes where her ribs go. What she has aboard lies within her and changes nothing of it.
import type { People } from "../peoples.ts";
import type { Blow, Field, Shield } from "../../ship-painted/shield.ts";
import { fieldOfPicture, meets } from "../../ship-painted/shield.ts";
import { comesStill } from "../settled.ts";
import type { Spot } from "./arms-types.ts";

/** She is long: what counts as one in her shield is this share of half the window. */
const UNIT = 0.26;
type Struck = Omit<Blow, "age"> & { readonly t: number };
type Taken = { readonly field: Field; readonly at: Spot; readonly R: number; readonly bow: Spot; readonly stern: Spot };

/** By the size of the window. To read it the page waits until the card has done all that it was told: it stood still for that in every fight, and again two seconds after each container that was taken from her, five seconds at a time on a busy machine (found 2026-12-24). */
const known = new Map<string, Taken>();

export class Aura {
  private taken: Taken | null = null; private blows: readonly Struck[] = []; private size = ""; private since = 0; private readonly canvas: () => HTMLCanvasElement | null;
  constructor(canvas: () => HTMLCanvasElement | null) { this.canvas = canvas; }
  /** `size`: of the window. She is read when she has stood there for two seconds: the doors of her back are shut by then. */
  look(size: string, bow: Spot, stern: Spot, now: number): void {
    if (size !== this.size) { this.size = size; this.since = now; this.taken = known.get(size) ?? this.taken; } if (known.has(size)) return;
    if (/* the fight still comes out of the dark, or its ships come */ comesStill() || this.canvas() === null) this.since = now; if (now - this.since < 2) return; this.since = now;
    // What she has drawn is there to be read only until the page shows it: after her own drawing, in the same frame.
    setTimeout(() => requestAnimationFrame(() => {
      const c = this.canvas(); if (c === null || c.width < 2) return; const box = c.getBoundingClientRect(), field = fieldOfPicture(c, UNIT); if (field.box[0] >= field.box[2]) return;
      this.taken = { field, at: { x: box.left + box.width / 2, y: box.top + box.height / 2 }, R: Math.max(box.width, box.height) / 2, bow, stern }; known.set(size, this.taken);
    }), 0);
  }
  private seat(bow: Spot, stern: Spot): Pick<Shield, "field" | "at" | "R" | "turn"> | null {
    const t = this.taken; if (t === null) return null; const ax = t.bow.x - t.stern.x, ay = t.bow.y - t.stern.y, bx = bow.x - stern.x, by = bow.y - stern.y, k = Math.hypot(bx, by) / Math.max(1, Math.hypot(ax, ay)), turn = Math.atan2(by, bx) - Math.atan2(ay, ax), c = Math.cos(turn) * k, s = Math.sin(turn) * k, dx = t.at.x - t.stern.x, dy = t.at.y - t.stern.y;
    return { field: t.field, at: { x: stern.x + c * dx - s * dy, y: stern.y + s * dx + c * dy }, R: t.R * k, turn };
  }
  private now: Shield | null = null;
  /** Where something from there to there comes to it; null: it does not, or she is not known yet. */
  skin(from: Spot, to: Spot): Pick<Blow, "at" | "way"> | null { return this.now === null ? null : meets(this.now, from, to); }
  struck(what: Blow["what"], from: Spot, to: Spot, by: People, hard: number, t: number): void { const hit = this.skin(from, to); if (hit !== null) this.blows = [...this.blows.slice(-7), { ...hit, what, by, hard, t }]; }
  drawn(bow: Spot, stern: Spot, now: number): Shield | null {
    const seat = this.seat(bow, stern); this.blows = this.blows.filter((b) => now - b.t < 1.2);
    return (this.now = seat === null ? null : { ...seat, id: "her", whose: "ours", touches: [], blows: this.blows.map(({ t, ...b }) => ({ ...b, age: now - t })), pressed: 0, pressing: 0, out: null, alpha: 1, seed: 0.3 });
  }
}
