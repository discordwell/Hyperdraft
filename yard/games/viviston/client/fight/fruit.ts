// What hangs on the Orchard: bulbs of glass on stalks under its long bough (asked for so, 2026-12-23: how one sees at a glance
// which fruit is what, and when it is ripe). What is in a bulb is seen in it. The riper it is the larger it is, and the lower it
// hangs; the ripe one has a light in it, and that is the one the ship takes as the turn ends.

import { picture } from "../../look/art.ts";
import type { Spot } from "./arms-types.ts";
import type { Thing } from "./seam.ts";

/** By its age: how large it is across, and how long its stalk is; at a height of the window of 934. */
const SIZE = [{ r: 27, stalk: 16 }, { r: 37, stalk: 32 }, { r: 50, stalk: 54 }] as const, RIPE = SIZE.length - 1;
const KINDS = ["box", "fist", "drop"] as const;
const clamp = (x: number): number => Math.max(0, Math.min(1, x));
const soft = (x: number): number => { const k = clamp(x); return k * k * (3 - 2 * k); };

export const isFruit = (q: Thing): boolean => q.kind === "fruit";
export const ageOf = (q: Thing): number => Math.min(RIPE, Number(q.memo?.["age"] ?? 0));
/** In so many turns it is ripe. */
export const waits = (q: Thing): number => RIPE - ageOf(q);
/** The place on the bough that it hangs at. */
const placeOf = (q: Thing): number => Number(q.memo?.["at"] ?? 0);

type Bulb = { grown: number; seen: number; from: Spot; at: Spot };
/** One that has just been taken: by a hand of hers, or by the ship, that draws it up its stalk. */
type Goes = Bulb & { readonly of: string; readonly since: number; readonly picked: boolean };

export class Fruits {
  private readonly art = new Map<string, HTMLImageElement>();
  private readonly dim = new Map<string, HTMLCanvasElement>();
  private readonly all = new Map<string, Bulb>();
  private goes: Goes[] = [];
  private asked = false;
  private brings(): void {
    if (this.asked) return; this.asked = true;
    for (const of of KINDS) picture(`fruit-${of}`).then((im) => {
      this.art.set(of, im);
      // One that is not ripe is dark in its glass, and green.
      const c = Object.assign(document.createElement("canvas"), { width: im.width, height: im.height }), g = c.getContext("2d")!; g.drawImage(im, 0, 0); g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(16,34,22,.58)"; g.beginPath(); g.arc(im.width / 2, im.height / 2, 0.445 * im.width, 0, 7); g.fill(); this.dim.set(of, c);
    }).catch(() => { this.asked = false; });
  }
  /** Where the middle of one hangs. `bough`: its places on the ship as that was drawn last; `ship`: the middle of the ship, for as long as it has not been. */
  hangs(q: Thing, bough: readonly Spot[], ship: Spot, z: number, now: number, passed: number, calm: boolean): Spot {
    this.brings();
    const n = placeOf(q), from = bough[n] ?? { x: ship.x + (n - 3) * 150 * z, y: ship.y + 40 * z }, to = ageOf(q), it = this.all.get(q.id) ?? { grown: calm ? to : Math.max(0, to - 1), seen: calm ? 1 : 0, from, at: from };
    it.grown = calm ? to : it.grown + (to - it.grown) * (1 - Math.exp(-3.2 * passed)); it.seen = calm ? 1 : Math.min(1, it.seen + passed / 0.6); it.from = from;
    const { r, stalk } = this.size(it, z), a = calm ? 0 : 0.045 * Math.sin(now * 0.9 + 2.1 * n) * (0.6 + 0.4 * it.grown); it.at = { x: from.x + Math.sin(a) * (stalk + r), y: from.y + Math.cos(a) * (stalk + r) };
    this.all.set(q.id, it); return it.at;
  }
  private size({ grown, seen }: Pick<Bulb, "grown" | "seen">, z: number): { readonly r: number; readonly stalk: number } { const i = Math.min(RIPE - 1, Math.floor(grown)), u = grown - i, a = SIZE[i]!, b = SIZE[i + 1]!, k = z * (0.25 + 0.75 * soft(seen)); return { r: (a.r + (b.r - a.r) * u) * k, stalk: (a.stalk + (b.stalk - a.stalk) * u) * k }; }
  /** How large it is on the page. */
  radius(id: string, z: number): number { const it = this.all.get(id); return it === undefined ? SIZE[RIPE]!.r * z : this.size(it, z).r; }
  /** It is off the bough. */
  taken(id: string, of: string, picked: boolean, now: number): void { const it = this.all.get(id); if (it === undefined) return; this.all.delete(id); this.goes.push({ ...it, of, since: now, picked }); }
  draw(g: CanvasRenderingContext2D, q: Thing, at: Spot, z: number, now: number, lit: boolean, calm: boolean): void {
    const it = this.all.get(q.id), of = q.of ?? "box"; if (it === undefined) return;
    const { r } = this.size(it, z), ripe = soft(it.grown - RIPE + 1), im = this.art.get(of), dim = this.dim.get(of);
    this.stalk(g, it.from, at, r, z);
    if (ripe > 0.02) { const far = 1.75 * r, c = g.createRadialGradient(at.x, at.y, 0.7 * r, at.x, at.y, far), on = ripe * (calm ? 0.42 : 0.42 + 0.07 * Math.sin(now * 1.7)) * (lit ? 1.5 : 1); c.addColorStop(0, `rgba(214,240,160,${Math.min(1, on)})`); c.addColorStop(1, "rgba(160,220,120,0)"); g.fillStyle = c; g.beginPath(); g.arc(at.x, at.y, far, 0, 7); g.fill(); }
    if (im === undefined || dim === undefined) return;
    g.save(); const had = g.globalAlpha; g.drawImage(dim, at.x - r, at.y - r, 2 * r, 2 * r); if (ripe > 0.01 || lit) { g.globalAlpha = had * Math.max(ripe, lit ? 0.6 : 0); g.drawImage(im, at.x - r, at.y - r, 2 * r, 2 * r); } g.restore();
  }
  /** It leaves the bough thick, bends to the bulb and holds it by a collar. */
  private stalk(g: CanvasRenderingContext2D, from: Spot, at: Spot, r: number, z: number): void {
    const top = { x: at.x + (from.x - at.x) * 0.1, y: at.y - 0.93 * r }, bend = { x: from.x, y: (from.y + top.y) / 2 };
    g.save(); g.lineCap = "round";
    for (const [w0, w1, tone, dx] of [[7, 5, "#8d7d6f", 0], [4.6, 3, "#e4d5c4", -0.8]] as const) { g.strokeStyle = tone; g.lineWidth = w1 * z; g.beginPath(); g.moveTo(from.x + dx * z, from.y - 5 * z); g.quadraticCurveTo(bend.x + dx * z, bend.y, top.x + dx * z, top.y); g.stroke(); g.lineWidth = w0 * z; g.beginPath(); g.moveTo(from.x + dx * z, from.y - 5 * z); g.lineTo(from.x + dx * z, from.y + 1.5 * z); g.stroke(); }
    g.fillStyle = "#8d7d6f"; g.beginPath(); g.ellipse(top.x, top.y + 1.5 * z, 0.34 * r, 0.13 * r, 0, 0, 7); g.fill(); g.fillStyle = "#e4d5c4"; g.beginPath(); g.ellipse(top.x - 0.6 * z, top.y, 0.31 * r, 0.1 * r, 0, 0, 7); g.fill();
    g.restore();
  }
  /** Those that are just being taken: the ship draws its own up the stalk into the bough; of one she has picked the empty stalk springs back. */
  leaves(g: CanvasRenderingContext2D, z: number, now: number): void {
    this.goes = this.goes.filter((q) => now - q.since < 0.75);
    for (const q of this.goes) {
      const t = (now - q.since) / 0.75, { r } = this.size(q, z), im = this.art.get(q.of), up = soft(t * 1.15), at = q.picked ? { x: q.from.x + 10 * z * Math.sin(t * 22) * (1 - t), y: q.at.y + (q.from.y - q.at.y) * soft(t * 1.6) * 0.8 } : { x: q.at.x + (q.from.x - q.at.x) * up, y: q.at.y + (q.from.y - q.at.y) * up }, k = q.picked ? 0 : r * (1 - 0.85 * up);
      if (at.y - k > q.from.y + 3 * z) this.stalk(g, q.from, at, Math.max(6 * z, k), z);
      if (q.picked || im === undefined) continue;
      g.save(); g.globalAlpha *= 1 - soft((t - 0.6) / 0.4); g.drawImage(im, at.x - k, at.y - k, 2 * k, 2 * k); g.restore();
    }
  }
}
