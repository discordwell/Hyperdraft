// Somebody aboard gives hands of hers what would have drifted off: one long arm of theirs comes out of her where they sit,
// takes it, gives it over, goes on to the next one, and goes in again; their name stands beside it for a moment. The turn
// does not wait for any of it, and what the arm carries can be taken up all the while. With reduced motion there is only the name.

import type { Reach, Spot } from "./arms-types.ts";
import type { Ev } from "./seam.ts";

/** The arm that reaches in, whoever's it is. This one line is all there is of how it looks: another hand is another `looks`, another sleeve another `arm`. */
const LIMB: Pick<Reach, "looks" | "metal" | "arm"> = { looks: "plain", metal: false, arm: "sleeve" };

/** What people aboard have given to hands of hers, in this order: the rules name whoever it was right before what they did. */
export const gifts = (events: readonly Ev[]): { readonly who: string; readonly thing: string }[] =>
  events.flatMap((e, i) => { const g = events[i + 1]; return e.t === "person" && e.id !== undefined && g?.t === "give" && g.to != null ? [{ who: e.id, thing: g.to }] : []; });

/** Seconds: out to where it drifts, over to the hand, in again; and how long a name stays. */
const OUT = 0.13, OVER = 0.2, HOME = 0.24, NAMED = 1.6;
const ease = (k: number): number => { const q = Math.max(0, Math.min(1, k)); return q * q * (3 - 2 * q); };
const between = (a: Spot, b: Spot, k: number): Spot => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });

type Catch = { readonly thing: string; readonly from: Spot; /** The arm sets out for it, and is done with it. */ readonly since: number; done: number; has: boolean; /** Where the thing was seen last. */ at: Spot; /** Where the palm was when it set out. */ start: Spot | null };
type Giver = { readonly text: string; catches: Catch[]; palm: Spot | null; named: { readonly near: string; readonly since: number; readonly until: number; /** Where it stands from the middle of the thing, and on the page. */ off: Spot | null; at: Spot | null } };

export class Givers {
  private readonly all = new Map<string, Giver>();
  /** `who` gives this thing, which lies at `from`, to a hand. */
  add(who: string, text: string, thing: string, from: Spot, now: number, calm: boolean): void {
    const g: Giver = this.all.get(who) ?? { text, catches: [], palm: null, named: { near: thing, since: now, until: now, off: null, at: null } }, since = Math.max(now, g.catches.at(-1)?.done ?? now);
    if (!calm) g.catches.push({ thing, from, since, done: since + OUT + OVER, has: true, at: from, start: null });
    g.named = { near: thing, since: g.named.until > now ? g.named.since : now, until: (calm ? now : since) + NAMED, off: null, at: null };
    this.all.set(who, g);
  }
  /** Where a thing is while an arm has it or comes for it, on its way to where it belongs. Null: nobody has it. */
  carried(thing: string, to: Spot, now: number): Spot | null {
    for (const g of this.all.values()) for (const c of g.catches) if (c.thing === thing && c.has) {
      if (now >= c.done) c.has = false;
      return (c.at = between(c.from, to, ease((now - c.since - OUT) / OVER)));
    }
    return null;
  }
  /** Somebody takes it out of the arm. */
  lets(thing: string, now: number): void { for (const g of this.all.values()) for (const c of g.catches) if (c.thing === thing && c.has) { c.has = false; c.done = Math.max(c.since, Math.min(c.done, now)); } }
  /** The arms as they are now, one for each of them. `root`: where on her somebody sits; null: she is not seen there. */
  arms(now: number, root: (who: string) => Spot | null, size: number, r: number): Reach[] {
    return [...this.all].flatMap(([who, g]): Reach[] => {
      const c = g.catches.findLast((q) => q.since <= now), at = c === undefined ? null : root(who);
      if (c === undefined || at === null || now >= c.done + HOME) { g.palm = null; if (c !== undefined && now >= c.done + HOME) g.catches = []; return []; }
      // The palm stands on the near side of what it holds, so that this is seen, and its number.
      const far = Math.hypot(c.at.x - at.x, c.at.y - at.y) || 1, there = between(at, c.at, Math.max(0, 1 - (0.8 * r) / far));
      const palm = now < c.done ? between((c.start ??= g.palm ?? at), there, ease((now - c.since) / OUT)) : between(there, at, ease((now - c.done) / HOME)), out = Math.min(1, Math.hypot(palm.x - at.x, palm.y - at.y) / (3 * size)), holds = c.has && now >= c.since + OUT;
      g.palm = palm;
      return [{ ...LIMB, id: `of:${who}`, root: at, palm, on: holds ? { ...c.at, r } : null, size: size * (0.35 + 0.65 * out), shut: holds ? 1 : 0.15, tremble: 0, tired: 0, limp: 0, lit: 0 }];
    });
  }
  /**
   * The names that stand now, each beside what was given last, and how plainly. `spot`: where that is; null when no hand has it any more, and the name
   * stays where it was. `beside`: finds the name its place there, from the middle of the thing; asked once, so that it does not hop about.
   */
  names(now: number, calm: boolean, spot: (thing: string) => Spot | null, beside: (thing: string, text: string) => Spot): { readonly text: string; readonly at: Spot; readonly seen: number }[] {
    return [...this.all].flatMap(([who, g]) => {
      const { named: n } = g, p = spot(n.near);
      if (now >= n.until) { if (g.catches.length === 0) this.all.delete(who); return []; }
      if (p !== null) { const off = (n.off ??= beside(n.near, g.text)); n.at = { x: p.x + off.x, y: p.y + off.y }; }
      return n.at === null ? [] : [{ text: g.text, at: n.at, seen: calm ? 1 : Math.min(1, (now - n.since) / 0.12, (n.until - now) / 0.35) }];
    });
  }
  clear(): void { this.all.clear(); }
}
