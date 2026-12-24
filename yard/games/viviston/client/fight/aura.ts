// The shield round her in the fight. It is made from her outline, once she stands there and again when she has changed; after that it goes where her ribs go.
import type { People } from "../peoples.ts";
import type { Blow, Field, Shield } from "../../ship-painted/shield.ts";
import { herBack } from "../../look/art.ts";
import { fieldOfPicture, meets } from "../../ship-painted/shield.ts";
import { comesStill } from "../settled.ts";
import type { Spot } from "./arms-types.ts";

/** She is long: what counts as one in her shield is this share of half the window. */
const UNIT = 0.26;
type Struck = Omit<Blow, "age"> & { readonly t: number };
type Taken = { readonly field: Field; readonly at: Spot; readonly R: number; readonly bow: Spot; readonly stern: Spot };

/** So wide is she drawn for it, in dots. */
const WIDE = 224;
/**
 * All of the window with her outline filled, small. What she is painted on is not read for it: the page waits then until the graphics card has done all it was given, and that was the longest picture
 * of a fight, two seconds after its ships had come (2026-12-24).
 */
function outlined(w: number, h: number): HTMLCanvasElement | null {
  const her = herBack.outline(); if (her === null) return null;
  const k = WIDE / w, c = Object.assign(document.createElement("canvas"), { width: WIDE, height: Math.max(1, Math.round(h * k)) }), g = c.getContext("2d", { willReadFrequently: true })!;
  g.setTransform(k * her.k, 0, 0, k * her.k, k * her.x, k * her.y); g.fill(her.path); return c;
}

export class Aura {
  private taken: Taken | null = null; private blows: readonly Struck[] = []; private key = ""; private asked = -9;
  /** Looks whether she is still what was taken: `key` says what she has on her. Two seconds after she last changed her outline is taken again. */
  look(key: string, bow: Spot, stern: Spot, now: number): void {
    if (key !== this.key) { this.key = key; this.asked = this.taken === null ? now - 1.6 : now; } if (this.asked < 0 && this.taken !== null) return; if (now - this.asked < 2 || /* not while the fight still comes out of the dark, nor while its ships come */ comesStill()) return; this.asked = now;
    const w = innerWidth, h = innerHeight, c = outlined(w, h); if (c === null) return; const field = fieldOfPicture(c, UNIT); if (field.box[0] >= field.box[2]) return;
    this.taken = { field, at: { x: w / 2, y: h / 2 }, R: Math.max(w, h) / 2, bow, stern }; this.asked = -9;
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
