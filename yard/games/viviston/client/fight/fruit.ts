// What hangs on the Orchard: bulbs of glass on stalks under its long bough (asked for so, 2026-12-23: how one sees at a glance
// which fruit is what, and when it is ripe). What is in a bulb is seen in it. The riper it is the larger it is, and the lower it
// hangs; the ripe one has a light in it, and that is the one the ship takes as the turn ends.

import type { Painting } from "../../look/softly.ts";
import { picture } from "../../look/art.ts";
import { inked } from "../../look/dress.ts";
import type { Spot } from "./arms-types.ts";
import type { Thing } from "./seam.ts";

/** By its age: how large it is across, and how long its stalk is; at a height of the window of 934. */
const SIZE = [{ r: 27, stalk: 16 }, { r: 37, stalk: 32 }, { r: 50, stalk: 54 }] as const;
/** The age of a ripe one. */
export const RIPE = SIZE.length - 1;
/** The picture of each, by what the rules call what is in it; one that is not ripe has a second one, dark in its glass (`-green`). */
const PICTURES = { box: "fruit-box", fist: "fruit-grip", drop: "fruit-blood" } as const;
/** Its glass has a neck of wood, that ends so far over its middle, in shares of how large it is: there the stalk goes in. */
const NECK = 1.21;
const clamp = (x: number): number => Math.max(0, Math.min(1, x));
const soft = (x: number): number => { const k = clamp(x); return k * k * (3 - 2 * k); };

export const isFruit = (q: Thing): boolean => q.kind === "fruit";
export const ageOf = (q: Thing): number => Math.min(RIPE, Number(q.memo?.["age"] ?? 0));
/** In so many turns it is ripe. */
export const waits = (q: Thing): number => RIPE - ageOf(q);
/** The place on the bough that it hangs at. */
const placeOf = (q: Thing): number => Number(q.memo?.["at"] ?? 0);

type Bulb = { readonly of: string; grown: number; seen: number; /** How much of its size there is room for between the bough and her back. */ fits: number; from: Spot; at: Spot };
/** One that has just been taken: by a hand of hers, or by the ship, that draws it up its stalk. */
type Goes = Bulb & { readonly since: number; readonly picked: boolean };
/** One that has fallen loose as the ship broke, how large its glass is, where it comes to hang, and since when it is open: then it is a container. */
type Loose = Bulb & { readonly since: number; readonly r: number; readonly to: Spot; readonly turn: number; readonly calm: boolean; opened: number | null };
/** So long, in seconds, a container takes to come out of the glass. */
const UNFOLDS = 0.38;
/** So long the crack runs through the bough before anything comes off it: until then they tremble on it. s */
const HOLDS = 0.5;

export class Fruits {
  private readonly art = new Map<string, Painting>();
  private readonly dim = new Map<string, Painting>();
  private readonly all = new Map<string, Bulb>();
  private readonly loose = new Map<string, Loose>();
  private goes: Goes[] = [];
  private asked = false;
  private brings(): void {
    if (this.asked) return; this.asked = true;
    for (const [of, name] of Object.entries(PICTURES)) for (const [to, from] of [[this.art, name], [this.dim, `${name}-green`]] as const) picture(from).then((im) => { to.set(of, im); }).catch(() => { this.asked = false; });
  }
  /** Where the middle of one hangs. `bough`: its places on the ship as that was drawn last; `ship`: the middle of the ship, for as long as it has not been. */
  hangs(q: Thing, bough: readonly Spot[], ship: Spot, z: number, now: number, passed: number, calm: boolean, /** Where her back is at that x: no fruit hangs lower, for in a low window, or as the bough bends, it lay on the doors there. */ back: (x: number) => number | null, /** It has set: before that nothing of it is seen. */ set = true): Spot {
    this.brings();
    const n = placeOf(q), from = bough[n] ?? { x: ship.x + (n - 3) * 150 * z, y: ship.y + 40 * z }, to = ageOf(q), it = this.all.get(q.id) ?? { of: q.of ?? "box", grown: calm ? to : Math.max(0, to - 1), seen: calm ? 1 : 0, fits: 1, from, at: from };
    if (!set) { it.from = it.at = from; it.seen = 0; it.grown = Math.max(0, to - 1); this.all.set(q.id, it); return from; }
    it.grown = calm ? to : it.grown + (to - it.grown) * (1 - Math.exp(-3.2 * passed)); it.seen = calm ? 1 : Math.min(1, it.seen + passed / 0.6); it.from = from;
    const under = back(from.x) ?? Infinity; it.fits = 1; it.fits = Math.max(0.7, Math.min(1, (under - from.y - 4 * z) / ((1 + NECK) * this.size(it, z).r)));
    const { r, stalk } = this.size(it, z), a = calm ? 0 : 0.045 * Math.sin(now * 0.9 + 2.1 * n) * (0.6 + 0.4 * it.grown); it.at = { x: from.x + Math.sin(a) * (stalk + r), y: Math.max(from.y + NECK * r, Math.min(from.y + Math.cos(a) * (stalk + r), under - r - 10 * z)) };
    this.all.set(q.id, it); return it.at;
  }
  private size({ grown, seen, fits }: Pick<Bulb, "grown" | "seen" | "fits">, z: number): { readonly r: number; readonly stalk: number } { const i = Math.min(RIPE - 1, Math.floor(grown)), u = grown - i, a = SIZE[i]!, b = SIZE[i + 1]!, k = z * (0.25 + 0.75 * soft(seen)); return { r: (a.r + (b.r - a.r) * u) * k * fits, stalk: (a.stalk + (b.stalk - a.stalk) * u) * k }; }
  /** Whether anything of it is seen. */
  there(id: string): boolean { return (this.all.get(id)?.seen ?? 0) > 0; }
  /** How large it is on the page. */
  radius(id: string, z: number): number { const it = this.all.get(id); return it === undefined ? SIZE[RIPE]!.r * z : this.size(it, z).r; }
  /** It is off the bough. */
  taken(id: string, picked: boolean, now: number): void { const it = this.all.get(id); if (it === undefined) return; this.all.delete(id); this.goes.push({ ...it, since: now, picked }); }
  /** The ship breaks: every fruit that hangs on it comes loose, sinks clear of what flies apart, and stays there (asked for so, 2026-12-24). */
  loosens(z: number, now: number, calm: boolean, /** Where her back is at that x: they stay clear of it. */ back: (x: number) => number | null): void {
    for (const [i, [id, it]] of [...this.all].toSorted(([, a], [, b]) => a.at.x - b.at.x).entries()) { const { r } = this.size(it, z), x = it.at.x + (i - 1) * 34 * z; this.loose.set(id, { ...it, since: now + HOLDS, r, to: { x, y: Math.max(it.at.y, Math.min(it.from.y + [150, 178, 138][i % 3]! * z, (back(x) ?? Infinity) - 62 * z)) }, calm, turn: [0.5, -0.35, 0.42][i % 3]!, opened: null }); }
    this.all.clear();
  }
  /** There is a ship again: what fell off another is of no fight any more. */
  forgets(): void { this.loose.clear(); }
  /** Its glass breaks, and the container in it is there. Whether there was one. */
  opens(id: string, now: number): boolean { const it = this.loose.get(id); if (it === undefined || it.opened !== null) return false; it.opened = it.calm ? now - UNFOLDS : now; return !it.calm; }
  /** Where one that fell loose hangs; null: this is none. It is pushed off once and goes slower and slower, as anything does out there. */
  fell(id: string, z: number, now: number): Spot | null {
    const it = this.loose.get(id); if (it === undefined) return null;
    if (it.calm) return it.to; const t = Math.max(0, now - it.since), u = 1 - Math.exp(-2.1 * t), shakes = t > 0 ? 0 : 2.4 * z * Math.sin(now * 58 + it.to.x); return { x: shakes + it.at.x + (it.to.x - it.at.x) * u + 5 * z * Math.sin(0.8 * t + it.to.x) * u, y: it.at.y + (it.to.y - it.at.y) * u + 4 * z * Math.sin(0.6 * t) * u };
  }
  /** How far its container has come out of the glass, 0 to 1; one that never was in any is there. */
  unfolds(id: string, now: number): number { const it = this.loose.get(id); return it === undefined ? 1 : it.opened === null ? 0 : soft((now - it.opened) / UNFOLDS); }
  /** The glass of one that fell loose, as long as it is whole. */
  falls(g: CanvasRenderingContext2D, id: string, at: Spot, z: number, now: number): void {
    const it = this.loose.get(id), im = it === undefined ? undefined : (it.grown > RIPE - 0.5 ? this.art : this.dim).get(it.of); if (it === undefined || im === undefined || it.opened !== null) return;
    const { r } = it; g.save(); g.translate(at.x, at.y); g.rotate(it.calm ? 0 : it.turn * (1 - Math.exp(-1.4 * Math.max(0, now - it.since)))); this.stalk(g, { x: 3 * z, y: -NECK * r - 15 * z }, { x: 0, y: 0 }, r, z); this.bulb(g, im, { x: 0, y: 0 }, r); g.restore();
  }
  draw(g: CanvasRenderingContext2D, q: Thing, at: Spot, z: number, now: number, lit: boolean, calm: boolean): void {
    const it = this.all.get(q.id), of = q.of ?? "box"; if (it === undefined || it.seen <= 0) return;
    const { r } = this.size(it, z), ripe = soft(it.grown - RIPE + 1), im = this.art.get(of), dim = this.dim.get(of);
    this.stalk(g, it.from, at, r, z);
    const glows = Math.max(ripe, lit ? 0.5 : 0); if (glows > 0.02 && !inked) { const far = 1.75 * r, c = g.createRadialGradient(at.x, at.y, 0.7 * r, at.x, at.y, far), on = glows * (calm ? 0.42 : 0.42 + 0.07 * Math.sin(now * 1.7)) * (lit ? 1.5 : 1); c.addColorStop(0, `rgba(214,240,160,${Math.min(1, on)})`); c.addColorStop(1, "rgba(160,220,120,0)"); g.fillStyle = c; g.beginPath(); g.arc(at.x, at.y, far, 0, 7); g.fill(); }
    if (im === undefined || dim === undefined) return;
    g.save(); const had = g.globalAlpha; this.bulb(g, dim, at, r); if (ripe > 0.01) { g.globalAlpha = had * ripe; this.bulb(g, im, at, r); } g.restore();
  }
  /** The round of its glass about its middle, and the neck over that. */
  private bulb(g: CanvasRenderingContext2D, im: Painting, at: Spot, r: number): void { const high = (2 * r * im.height) / im.width; g.drawImage(im, at.x - r, at.y + r - high, 2 * r, high); }
  /** It leaves the bough thick, bends to the bulb and goes into its neck. */
  private stalk(g: CanvasRenderingContext2D, from: Spot, at: Spot, r: number, z: number): void {
    const top = { x: at.x + (from.x - at.x) * 0.1, y: at.y - (NECK - 0.05) * r }, bend = { x: from.x, y: (from.y + top.y) / 2 };
    g.save(); g.lineCap = "round";
    if (inked) { /* a chain, link after link, up to the hook */ for (const [wide, tone, dash] of [[6, "#26212c", []], [3.2, "#a1846c", [6 * z, 5 * z]]] as const) { g.strokeStyle = tone; g.lineWidth = wide * z; g.setLineDash([...dash]); g.beginPath(); g.moveTo(from.x, from.y - 5 * z); g.quadraticCurveTo(bend.x, bend.y, top.x, top.y + 3 * z); g.stroke(); } g.restore(); return; }
    for (const [w0, w1, tone, dx] of [[7, 5, "#8d7d6f", 0], [4.6, 3, "#e4d5c4", -0.8]] as const) { g.strokeStyle = tone; g.lineWidth = w1 * z; g.beginPath(); g.moveTo(from.x + dx * z, from.y - 5 * z); g.quadraticCurveTo(bend.x + dx * z, bend.y, top.x + dx * z, top.y); g.stroke(); g.lineWidth = w0 * z; g.beginPath(); g.moveTo(from.x + dx * z, from.y - 5 * z); g.lineTo(from.x + dx * z, from.y + 1.5 * z); g.stroke(); }
    g.restore();
  }
  /** Those that are just being taken: the ship draws its own up the stalk into the bough; of one she has picked the empty stalk springs back. */
  leaves(g: CanvasRenderingContext2D, z: number, now: number): void {
    this.goes = this.goes.filter((q) => now - q.since < 0.75);
    for (const q of this.goes) {
      const t = (now - q.since) / 0.75, { r } = this.size(q, z), im = this.art.get(q.of), up = soft(t * 1.15), at = q.picked ? { x: q.from.x + 10 * z * Math.sin(t * 22) * (1 - t), y: q.at.y + (q.from.y - q.at.y) * soft(t * 1.6) * 0.8 } : { x: q.at.x + (q.from.x - q.at.x) * up, y: q.at.y + (q.from.y - q.at.y) * up }, k = q.picked ? 0 : r * (1 - 0.85 * up);
      if (at.y - k > q.from.y + 3 * z) this.stalk(g, q.from, at, Math.max(6 * z, k), z);
      if (q.picked || im === undefined) continue;
      g.save(); g.globalAlpha *= 1 - soft((t - 0.6) / 0.4); this.bulb(g, im, at, k); g.restore();
    }
  }
}
