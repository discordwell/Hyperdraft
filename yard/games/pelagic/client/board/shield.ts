// The shield of one that can strike or eat and still guard. While he strikes it hangs by him, white as at home (skin-paint.ts
// `ready`), for as long as it may be put before a strike of the hunt's; there it is given, stands in his place, and the strike breaks on it. It is taken hold of like one
// of hers, by itself: he keeps what he does wherever it goes. As the hunt strikes he is there himself.

import { p as C } from "../../skin/palette.ts";
import type { OrderChoice, StrikeRef } from "../shape.tsx";
import type { Board, Fish } from "./board.ts";
import { slotsBox } from "./ink/skin-arms.ts";
import type { Measure, Pt } from "./measure.ts";
import { nearWay } from "./measure.ts";
import type { Moving, Scene } from "./scene.ts";
import { follow } from "./scene.ts";
import { TAKES, dots, ready, shieldOf } from "./skin-paint.ts";
import type { LaneWay } from "./stand.ts";
import { guardSpot, openSpot, placeIn, postOf } from "./stand.ts";

type G = CanvasRenderingContext2D;

/** A shield in the hand: whose, where, and the order he would have with it let go there. `told`: what he had before. `stuck`: carried by a click, not a press. */
export type ShieldHeld = { readonly id: number; x: number; y: number; order: OrderChoice; readonly told: OrderChoice; readonly touch: boolean; readonly stuck: boolean };
/** A shield where it is drawn now; `lit`: how much of it is there. */
export type ShieldNow = Moving & { x: number; y: number; lit: number };
/** Where a shield belongs: before a strike (`ref`, and how far down its way), or by the one whose it is. */
export type ShieldSpot = Pt & { readonly ref: StrikeRef | null; readonly s: number };

/** From its middle to its top, in the stage's units: a finger must find it on a phone. */
export const shieldR = (m: Measure): number => Math.max(23, 13 / m.k);

/** What he does beside it. */
export const actOf = (o: OrderChoice): OrderChoice => (o.at === undefined ? { kind: o.kind } : { kind: o.kind, at: o.at });
const acts = (o: OrderChoice): boolean => o.kind === "s" || o.kind === "e";

/**
 * Where each shield belongs, with the bodies where `body` has them. `stands`: the strike a follower stands before himself,
 * who needs none there. One that is not given hangs by him while there is a strike to put it before.
 */
export function shieldsAt(b: Pick<Board, "fish" | "lanes" | "maren" | "planning">, m: Measure, ways: ReadonlyMap<StrikeRef, LaneWay>, body: (f: Fish) => (Pt & { readonly w: number; readonly h: number }) | undefined, stands: (f: Fish) => StrikeRef | null): ReadonlyMap<number, ShieldSpot> {
  const out = new Map<number, ShieldSpot>();
  const open = b.planning && b.lanes.some((l) => (l.comes || l.hidden) && !l.flags.includes("squeeze"));
  for (const f of b.fish) {
    if (f.eaten !== null || f.pulled !== null || f.dies === "now" || f.leaves) continue;
    const ref = f.order.guards ?? null;
    if (ref !== null) {
      const way = stands(f) === ref ? undefined : ways.get(ref);
      if (way === undefined) continue;
      const { j, n } = placeIn(b, f, ref);
      const q = guardSpot(way, j, n, m);
      out.set(f.id, { x: q.x, y: q.y, s: q.s, ref });
    } else if (open && f.view.both && acts(f.order)) {
      const a = body(f);
      if (a === undefined) continue;
      // Behind him; over his back where Maren's raised arm is behind him, which would cover it.
      const [r, arm] = [shieldR(m), slotsBox(Math.max(1, b.maren.arms), m)], x = a.x - a.w * 0.5 - r * 0.7;
      const over = x - r < arm.r && a.x > arm.l && a.y - r < arm.b && a.y + r > arm.t;
      out.set(f.id, { x: over ? a.x : x, y: over ? a.y - a.h * 0.5 - r * 0.7 : a.y - a.h * 0.06, s: 0, ref: null });
    }
  }
  return out;
}

/** The strike a shield held at `p` would stand before, or null where none is near or none takes it: as one of hers is let go (hold.ts), the last holds it a little. */
export function strikeUnder(s: Scene, h: ShieldHeld, p: Pt): StrikeRef | null {
  const { m } = s;
  const near = [...s.lanes].flatMap(([ref, { way: l }]) => {
    if (p.x < m.maren.x + 96 || p.x > l.way.pts[0]!.x + 90 || !(l.lane.comes || l.lane.hidden)) return [];
    const q = openSpot(s.board.fish, l, m, h.id), from = Math.hypot(q.x - p.x, q.y - p.y);
    const off = from < 20 ? from / 100 : nearWay(l.way, p);
    return off > Math.max(64, l.wide * 0.5) ? [] : [{ ref, off: off - (h.order.guards === ref ? 6 : 0) }];
  }).sort((a, z) => a.off - z.off)[0]?.ref;
  return near !== undefined && (h.told.guards === near || s.may(h.id, { ...actOf(h.told), guards: near })) ? near : null;
}

/** Moves every shield to where it belongs, or with the hand. */
export function stepShields(s: Scene, dt: number): void {
  const { shield, shields } = s;
  const at = s.shieldSpots();
  for (const [id, q] of at) {
    if (shields.has(id)) continue;
    const a = s.actor(`f${id}`);
    // It comes from him: from where he was let go before a strike he goes back to his own, and it stays.
    shields.set(id, { v: {}, x: a === undefined ? q.x : a.x + a.f * a.w * 0.5, y: a === undefined ? q.y : a.y + a.h * 0.24, lit: 0 });
  }
  for (const [id, x] of shields) {
    const held = shield?.id === id ? shield : null;
    const q = held ?? at.get(id);
    if (q !== undefined) {
      const w = held !== null ? 62 : 13;
      follow(x, "x", q.x, w, dt);
      follow(x, "y", q.y, w, dt);
    }
    follow(x, "lit", q === undefined ? 0 : 1, q === undefined ? 22 : 11, dt);
    if (q === undefined && (x.lit < 0.03 || s.calm)) shields.delete(id);
  }
}

/** Draws them, each with the way from him to the strike it stands before. */
export function paintShields(g: G, s: Scene): void {
  const at = s.shieldSpots();
  const r0 = shieldR(s.m);
  for (const [id, x] of s.shields) {
    if (x.lit < 0.02) continue;
    const a = s.actor(`f${id}`);
    const held = s.shield?.id === id;
    const by = !held && at.get(id)?.ref === null;
    if (by) {
      ready(g, x.x, x.y, r0 * 0.8, C.foam, s.calm ? 0.5 : s.clock, Math.min(1, x.lit));
      continue;
    }
    if (a !== undefined) dots(g, a, x, 40, s.clock, TAKES, x.lit);
    const r = r0 * (held ? 1.14 : 1) * (0.5 + 0.5 * x.lit);
    g.save();
    g.globalAlpha *= Math.min(1, x.lit);
    g.translate(x.x, x.y);
    g.lineJoin = "round";
    const whole = shieldOf(r);
    g.strokeStyle = C.ink;
    g.lineWidth = r * 0.34;
    g.stroke(whole);
    g.fillStyle = TAKES;
    g.fill(whole);
    g.fillStyle = C.ink;
    const rim = shieldOf(r * 0.72);
    rim.addPath(shieldOf(r * 0.56));
    g.fill(rim, "evenodd");
    g.restore();
  }
}

/** The strike one of hers stands before himself now: by his order, once he has struck by the guard he gives besides, or where he is held. */
export function standsBefore(s: Scene, f: Fish): StrikeRef | null {
  const h = s.hand;
  return h?.id === f.id ? (h.does === null && h.order.kind === "g" ? (h.order.guards ?? null) : null) : (postOf(s.board, f, s.past.attack)?.ref ?? null);
}
