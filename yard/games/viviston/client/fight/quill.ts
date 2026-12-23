// A ship that puts off what a hand of hers is about to do (the Harrow): one plate of its bow shoots out, strikes the wrist aside, and goes back in (asked for so, 2026-12-23).
import type { Spot } from "./arms-types.ts";
import type { Part } from "./castings.ts";
import { bar, put } from "./castings.ts";
import type { Metal } from "./metal.ts";

/** Seconds until it is at the wrist, how long it stands there, and until it is in again. */
export const KNOCKS = 0.12;
const STAYS = 0.05, IN = 0.26;
/** From its point, y = 0, back toward where it comes out from under the hull, in points at a page 1728 wide: one long plate, broadest a third of the way back; and what follows it when it goes further. */
const PLATE: Part = { pts: [[0, 0], [15, -60], [17, -110], [11, -200], [-11, -200], [-14, -100], [-8, -48]], keen: [[0, 2], [6, 7]] }, REST: Part = { pts: [[-11, 0], [11, 0], [11, 90], [-11, 90]], length: true };

type Quill = { readonly by: string; readonly hand: string; /** Where it strikes. */ readonly to: Spot; readonly from: number; struck: boolean };
const far = (t: number): number => (t < KNOCKS ? (t / KNOCKS) ** 2.2 : 1 - Math.max(0, Math.min(1, (t - KNOCKS - STAYS) / IN)) ** 1.6);
export class Quills {
  private all: Quill[] = [];
  add(by: string, hand: string, to: Spot, now: number): void { this.all.push({ by, hand, to, from: now, struck: false }); }
  /** Whoever is struck in this picture. */
  strikes(now: number): readonly { readonly hand: string; readonly by: string; readonly at: Spot }[] {
    this.all = this.all.filter((q) => now - q.from < KNOCKS + STAYS + IN);
    return this.all.flatMap((q) => { if (q.struck || now - q.from < KNOCKS) return []; q.struck = true; return [{ hand: q.hand, by: q.by, at: q.to }]; });
  }
  /** What a ship has out just now, for one that is painted with it: how far of the way to that place, 0 to 1. */
  of(id: string, now: number): { readonly to: Spot; readonly out: number } | null { const q = this.all.findLast((one) => one.by === id && now >= one.from); return q === undefined ? null : { to: q.to, out: far(now - q.from) }; }
  /** Under the ships, so that it comes out from behind the plates of the bow. `root`: where that is. */
  draw(g: CanvasRenderingContext2D, now: number, z: number, root: (id: string) => Spot | null, metal: (id: string) => Metal): void {
    for (const { by, to, from } of this.all) {
      const t = now - from, foot = root(by); if (foot === null || t < 0) continue;
      const out = far(t), x = to.x - foot.x, y = to.y - foot.y, long = (Math.hypot(x, y) * out) / z; if (long < 14) continue;
      const m = metal(by); g.save(); g.translate(foot.x + x * out, foot.y + y * out); g.rotate(Math.atan2(y, x) - Math.PI / 2); g.scale(z, z); if (long > 200) bar(g, m, REST, -long, -200); put(g, m, PLATE, -long); g.restore();
    }
  }
}
