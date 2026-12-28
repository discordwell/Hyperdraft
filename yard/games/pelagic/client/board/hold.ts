// A fish in the hand and what it would do where it is (the owner, 2026-12-21: "I place my guys in the box, and the
// defenders move to block them"; "when you drag your fish down you see two green buttons"): over the attack zone it
// attacks, behind Maren it waits, in a strike's way it guards, over the seabed it eats. The
// places meet: over a gap the last one stands until another is nearer, so nothing on the stage flinches as she crosses.
// Over clear water, far from all of them, it is in none, and let go there it goes home.

import type { OrderChoice } from "../shape.tsx";
import { sameOrder } from "../turn.tsx";
import type { Fish } from "./board.ts";
import type { Pt } from "./measure.ts";
import { nearWay, ofZone } from "./measure.ts";
import type { Scene } from "./scene.ts";
import type { LaneWay } from "./stand.ts";
import { openSpot } from "./stand.ts";

/** How far out of a place a fish may be let go and still be put in it, in the stage's units. */
const REACH = 64;

/** What a fish may do at once when it is let go: its Act, over the seabed's second button; or rise, over the hand. */
export type Does = "act" | "rise";
/** What a fish let go somewhere does: an order to stand by, or, `does`, something at once, its order staying what it was. */
export type Let = { readonly order: OrderChoice; readonly side: 1 | -1; readonly does: Does | null };

/**
 * What the fish would do if it were let go at `p`, or null where nothing is near. The place it is in holds it a little.
 * `finger`: where the pointer itself is, which under a finger is below the fish. Over the hand, below the water's foot,
 * one that may rise rises (CLIENT.md 3.5); over the right half of the seabed one with an Act Acts (3.6).
 */
export function placeAt(s: Scene, p: Pt, f: Fish, cur: OrderChoice | null, finger: Pt = p): Let | null {
  const at = nearest(s, p, f, cur, finger);
  return at !== null && (at.does === "act" ? f.act?.can === true : at.does === "rise" || sameOrder(at.order, s.hand?.id === f.id ? s.hand.told : f.order) || sameOrder(f.order, at.order) || s.may(f.id, at.order)) ? at : null;
}

/** The place a fish held at `p` is nearest to, whether it may go there or not, or null where none is near. */
function nearest(s: Scene, p: Pt, f: Fish, cur: OrderChoice | null, finger: Pt): Let | null {
  const { m } = s;
  const side = p.x < m.food.x ? -1 : 1;
  const told = s.hand?.id === f.id ? s.hand.told : f.order;
  if (onHand(s, finger, f) && f.rise?.can === true) return { order: told, side, does: "rise" };
  // Over the hand, one that may not rise is in no place of the water's: it stays as it was told.
  if (overHand(s, finger)) return { order: told, side, does: null };
  if (onAct(s, p, f)) return { order: told, side, does: "act" };
  const list: { readonly order: OrderChoice; readonly d: number }[] = [];
  const rect = (l: number, t: number, r: number, b: number): number => Math.hypot(Math.max(l - p.x, 0, p.x - r), Math.max(t - p.y, 0, p.y - b));
  const put = (order: OrderChoice, d: number, hold = 16): void => void list.push({ order, d: d - (cur !== null && sameOrder(cur, order) ? hold : 0) });
  const may = (o: OrderChoice): boolean => sameOrder(f.order, o) || s.may(f.id, o);
  const ways = [...s.lanes.values()].filter((l) => p.x >= m.maren.x + 96 && p.x <= l.way.way.pts[0]!.x + 90).map(({ way: l }) => { const on = onPlace(m, p, openSpot(s.board.fish, l, m, f.id)); return { lane: l.lane, off: on !== null ? on / 100 : nearWay(l.way, p), half: l.wide * 0.5, on }; });
  /** How far it is from the middle of the nearest shield lit for it that it lies on. */
  const shield = Math.min(...ways.flatMap((w) => (w.on !== null && may({ kind: "g", guards: w.lane.ref }) ? [w.on] : [])));
  // Of a hunter that is several bodies, over one of them it strikes that one. It goes for that one still where it is only
  // moved about before them, till it is held over the hunter's own. Where a shield lies half under a body, the nearer middle decides.
  const over = s.board.kin.filter((k) => k.part && k.dies !== "now").flatMap((k) => {
    const a = s.actor(k.fig);
    const d = a === undefined ? Infinity : rect(a.x - a.w * 0.5, a.y - a.h * 0.5, a.x + a.w * 0.5, a.y + a.h * 0.5);
    return d < 26 && Math.hypot(a!.x - p.x, a!.y - p.y) < shield ? [{ at: k.uid, d }] : [];
  }).sort((x, y) => x.d - y.d)[0];
  const keeps = over === undefined && told.kind === "s" && told.at !== undefined && p.x < m.zone.r ? { at: told.at } : {};
  put({ kind: "s", ...keeps }, rect(m.zone.l - 10, -80, m.W + 80, m.zone.b + 8));
  if (over !== undefined) put({ kind: "s", at: over.at }, -200);
  put({ kind: "w" }, Math.min(rect(-80, -80, m.wait.x + m.wait.rx - 4, m.H + 80), Math.hypot((p.x - m.maren.x + 10) / 1.12, p.y - m.maren.y) - 96));
  // Where two lie over each other it is in the one whose middle is nearest, and the last one holds it less, least on a phone, where they cross; one that will not
  // come is never before one that will.
  const middle = Math.min(...ways.filter((w) => (w.lane.comes || w.lane.hidden) && w.off <= w.half).map((w) => w.off));
  // Of seven strikes two cross where the shield of one is drawn, and a second rank of guards stands on the strike beside its own (2026-12-25): on the place lit for
  // it, it is that strike it is let go at, whichever it guarded before.
  const onShield = ways.some((w) => w.on !== null);
  for (const { lane, off, half } of ways)
    put({ kind: "g", guards: lane.ref }, Math.max(0, off - half, off - middle) - (lane.ref === "h" && p.x > m.zone.r + 134 ? 2 : 0) + (lane.comes || lane.hidden ? 0 : 6), onShield ? 0 : middle < Infinity ? (m.phone ? 2 : 6) : 16);
  const down = rect(m.bed.l, m.bed.t, m.bed.r, m.H + 80);
  put({ kind: "e" }, down);
  // The attack holds nobody who has left its zone for the middle of a strike: of five strikes the first runs close under it.
  const out = over === undefined && cur?.kind === "s" && list.some((x) => x.order.kind === "s" && x.d > -16) && list.some((x) => x.order.kind === "g" && x.d <= 0);
  const best = (out ? list.filter((x) => x.order.kind !== "s") : list).sort((a, b) => a.d - b.d)[0]!;
  return best.d > REACH ? null : { order: best.order, side, does: null };
}

/**
 * How far `p` is from the middle of the shield `q` where it lies on it, or null. A phone's fish, held over the finger, lies on it with its numbers
 * too: they cover it, and it is lit under them. Regression (played by finger, 2026-12-27): brought down out of the attack zone and let go so, it went to strike.
 */
function onPlace(m: Scene["m"], p: Pt, q: Pt): number | null {
  const from = Math.hypot(q.x - p.x, q.y - p.y), under = m.phone ? Math.hypot(q.x - p.x, q.y - p.y - 28) : Infinity;
  return from < 20 ? Math.min(from, under) : under < 44 ? under : null;
}

/** Whether the pointer is well over the hand, below the water; a finger is below the fish it carries, so on a phone it must come further. */
export const overHand = (s: Scene, finger: Pt): boolean => finger.y > s.m.H + (s.m.phone ? 66 : 24);

/** Whether the pointer has a fish with Rise over the hand: a little sooner than one that has no business there. A finger is below the fish it carries, so over a phone's hand it must come further. */
const onHand = (s: Scene, finger: Pt, f: Fish): boolean => f.rise !== null && finger.y > s.m.H + (s.m.phone ? 40 : 0);

/** Whether `p` is over the half of the seabed where the second green button stands, for a fish that has an Act. */
const onAct = (s: Scene, p: Pt, f: Fish): boolean => f.act !== null && p.y > s.m.bed.t && p.x > s.m.food.x && p.x < s.m.bed.r;

/** Why a fish may not be put where it is held: it is one that never eats, it joined this turn, it is tired, it is gone before the strike it would guard, there is nothing left to eat, it has no Rise and is held over the hand, or its Act or its Rise cannot be done (each says why itself). A dark strike may be guarded like any other. */
export type Refusal = "never" | "new" | "tired" | "last" | "empty" | "stays" | "ahead" | Does;

/** Whether `p` is over a place the fish may not go, and why: the current carries it back there, and let go there it is told (live.ts). */
export function refusedAt(s: Scene, p: Pt, f: Fish, finger: Pt = p): Refusal | null {
  const { m } = s;
  if (onHand(s, finger, f)) return f.rise!.can ? null : "rise";
  if (overHand(s, finger)) return "stays";
  const { x, y } = p;
  if (onAct(s, p, f)) return f.act!.can ? null : "act";
  // As far out of a place as one that may go there is still put in it. Regression (two strangers, 2026-12-27): a new one let go just over the food's edge went
  // home without a word, where another would have eaten.
  const near = nearest(s, p, f, s.hand?.id === f.id ? s.hand.order : f.order, finger);
  const to = near?.does === null ? near.order.kind : null;
  const bed = to === "e" || (y > m.bed.t && x > m.bed.l && x < m.bed.r);
  if (bed && !f.view.eats) return "never";
  const strikes = to === "s" || (x > m.zone.l && y < m.zone.b);
  const ways = waysAt(s, p);
  if (f.fresh && (strikes || bed)) return "new";
  if (f.tapped && (strikes || bed || (ways.length > 0 && ways.every((l) => !s.may(f.id, { kind: "g", guards: l.lane.ref }))))) return "tired";
  if (bed) return f.order.kind === "e" || s.may(f.id, { kind: "e" }) ? null : "empty";
  if (f.view.last && ways.length > 0) return "last";
  // A stranger's first turn of Act 3 (2026-12-24): she led two fry into next turn's strikes, and nothing said a word.
  // This turn has no strike of its own then, so one whose body is on it is on it.
  if (s.lanes.size === 0 && !(x > m.zone.l && y < m.zone.b) && inTheWay(s, [...s.next.values()], p, BODY).length > 0) return "ahead";
  return null;
}

/** The strikes in whose way `p` is. */
const waysAt = (s: Scene, p: Pt) => inTheWay(s, [...s.lanes.values()].map((l) => l.way), p);
const inTheWay = (s: Scene, ways: readonly LaneWay[], p: Pt, over = 0): readonly LaneWay[] => ways.filter(({ way, wide }) => p.x > s.m.maren.x + 96 && p.x < way.pts[0]!.x && nearWay(way, p) < wide * 0.5 + over);
/** Half of a small fish, from its middle to its back. */
const BODY = 16;

/** Where in the attack zone, or on which side of the food, a fish was let go. */
export const spotAt = (s: Scene, p: Pt, side: 1 | -1, at: number): { readonly x: number; readonly y: number; readonly side: 1 | -1; readonly at: number } => ({ ...ofZone(s.m, p), side, at });
