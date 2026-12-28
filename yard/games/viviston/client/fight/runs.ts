// She runs a ship down: the hand that has it swings it out before her brow, she draws back, goes into it with all she carries, and it is thrown back into its bay
// (Dead Ahead: asked for so, 2026-12-24).
import type { Spot } from "./arms-types.ts";
import type { Foe } from "./seam.ts";
import type { Away } from "./strikes.ts";

const clamp = (x: number): number => Math.max(0, Math.min(1, x));
const soft = (x: number): number => { const k = clamp(x); return k * k * (3 - 2 * k); };
/** By this share of the time the ship is out before her brow, and she has drawn back; the rest is her run. */
const OUT = 0.6;
/** So far she draws back, as a share of how far she goes; and in seconds how fast she comes home from it, and the ship into its bay. */
const BACK = 0.45, HOME = 0.2, FALLS = 0.42;
/** So far it is turned out there: it lies across her way. */
const ACROSS = 1.35;
/** How far out of her place she is, 1 for as far as she goes: `t` seconds after she met it, less than 0 before that. */
export function surges(t: number, lead: number): number {
  if (t < -lead || t > 7 * HOME) return 0;
  if (t >= 0) return (1 + t / (2 * HOME)) * Math.exp(-t / HOME);
  const on = 1 + t / lead; return on < OUT ? -BACK * soft(on / OUT) : -BACK + (1 + BACK) * ((on - OUT) / (1 - OUT)) ** 2;
}
type Run = { readonly id: string; readonly to: Spot; readonly at: number; readonly lead: number; readonly far: number };
export class Runs {
  private all: Run[] = [];
  /** She meets this ship in `lead` seconds, `to` from its place, and goes on with it for so far. */
  add(id: string, to: Spot, far: number, now: number, lead: number): void { this.all = [...this.all.filter((r) => r.id !== id), { id, to, far, at: now + lead, lead }]; }
  /** Where those ships are meanwhile, over those that `had` left their places already. */
  away(now: number, had: ReadonlyMap<string, Away>): ReadonlyMap<string, Away> {
    this.all = this.all.filter((r) => now < r.at + FALLS); if (this.all.length === 0) return had;
    const out = new Map(had);
    for (const { id, to, at, lead, far } of this.all) {
      const t = now - at, on = t < 0 ? soft((1 + t / lead) / OUT) : 1 - soft(t / FALLS), hit = t < 0 ? 0 : Math.sin(Math.PI * clamp(t / FALLS)), a = out.get(id) ?? { x: 0, y: 0, lean: 0, how: 0 };
      out.set(id, { x: a.x + to.x * on + 1.2 * far * hit, y: a.y + to.y * on - 0.5 * far * hit, lean: a.lean - ACROSS * on - 0.4 * hit, how: Math.max(a.how, on) });
    }
    return out;
  }
}
/** A ship that does nothing this turn, though nobody holds it, has lost its way and rolls about its middle (Pile-Up: asked for so, 2026-12-24). */
export function adrift(all: readonly Foe[], now: number, had: ReadonlyMap<string, Away>): ReadonlyMap<string, Away> {
  if (all.length === 0) return had; const out = new Map(had);
  for (const f of all) { const a = out.get(f.id) ?? { x: 0, y: 0, lean: 0, how: 0 }; out.set(f.id, { ...a, lean: a.lean + 0.34 * Math.sin(1.3 * now + f.slot) }); }
  return out;
}
