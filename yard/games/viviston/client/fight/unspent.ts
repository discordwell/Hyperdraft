// What she threw at a ship in the turn in which the last ship breaks comes back to her (asked for so, 2026-12-24). It does not go to pieces: it comes off
// the hull it struck as whole as it was, drifts there and turns over, and one of her hands fetches it. The times are the turn's (play.ts), the stage moves it.
import type { Spot } from "./arms-types.ts";

type One = { from: Spot; /** The way it goes, one long. */ readonly way: Spot; since: number; lean: number; /** A hand takes it from there: when, and for how long. */ taken: { readonly since: number; readonly takes: number } | null };
const turnedBy = ({ x, y }: Spot, by: number): Spot => ({ x: x * Math.cos(by) - y * Math.sin(by), y: x * Math.sin(by) + y * Math.cos(by) });

export class Unspent {
  private readonly all = new Map<string, One>();
  /** Where each that she threw this turn struck last, the way it came, and how it lay there. */
  private struck = new Map<string, Spot & { readonly way: Spot; readonly lean: number }>();
  private turn = 0;
  strikes(id: string, turn: number, at: Spot, way: Spot, lean: number): void { if (turn !== this.turn) { this.struck.clear(); this.turn = turn; } this.struck.set(id, { ...at, way, lean }); }
  /** It comes off there: the nth of them, so that no two go the same way. `or`: where, if nobody has seen it strike. */
  comesOff(id: string, nth: number, or: Spot, now: number, off = id): Spot {
    const { from, way, lean } = this.off(off, nth, or); this.all.set(id, { from, way, since: now, lean, taken: null }); return from;
  }
  /** Where that struck, and which way the nth goes from there. */
  off(id: string, nth: number, or: Spot): { readonly from: Spot; readonly way: Spot; readonly lean: number } {
    const at = this.struck.get(id), fans = nth === 0 ? 0 : (nth % 2 ? 1 : -1) * 0.55 * Math.ceil(nth / 2);
    return { from: at === undefined ? or : { x: at.x, y: at.y }, way: turnedBy(at === undefined ? { x: 0, y: 1 } : { x: -at.way.x, y: -at.way.y }, fans), lean: at?.lean ?? 0 };
  }
  /** Until now it stood in that hull, and went where that was thrown to. */
  lets(id: string, at: Spot, lean: number, now: number): void { const one = this.all.get(id), had = this.struck.get(id); if (had !== undefined) this.struck.set(id, { ...had, ...at, lean }); if (one !== undefined && one.taken === null) Object.assign(one, { from: { ...at }, since: now, lean }); }
  has(id: string): boolean { return this.all.has(id); }
  /** Where it drifts: off the hull at once, and then slowly on. */
  at(id: string, z: number, now: number): Spot | null { const one = this.all.get(id); if (one === undefined) return null; const t = Math.max(0, now - one.since), far = z * (95 * (1 - Math.exp(-5 * t)) + 45 * t); return { x: one.from.x + one.way.x * far, y: one.from.y + one.way.y * far }; }
  /** A hand has it from now on, and is there with it in so many seconds. */
  goes(id: string, now: number, takes: number): void { const one = this.all.get(id); if (one !== undefined) one.taken = { since: now, takes }; }
  /** How far it has turned over: on and on while it drifts, and level again, on its feet or on its head, as it is set down. */
  lean(id: string, now: number): number {
    const one = this.all.get(id); if (one === undefined) return 0; const { lean, since, taken } = one, turned = lean + (lean < 0 ? -1 : 1) * 0.7 * ((taken?.since ?? now) - since); if (taken === null) return turned;
    const u = Math.max(0, Math.min(1, (now - taken.since) / (0.6 * taken.takes))); return turned + (Math.round(turned / Math.PI) * Math.PI - turned) * u * u * (3 - 2 * u);
  }
  lands(id: string): void { this.all.delete(id); }
  clear(): void { this.all.clear(); }
}
