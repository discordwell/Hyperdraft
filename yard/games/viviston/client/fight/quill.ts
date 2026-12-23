// A ship that puts off what a hand of hers is about to do (the Harrow): one plate of its bow shoots out, strikes the wrist aside, and goes back in (asked for so, 2026-12-23).
import type { Spot } from "./arms-types.ts";
import type { Shape } from "./blows.ts";
import { edge, form } from "./blows.ts";
import type { Metal } from "./metal.ts";

/** Seconds until it is at the wrist, how long it stands there, and until it is in again. */
export const KNOCKS = 0.12;
const STAYS = 0.05, IN = 0.26;
/** From its point back to where it comes out from under the hull, in points at a page 1728 wide: one long plate, broadest a third of the way back. */
const BLADE = (long: number): Shape => [[0, 0], [-0.3 * long, -15], [-0.55 * long, -17], [-long, -10], [-long, 12], [-0.5 * long, 14], [-0.24 * long, 8]];

type Quill = { readonly by: string; readonly hand: string; /** Where it strikes. */ readonly to: Spot; readonly from: number; struck: boolean };
export class Quills {
  private all: Quill[] = [];
  add(by: string, hand: string, to: Spot, now: number): void { this.all.push({ by, hand, to, from: now, struck: false }); }
  /** Whoever is struck in this picture. */
  strikes(now: number): readonly { readonly hand: string; readonly by: string; readonly at: Spot }[] {
    this.all = this.all.filter((q) => now - q.from < KNOCKS + STAYS + IN);
    return this.all.flatMap((q) => { if (q.struck || now - q.from < KNOCKS) return []; q.struck = true; return [{ hand: q.hand, by: q.by, at: q.to }]; });
  }
  /** Under the ships, so that it comes out from behind the plates of the bow. `root`: where that is. */
  draw(g: CanvasRenderingContext2D, now: number, z: number, root: (id: string) => Spot | null, metal: (id: string) => Metal): void {
    for (const { by, to, from } of this.all) {
      const t = now - from, foot = root(by); if (foot === null || t < 0) continue;
      const out = t < KNOCKS ? (t / KNOCKS) ** 2.2 : 1 - Math.max(0, Math.min(1, (t - KNOCKS - STAYS) / IN)) ** 1.6, x = to.x - foot.x, y = to.y - foot.y, long = (Math.hypot(x, y) * out) / z; if (long < 14) continue;
      g.save(); g.translate(foot.x + x * out, foot.y + y * out); g.rotate(Math.atan2(y, x)); g.scale(z, z); const blade = BLADE(long); form(g, metal(by), blade, 0.05); edge(g, blade.slice(0, 3), 1.6); g.restore();
    }
  }
}
