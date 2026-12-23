// A ship that puts off what a hand of hers is about to do (the Harrow): one plate of its bow shoots out, strikes the wrist aside, and goes back in (asked for so, 2026-12-23).
import type { Spot } from "./arms-types.ts";
import type { Part } from "./castings.ts";
import { put } from "./castings.ts";
import type { Metal } from "./metal.ts";

/** Seconds until it is at the wrist, how long it stands there, and until it is in again. */
export const KNOCKS = 0.12;
const STAYS = 0.05, IN = 0.26;
/** From its point back to where it comes out from under the hull, in points at a page 1728 wide: one long plate, broadest a third of the way back. */
const BLADE = (long: number): Part => ({ pts: [[0, 0], [-0.3 * long, -15], [-0.55 * long, -17], [-long, -10], [-long, 12], [-0.5 * long, 14], [-0.24 * long, 8]], keen: [[0, 2]], ground: 6 });
/** Cast once for each forty points of length, as long as it is when it is all the way out: until then its back would stand out on the other side of the hull, so nothing is drawn behind the foot. */
const cast = new Map<number, Part>();
const bladeOf = (long: number): Part => { const n = Math.ceil(long / 40) * 40, had = cast.get(n); if (had !== undefined) return had; const made = BLADE(n); cast.set(n, made); return made; };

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
      const out = t < KNOCKS ? (t / KNOCKS) ** 2.2 : 1 - Math.max(0, Math.min(1, (t - KNOCKS - STAYS) / IN)) ** 1.6, x = to.x - foot.x, y = to.y - foot.y, long = Math.hypot(x, y) / z; if (long * out < 14) continue;
      g.save(); g.translate(foot.x + x * out, foot.y + y * out); g.rotate(Math.atan2(y, x)); g.scale(z, z); g.beginPath(); g.rect(-long * out, -40, long * out + 20, 80); g.clip(); put(g, metal(by), bladeOf(long)); g.restore();
    }
  }
}
