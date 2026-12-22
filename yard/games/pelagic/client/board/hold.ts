// A fish in the hand and what it would do where it is (the owner, 2026-12-21: "I place my guys in the box, and the
// defenders move to block them"; "when you drag your fish down you see two green buttons"): over the attack zone it
// attacks, behind Maren it waits, in a strike's way it guards, over the seabed it eats, or tends on the other button. The
// places meet: over a gap the last one stands until another is nearer, so nothing on the stage flinches as she crosses.

import type { OrderChoice } from "../shape.tsx";
import type { Fish } from "./board.ts";
import type { Pt } from "./measure.ts";
import { nearWay, ofZone } from "./measure.ts";
import type { Scene } from "./scene.ts";

export const sameOrder = (a: OrderChoice, b: OrderChoice): boolean => a.kind === b.kind && (a.guards ?? null) === (b.guards ?? null);

/** How far out of a place a fish may be let go and still be put in it, in the stage's units. */
const REACH = 64;

/** What the fish would do if it were let go at `p`, or null where nothing is near. The place it is in holds it a little. */
export function placeAt(s: Scene, p: Pt, f: Fish, cur: OrderChoice | null): { readonly order: OrderChoice; readonly side: 1 | -1 } | null {
  const { m } = s;
  const list: { readonly order: OrderChoice; readonly d: number }[] = [];
  const rect = (l: number, t: number, r: number, b: number): number => Math.hypot(Math.max(l - p.x, 0, p.x - r), Math.max(t - p.y, 0, p.y - b));
  const put = (order: OrderChoice, d: number): void => void list.push({ order, d: d + (cur !== null && sameOrder(cur, order) ? -16 : 0) });
  const may = (o: OrderChoice): boolean => sameOrder(f.order, o) || s.may(f.id, o);
  put({ kind: "s" }, rect(m.zone.l - 10, -80, m.W + 80, m.zone.b + 8));
  put({ kind: "w" }, Math.min(rect(-80, m.y(190), 178, m.bed.t + 4), Math.hypot((p.x - m.maren.x + 10) / 1.12, p.y - m.maren.y) - 96));
  for (const l of s.lanes.values()) {
    const { lane, way, wide } = l.way;
    if (lane.hidden || p.x < m.maren.x + 96 || p.x > way.pts[0]!.x + 90) continue;
    // A strike that will not come is still a place, and never before one that will.
    put({ kind: "g", guards: lane.ref }, Math.max(0, nearWay(way, p) - wide * 0.5) - (lane.ref === "h" && p.x > m.zone.r + 134 ? 2 : 0) + (lane.comes ? 0 : 6));
  }
  const side = p.x < m.food.x ? -1 : 1;
  const down = rect(m.bed.l, m.bed.t, m.bed.r, m.H + 80);
  const eats = may({ kind: "e" });
  const tends = may({ kind: "t" });
  const middle = m.food.x + (cur?.kind === "e" ? 18 : cur?.kind === "t" ? -18 : 0);
  put({ kind: eats && tends ? (p.x < middle ? "e" : "t") : tends ? "t" : "e" }, down);
  const best = list.sort((a, b) => a.d - b.d)[0]!;
  if (best.d > REACH) return null;
  return may(best.order) ? { order: best.order, side } : null;
}

/** Why a fish may not be put where it is held: it joined this turn; the strike there is dark; there is nothing left to eat. */
export type Refusal = "new" | "dark" | "empty";

/** Whether `p` is over a place the fish may not go, and why: it shakes its head there, and let go there it is told (live.ts). */
export function refusedAt(s: Scene, p: Pt, f: Fish): Refusal | null {
  const { m } = s;
  const { x, y } = p;
  const bed = y > m.bed.t && x > m.bed.l && x < m.bed.r;
  if (f.fresh && ((x > m.zone.l && y < m.zone.b) || bed)) return "new";
  if (bed) return f.order.kind === "e" || f.order.kind === "t" || s.may(f.id, { kind: "e" }) || s.may(f.id, { kind: "t" }) ? null : "empty";
  if (y < m.zone.b || x < m.maren.x + 96) return null;
  // The strike it is nearest to, where that one is dark.
  const near = [...s.lanes.values()].filter((l) => x < l.way.way.pts[0]!.x + 90).map((l) => ({ dark: l.way.lane.hidden, d: nearWay(l.way.way, p) })).sort((a, b) => a.d - b.d)[0];
  return near !== undefined && near.dark && near.d < 52 ? "dark" : null;
}

/** Where in the attack zone, or on which side of the food, a fish was let go. */
export const spotAt = (s: Scene, p: Pt, side: 1 | -1, at: number): { readonly x: number; readonly y: number; readonly side: 1 | -1; readonly at: number } => ({ ...ofZone(s.m, p), side, at });
