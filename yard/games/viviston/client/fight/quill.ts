// A ship that puts off what a hand of hers is about to do (the Harrow): one plate of its bow swings out, strikes the wrist aside, and goes back in (asked for so, 2026-12-23).
import type { Spot } from "./arms-types.ts";
import type { Part } from "./castings.ts";
import { bar, put } from "./castings.ts";
import type { Metal } from "./metal.ts";

/** Seconds until it is at the wrist, how long it stands there, and until it is in again. */
export const KNOCKS = 0.24;
const STAYS = 0.12, IN = 0.34;
/** How far aside it is as it sets out, in radians, and how much broader than the plates beside it: over her hands, or nobody saw what had struck there. */
const SWINGS = 0.95, BROAD = 1.5;
/** From its point, y = 0, back toward where it comes out from under the hull, in points at a page 1728 wide: one long plate, broadest a third of the way back; and what follows it when it goes further. */
const PLATE: Part = { pts: [[0, 0], [15, -60], [17, -110], [11, -200], [-11, -200], [-14, -100], [-8, -48]], keen: [[0, 2], [6, 7]] }, REST: Part = { pts: [[-11, 0], [11, 0], [11, 90], [-11, 90]], length: true };

type Quill = { readonly by: string; readonly hand: string; /** Where it strikes. */ readonly to: Spot; readonly from: number; struck: boolean };
/** Where its point is, `t` seconds after it set out from there to that place: it swings in from the side. */
export function reaches(foot: Spot, to: Spot, t: number): Spot {
  const q = Math.min(1, t / KNOCKS), out = q < 1 ? Math.sin((q * Math.PI) / 2) : 1 - Math.max(0, Math.min(1, (t - KNOCKS - STAYS) / IN)) ** 1.6, aside = (to.x < foot.x ? 1 : -1) * SWINGS * (1 - q ** 2.2);
  const cos = Math.cos(aside), sin = Math.sin(aside), dx = (to.x - foot.x) * out, dy = (to.y - foot.y) * out; return { x: foot.x + dx * cos - dy * sin, y: foot.y + dx * sin + dy * cos };
}
export class Quills {
  private all: Quill[] = [];
  add(by: string, hand: string, to: Spot, now: number): void { this.all.push({ by, hand, to, from: now, struck: false }); }
  /** Whoever is struck in this picture. */
  strikes(now: number): readonly { readonly hand: string; readonly by: string; readonly at: Spot }[] {
    this.all = this.all.filter((q) => now - q.from < KNOCKS + STAYS + IN);
    return this.all.flatMap((q) => { if (q.struck || now - q.from < KNOCKS) return []; q.struck = true; return [{ hand: q.hand, by: q.by, at: q.to }]; });
  }
  /** What a ship has out just now, for one that is painted with it: to which place, and since when, s. */
  of(id: string, now: number): { readonly to: Spot; readonly t: number } | null { const q = this.all.findLast((one) => one.by === id && now >= one.from); return q === undefined ? null : { to: q.to, t: now - q.from }; }
  /** Over all of them. `root`: where it comes out of the bow. `own`: a ship that is painted with one draws it itself. */
  draw(g: CanvasRenderingContext2D, now: number, z: number, root: (id: string) => Spot | null, metal: (id: string) => Metal, own: (id: string) => boolean): void {
    for (const { by, to, from } of this.all) {
      const t = now - from, foot = root(by); if (foot === null || t < 0 || own(by)) continue;
      const tip = reaches(foot, to, t), x = tip.x - foot.x, y = tip.y - foot.y, long = Math.hypot(x, y) / z; if (long < 14) continue;
      const m = metal(by); g.save(); g.translate(tip.x, tip.y); g.rotate(Math.atan2(y, x) - Math.PI / 2); g.scale(BROAD * z, z); if (long > 200) bar(g, m, REST, -long, -200); put(g, m, PLATE, -long); g.restore();
    }
  }
}
