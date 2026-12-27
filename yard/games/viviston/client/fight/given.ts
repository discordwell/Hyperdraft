// Somebody aboard gives hands of hers what would have drifted off: one more long arm of hers, with their sign on it, comes
// out of her where they sit, takes it, gives it over, goes on to the next one, and goes in again; their name stands beside it
// for a moment. Where it takes hold the number of what it holds jumps, if the rules let it grow. The turn does not wait for any
// of it, and what the arm carries can be taken up all the while. With reduced motion there is only the name.

import type { Reach, Spot } from "./arms-types.ts";
import type { Ev } from "./seam.ts";

/** The arm that reaches in: one more of hers, with his chalk on its palm. Nobody grows out of her side (asked for so, 2026-12-23). */
const LIMB: Pick<Reach, "looks" | "metal" | "chalk" | "palmOut"> = { looks: "plain", metal: false, chalk: true, palmOut: true };

/** Something given to a hand of hers, and by how much it has grown on the way. */
export type Gift = { readonly who: string; readonly thing: string; readonly more: number; /** What says so. */ readonly grows: Ev | null };
/** What people aboard have given, in this order: the rules name whoever it was right before what they did, and right after it what it has grown by. */
export const gifts = (events: readonly Ev[]): Gift[] =>
  events.flatMap((e, i) => { const g = events[i + 1], m = events[i + 2]; return e.t === "person" && e.id !== undefined && g?.t === "give" && g.to != null ? [{ who: e.id, thing: g.to, ...(m?.t === "grow" && m.id === g.to ? { more: m.n ?? 0, grows: m } : { more: 0, grows: null }) }] : []; });

/** Seconds: out to where it drifts, over to the hand, in again; and how long a name stays. */
const OUT = 0.13, OVER = 0.2, HOME = 0.24, NAMED = 1.6;
const ease = (k: number): number => { const q = Math.max(0, Math.min(1, k)); return q * q * (3 - 2 * q); };
const between = (a: Spot, b: Spot, k: number): Spot => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });

type Catch = { readonly thing: string; readonly more: number; /** That it has been caught has been told. */ met: boolean; readonly from: Spot; /** The arm sets out for it, and is done with it. */ readonly since: number; done: number; has: boolean; /** Where the thing was seen last. */ at: Spot; /** Where the palm was when it set out. */ start: Spot | null };
type Giver = { readonly text: string; catches: Catch[]; palm: Spot | null; named: { readonly near: string; readonly since: number; readonly until: number; /** Where it stands from the middle of the thing, and on the page. */ off: Spot | null; at: Spot | null } };

export class Givers {
  private readonly all = new Map<string, Giver>();
  /** Somebody, called `text`, gives this to a hand; it lies at `from`. */
  add({ who, thing, more }: Omit<Gift, "grows">, text: string, from: Spot, now: number, calm: boolean): void {
    const g: Giver = this.all.get(who) ?? { text, catches: [], palm: null, named: { near: thing, since: now, until: now, off: null, at: null } }, since = Math.max(now, g.catches.at(-1)?.done ?? now);
    // With reduced motion no arm comes: it is caught at once, and what it grows by is still told.
    g.catches.push({ thing, more, met: false, from, since: calm ? now : since, done: calm ? -Infinity : since + OUT + OVER, has: !calm, at: from, start: null });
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
  /** Whether an arm has this still, or comes for it. */
  holds(thing: string): boolean { return [...this.all.values()].some((g) => g.catches.some((c) => c.thing === thing && c.has)); }
  /** So much of a thing's number is still to come: it grows in the hand that catches it. */
  owed(thing: string): number { return [...this.all.values()].flatMap((g) => g.catches).reduce((n, c) => n + (c.thing === thing && !c.met ? c.more : 0), 0); }
  /** What has been caught since this was last asked, and by how much it grows now. `by`: whether the arm took hold of it, or somebody was quicker. */
  caught(now: number): readonly { readonly thing: string; readonly more: number; readonly by: boolean }[] {
    return [...this.all.values()].flatMap((g) => g.catches).flatMap((c) => { if (c.met || (c.has && now < c.since + OUT)) return []; c.met = true; return [{ thing: c.thing, more: c.more, by: c.has }]; });
  }
  /** Somebody takes it out of the arm. */
  lets(thing: string, now: number): void { for (const g of this.all.values()) for (const c of g.catches) if (c.thing === thing && c.has) { c.has = false; c.done = Math.max(c.since, Math.min(c.done, now)); } }
  /** The arms as they are now, one for each of them. `root`: where on her somebody sits; null: she is not seen there. */
  arms(now: number, root: (who: string) => (Spot & Pick<Reach, "out" | "tone">) | null, size: number, r: number): Reach[] {
    return [...this.all].flatMap(([who, g]): Reach[] => {
      const c = g.catches.findLast((q) => q.since <= now), at = c === undefined ? null : root(who);
      if (c === undefined || at === null || now >= c.done + HOME) { g.palm = null; if (c !== undefined && now >= c.done + HOME) g.catches = []; return []; }
      // The palm stands on the near side of what it holds, so that this is seen, and its number.
      const far = Math.hypot(c.at.x - at.x, c.at.y - at.y) || 1, there = between(at, c.at, Math.max(0, 1 - (0.8 * r) / far));
      const palm = now < c.done ? between((c.start ??= g.palm ?? at), there, ease((now - c.since) / OUT)) : between(there, at, ease((now - c.done) / HOME)), out = Math.min(1, Math.hypot(palm.x - at.x, palm.y - at.y) / (3 * size)), holds = c.has && now >= c.since + OUT;
      const { x, y, ...grows } = at;
      g.palm = palm;
      return [{ ...LIMB, ...grows, id: `of:${who}`, root: { x, y }, palm, on: holds ? { ...c.at, r } : null, size: size * (0.25 + 0.75 * out), shut: holds ? 0.1 : 0, tremble: 0, tired: 0, limp: 0, lit: 0 }];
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
