// A ship that she swallows: it turns bow down over the open bay, goes in, and there is no more of it (Gullet: asked for so, 2026-12-24).
import type { Spot } from "./arms-types.ts";
import type { Away } from "./strikes.ts";

const clamp = (x: number): number => Math.max(0, Math.min(1, x));
const soft = (x: number): number => { const k = clamp(x); return k * k * (3 - 2 * k); };
/** By this share of the time it has turned and hangs over the bay; the rest is the gulp, slow at first. What is left of its size once it is inside, and how long that is still there. */
const TURNS = 0.45, LEFT = 0.1, STAYS = 1.5;
type Gulp = { readonly to: Spot; readonly up: number; readonly lean: number; readonly at: number; readonly lead: number };

export class Swallows {
  private readonly all = new Map<string, Gulp>();
  /** It is inside in `lead` seconds. `to`: from its place to the middle of the bay; `up`: so far it is lifted before that; `lean`: turned by so much its bow is down. */
  add(id: string, to: Spot, up: number, lean: number, now: number, lead: number): void { this.all.set(id, { to, up, lean, at: now, lead }); }
  private on(id: string, now: number): { readonly g: Gulp; readonly turned: number; readonly in: number } | null {
    const g = this.all.get(id); if (g === undefined) return null;
    const t = (now - g.at) / g.lead; if (t > STAYS) { this.all.delete(id); return null; }
    return { g, turned: soft(t / TURNS), in: clamp((t - TURNS) / (1 - TURNS)) ** 2 };
  }
  /** How large it still is, 1 for all of it. */
  size(id: string, now: number): number { const it = this.on(id, now); return it === null ? 1 : 1 - (1 - LEFT) * it.in; }
  /** How much of it is still seen: the last of it is in the dark of the bay. */
  seen(id: string, now: number): number { const it = this.on(id, now); return it === null ? 1 : 1 - soft((it.in - 0.55) / 0.4); }
  /** Where those ships are meanwhile, over those that `had` left their places already. */
  away(now: number, had: ReadonlyMap<string, Away>): ReadonlyMap<string, Away> {
    if (this.all.size === 0) return had;
    const out = new Map(had);
    for (const id of [...this.all.keys()]) {
      const it = this.on(id, now); if (it === null) continue;
      const { g } = it, a = out.get(id) ?? { x: 0, y: 0, lean: 0, how: 0 };
      out.set(id, { x: a.x + g.to.x * Math.max(0.6 * it.turned, it.in), y: a.y - g.up * it.turned * (1 - it.in) + g.to.y * it.in, lean: a.lean + g.lean * it.turned, how: Math.max(a.how, it.turned) });
    }
    return out;
  }
}
