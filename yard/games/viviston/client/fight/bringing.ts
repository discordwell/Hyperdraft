// What is left of a ship, from the moment its hull gives until the hand that has it has set it down on her (asked for so, 2026-12-24). It hangs where
// the ship was until that tears; then it goes where its hand takes it. The times and the ways are those of look/hauled.ts; the stage asks where it is.
import { comesDown, comesOver, HAULS, SAID } from "../../look/hauled.ts";
import type { Spot } from "./arms-types.ts";

type One = { from: Spot; /** So far down it comes in the hands on it until it tears, so long after it gave. */ readonly comes: (now: number) => number; /** Where its hand was on it as it set out, from its middle. */ readonly grip: Spot | null; /** When it sets out. */ since: number; takes: number; /** The hand that has it; null: nobody has it, and it drifts off as it tears. */ readonly by: string | null; /** The other hands that were on the ship, and where: they let go as it tears. */ hands: ReadonlyMap<string, Spot>; /** That it is about to land has been told. */ told: boolean };

export class Bringing {
  private readonly all = new Map<string, One>();
  /** `tears`: seconds until the hull does. */
  breaks(id: string, from: Spot, now: number, { tears, hauls, comes = () => 0 }: { readonly tears: number; readonly hauls: number; readonly comes?: (since: number) => number }, by: { readonly id: string; readonly at: Spot } | null, hands: ReadonlyMap<string, Spot>): void { this.all.set(id, { from, comes: (at) => comes(Math.min(at - now, tears)), grip: by === null ? null : { x: by.at.x - from.x, y: by.at.y - from.y }, since: now + tears, takes: hauls, by: by?.id ?? null, hands, told: false }); }
  /** From here it is brought somewhere else, `after` so many seconds; one that still hangs in its ship, or has only just set out, goes there from the start. `by`: its hand, that stays where it is on it. */
  turns(id: string, by: { readonly id: string; readonly at: Spot }, from: Spot, now: number, after: number, takes = HAULS): void { const one = this.all.get(id); if (one !== undefined && now < one.since + 0.06 * one.takes) return; this.all.set(id, { from, comes: () => 0, grip: { x: by.at.x - from.x, y: by.at.y - from.y }, since: now + after, takes, by: by.id, hands: new Map(), told: false }); }
  drops(id: string): void { this.all.delete(id); }
  /** Whether this hand is on a hull that comes down whole in the hands on it, and has not torn yet. */
  hauls(hand: string, now: number): boolean { return [...this.all.values()].some((one) => now < one.since && one.comes(one.since) > 0 && (one.by === hand || one.hands.has(hand))); }
  has(id: string | null): boolean { return id !== null && this.all.has(id); }
  /** How much of its time has gone by, 0 to 1; 1 once it is there. */
  part(id: string, now: number): number { const one = this.all.get(id); return one === undefined ? 1 : Math.max(0, Math.min(1, (now - one.since) / one.takes)); }
  /** Where it is on its way to there. */
  at(id: string, to: Spot, now: number): Spot { const one = this.all.get(id); if (one === undefined) return to; const u = this.part(id, now), { x } = one.from, y = one.from.y + one.comes(now); return { x: x + (to.x - x) * comesOver(u), y: y + (to.y - y) * comesDown(u) }; }
  /** Where the hand that hauls it is, from its middle: first where it held the ship, and then round it to where it holds what it carries (`to`): it pulls it down from below and sets it in from above. */
  grip(id: string, to: Spot, now: number): Spot {
    const was = this.all.get(id)?.grip ?? null; if (was === null) return to;
    const u = Math.max(0, Math.min(1, (this.part(id, now) - 0.15) / 0.7)), on = u * u * (3 - 2 * u), a = Math.atan2(was.y, was.x), turns = Math.atan2(to.y, to.x) - a, r = Math.hypot(was.x, was.y), way = a + on * (turns - 2 * Math.PI * Math.round(turns / (2 * Math.PI))), far = r + on * (Math.hypot(to.x, to.y) - r); return { x: far * Math.cos(way), y: far * Math.sin(way) };
  }
  /** What a hand hauls. */
  of(hand: string): string | null { for (const [id, one] of this.all) if (one.by === hand) return id; return null; }
  /** The hands that are still on a hull that has not torn, and where. */
  holding(now: number): readonly (readonly [hand: string, at: Spot])[] { return [...this.all.values()].flatMap((one) => (now < one.since ? [...one.hands].map(([hand, { x, y }]) => [hand, { x, y: y + one.comes(now) }] as const) : [])); }
  /** What has happened by now: which hands let go, what is about to land, and what lies there. `has`: whether that hand still has it; what nobody has any more is left to drift. */
  goesOn(now: number, has: (id: string, by: string) => boolean): { readonly opens: readonly string[]; readonly nears: readonly { readonly id: string; readonly in: number }[]; readonly lands: readonly string[] } {
    const opens: string[] = [], nears: { readonly id: string; readonly in: number }[] = [], lands: string[] = [];
    for (const [id, one] of this.all) {
      if (now >= one.since) { opens.push(...one.hands.keys()); one.hands = new Map(); }
      if (one.by === null ? now >= one.since : !has(id, one.by)) { this.all.delete(id); continue; }
      if (one.by !== null && !one.told && now >= one.since + one.takes - SAID) { one.told = true; nears.push({ id, in: Math.max(0, one.since + one.takes - now) }); }
      if (now >= one.since + one.takes) { this.all.delete(id); lands.push(id); }
    }
    return { opens, nears, lands };
  }
  /** The one that lands last, and in how many seconds. Null: none is brought anywhere. */
  last(now: number): { readonly id: string; readonly in: number } | null { let it: { readonly id: string; readonly in: number } | null = null; for (const [id, one] of this.all) { const left = one.since + one.takes - now; if (one.by !== null && (it === null || left > it.in)) it = { id, in: left }; } return it; }
  clear(): void { this.all.clear(); }
}
