// How drivers choose their courses. They know where your last drive can carry you without a card, the straight way
// first, and spread their guns over those places. They never know what you will steer.

import { abeam, ahead, beside, bendFor, bit, course, type Drive, drive, LOOKS, newDrive, norm, r3, RAD, rim } from "./geo.ts";
import { goal } from "./item.ts";
import { K } from "./numbers.ts";
import type { Fight, Foe, Gun, Kind, Plan } from "./state.ts";

/** Places the wheel can reach without a card: [slowest, as now, fastest], a share of the most it bends, and how much it counts. */
const FAN: readonly (readonly [0 | 1 | 2, number, number])[] = [[1, 0, 2], [1, 0.55, 1], [1, -0.55, 1], [1, 1, 1], [1, -1, 1], [2, 0, 1], [2, 0.6, 0.8], [2, -0.6, 0.8], [2, 1, 0.6], [2, -1, 0.6], [0, 0, 1], [0, 0.7, 0.8], [0, -0.7, 0.8]];
const BENDS = [0, 0.35, -0.35, 0.7, -0.7, 1, -1];
const N = FAN.length;
// One place more: the examiner's item, while it can be reached.
const GX = new Float64Array(N + 1);
const GY = new Float64Array(N + 1);
const SEEN = new Uint8Array(N + 1);
let places = N;
const MINE = newDrive();
const HERS = newDrive();
/** The parts of a long ship as it is towed round its course; the first is its head. */
export const PARTS: readonly Drive[] = Array.from({ length: 8 }, newDrive);

const atEnd = (u: Gun): u is Gun & { readonly side: "bow" | "stern" } => u.side === "bow" || u.side === "stern";

export type Wheel = { reach(s: Fight): { readonly lo: number; readonly hi: number }; most(s: Fight, len: number): number };

/** Whether a gun hits a ship of that size at a place, when its driver drives so. */
export function covers(b: Drive, r: number, u: Gun, x: number, y: number, size: number): boolean {
  const far = u.reach ?? 0;
  const ex = x - b.x[0]!;
  const ey = y - b.y[0]!;
  const w = b.n * b.ds + far + size + 1;
  if (ex * ex + ey * ey > w * w) return false;
  if (u.side === "touch") {
    for (let i = 1; i <= b.n; i++) if (Math.hypot(b.x[i]! - x, b.y[i]! - y) < r + size) return true;
    return false;
  }
  if (u.side === "round") return Math.hypot(b.x[b.n]! - x, b.y[b.n]! - y) - size <= far;
  if (atEnd(u)) return ahead(b.x[b.n]!, b.y[b.n]!, b.h[b.n]! + LOOKS[u.side], x, y, size, far) > 0;
  return abeam(b, x, y) >= 0 && beside.side === (u.side === "port" ? 0 : 1) && beside.gap - size <= far;
}
/** The guns of a driver that can honk this turn. */
export const bearing = (f: Foe, k: Kind): readonly Gun[] => (f.open === 0 || f.has !== undefined ? [] : k.guns.filter((u) => u.side === "touch" || (u.side === "round" ? f.mute === 0 : (f.mute & bit(u.side)) === 0)));

/** The course of a driver that follows: flat out, on the bend that leads to a place. */
export function chase(f: Foe, k: Kind, x: number, y: number): Plan {
  const d = Math.hypot(x - f.x, y - f.y) || 1;
  const a = norm(Math.atan2(y - f.y, x - f.x) / RAD - f.h);
  const len = Math.min(k.run[1], f.len + 2);
  const turn = Math.abs(a) > 90 ? Math.sign(a) * k.turn : ((2 * Math.sin(a * RAD)) / d) * len / RAD;
  return { len: r3(len), turn: Math.round(Math.max(-k.turn, Math.min(k.turn, turn))) + 0 };
}

/** Whether a driver has no course of its own: it answers the one you draw. */
export const answers = (k: Kind): boolean => k.wish === "follow" || k.wish === "copy";
/** The course of a driver when you drive this one and end there. */
export function answer(f: Foe, k: Kind, end: { readonly x: number; readonly y: number }, mine: { readonly len: number; readonly turn: number }): Plan {
  if (k.wish === "follow") return chase(f, k, end.x, end.y);
  if (k.wish === "copy") return { len: Math.max(k.run[0], Math.min(k.run[1], mine.len)), turn: mine.turn };
  return f.plan;
}
/** Whether a driver never looks where it goes. */
export const blind = (k: Kind): boolean => answers(k) || k.wish === "on";

/** The courses a driver can take at a length: even bends, or the lanes it can be in by the end of it. */
function ways(f: Foe, k: Kind, len: number, most: number): Plan[] {
  if (!k.lanes) return BENDS.map((q) => ({ len, turn: Math.round(q * (k.turn + (most - len) * 14)) + 0 }));
  const on: Plan = { len, turn: 0, lane: 1 };
  const away = Math.abs(f.h) > 90;
  const off = norm((away ? 180 : 0) - f.h);
  // Turned out of its lane, it first turns back along the road.
  if (off !== 0) return [{ len, turn: Math.max(-90, Math.min(90, off)) }];
  if (k.wish === "on") return [on];
  // Who wants to be where you are drives on the lines as well.
  const at = k.wish === "lead" || k.wish === "plow" ? K.LANES.flatMap((y) => [y, y + 1.5]).slice(0, -1) : K.LANES;
  return at.filter((y) => Math.abs(y - f.y) < 3.3).map((y) => ({ ...on, turn: bendFor((y - f.y) * (away ? -1 : 1), len) }));
}

/** `at`: they aim again in the middle of a turn, all at one place, and what is shut stays shut. */
export function plot(s: Fight, kinds: Readonly<Record<string, Kind>>, wheel: Wheel, at?: { readonly x: number; readonly y: number; readonly h: number }): void {
  const straight = drive(MINE, s.me.x, s.me.y, s.me.h, s.me.len, 0);
  const g = at ? { x: at.x, y: at.y, c: Math.cos(at.h), s: Math.sin(at.h) } : { x: straight.x[straight.n]!, y: straight.y[straight.n]!, c: straight.c[straight.n]!, s: straight.s[straight.n]! };
  const r = wheel.reach(s);
  FAN.forEach(([l, q], i) => {
    const len = l === 0 ? r.lo : l === 1 ? s.me.len : r.hi;
    const b = drive(MINE, s.me.x, s.me.y, s.me.h, len, q * wheel.most(s, len));
    GX[i] = at ? at.x : b.x[b.n]!;
    GY[i] = at ? at.y : b.y[b.n]!;
  });
  SEEN.fill(0);
  const to = goal(s, s.item);
  places = !at && s.item.done === "open" && s.item.kind !== "pass" && Math.hypot(to.x - s.me.x, to.y - s.me.y) <= r.hi + 1 ? N + 1 : N;
  [GX[N], GY[N]] = [to.x, to.y];
  const kindOf = (f: Foe): Kind => kinds[f.kind] as Kind;
  const chain = s.foes.filter((f) => kindOf(f).chain);
  chain.forEach((f, i) => void (f.open = !kindOf(f).shuts || i === 0 || (i + s.turn) % 2 === 0 ? 1 : 0));
  const done = new Map<string, { x: number; y: number }>();
  for (const f of s.foes) {
    const k = kindOf(f);
    if (!at) f.mute = k.swaps ? bit(s.turn % 2 === 1 ? "starboard" : "port") : 0;
    if (k.chain && f !== chain[0]) {
      f.plan = { len: 0, turn: 0 };
      continue;
    }
    if (k.parks && f.open === 1) {
      f.plan = { len: 0, turn: 0 };
      done.set(f.id, { x: f.x, y: f.y });
      continue;
    }
    if (k.wish === "slide") {
      f.plan = { len: k.run[1], turn: 0, bounce: 1 };
      continue;
    }
    if (answers(k)) {
      f.plan = answer(f, k, g, s.plan);
      continue;
    }
    const lead = k.chain !== undefined;
    // A long ship quickens as it loses its parts.
    const lost = k.chain ? k.chain - chain.length : 0;
    // With a card on its hook it is slow.
    const most = f.has === undefined ? k.run[1] + 0.5 * lost : k.run[0];
    const lo = f.has === undefined ? Math.max(k.run[0] + 0.4 * lost, f.len - 2) : most;
    const hi = f.has === undefined ? Math.max(lo, Math.min(most, f.len + 2)) : lo;
    const hits = (b: Drive, i: number): boolean => (lead ? chain.some((part, c) => bearing(part, kindOf(part)).some((u) => covers(PARTS[c]!, kindOf(part).r, u, GX[i]!, GY[i]!, K.BODY))) : bearing(f, k).some((u) => covers(b, k.r, u, GX[i]!, GY[i]!, K.BODY)));
    let best = -1e9;
    let plan: Plan = { len: lo, turn: 0 };
    for (let li = 0; li < (hi > lo ? 3 : 1); li++) {
      const len = r3(lo + ((hi - lo) * li) / 2);
      const all = ways(f, k, len, most);
      const wide = Math.max(1, ...all.map((p) => Math.abs(p.turn)));
      for (const p of all) {
        const v = like(s, kinds, f, k, course(HERS, f, p), lead ? chain : null, g, hits, done) - (Math.abs(p.turn) / wide) * 0.3;
        if (v > best + 1e-6) [best, plan] = [v, p];
      }
    }
    f.plan = plan;
    const b = course(HERS, f, plan);
    done.set(f.id, { x: b.x[b.n]!, y: b.y[b.n]! });
    if (lead) tow(b, chain);
    for (let i = 0; i < places; i++) if (SEEN[i] === 0 && hits(b, i)) SEEN[i] = 1;
  }
}

/** How well a course suits a driver. */
function like(s: Fight, kinds: Readonly<Record<string, Kind>>, f: Foe, k: Kind, b: Drive, chain: readonly Foe[] | null, g: { x: number; y: number; c: number; s: number }, hits: (b: Drive, i: number) => boolean, done: ReadonlyMap<string, { x: number; y: number }>): number {
  if (f.has !== undefined) return rim(b.x[b.n]!, b.y[b.n]!) * 20;
  const ex = b.x[b.n]!;
  const ey = b.y[b.n]!;
  const eh = b.h[b.n]!;
  const ec = b.c[b.n]!;
  const es = b.s[b.n]!;
  const dx = g.x - ex;
  const dy = g.y - ey;
  const d = Math.hypot(dx, dy) || 1;
  const facing = (dx * ec + dy * es) / d;
  const want = k.want ?? 3;
  let v = 0;
  const out = rim(ex, ey);
  if (out > 0.85 && !k.lanes) v -= (out - 0.85) * 25;
  if (chain) tow(b, chain);
  if (k.wish !== "cut" && k.wish !== "park") for (let i = 0; i < places; i++) if (hits(b, i)) v += (FAN[i]?.[2] ?? K.WATCH) * (SEEN[i] === 1 ? 0.6 : 3);
  if (k.wish === "point") v += 4 * facing - Math.abs(d - want) * (want > 5 ? 0.5 : 0.9);
  else if (k.wish === "pass") v += (d > 5 ? 3 * facing : 0) - Math.abs(d - want) * 0.9 + 1.5 * Math.abs(g.c * ec + g.s * es);
  else if (k.wish === "cut") {
    const px = g.x + g.c * 2.5;
    const py = g.y + g.s * 2.5;
    let m = 99;
    for (let i = 2; i <= b.n; i++) m = Math.min(m, Math.hypot(b.x[i]! - px, b.y[i]! - py));
    v += 8 - m * 1.6 - (d < 2.2 ? 4 : 0);
  } else if (k.wish === "park") {
    // Where you would be a turn later, for that is when its sides are open.
    v -= Math.hypot(g.x + g.c * s.me.len - ex, g.y + g.s * s.me.len - ey) * 1.2;
  } else if (k.wish === "lead") {
    v -= Math.abs((ex - g.x) * g.c + (ey - g.y) * g.s - want) * 0.9 + Math.abs((ey - g.y) * g.c - (ex - g.x) * g.s) * 0.7;
  } else if (k.wish === "plow") {
    // The more way it has left when it meets you, the farther you go.
    let m = 0;
    for (let i = 1; i <= b.n; i++) if (Math.hypot(b.x[i]! - g.x, b.y[i]! - g.y) < Math.hypot(b.x[m]! - g.x, b.y[m]! - g.y)) m = i;
    v += (b.n - m) * b.ds * 0.6 - Math.hypot(b.x[m]! - g.x, b.y[m]! - g.y) * 1.5;
  } else if (k.wish === "curl") v += -Math.abs(d - want) * 0.8 - (d < 1.8 ? 6 : 0);
  if (d < k.r + K.BODY + 0.3 && k.wish !== "plow") v -= 8;
  for (const o of s.foes) {
    if (o === f) continue;
    const ok = kinds[o.kind] as Kind;
    if (chain && ok.chain) continue;
    const at = done.get(o.id) ?? o;
    if (Math.hypot(at.x - ex, at.y - ey) < k.r + ok.r + 0.5) v -= 9;
    for (const u of k.guns) {
      if (k.plow) continue;
      if (u.side === "touch") {
        for (let i = 1; i <= b.n; i++) if (Math.hypot(b.x[i]! - at.x, b.y[i]! - at.y) < k.r + ok.r) { v -= 8; break; }
      } else if (atEnd(u)) {
        if (ahead(ex, ey, eh + LOOKS[u.side], at.x, at.y, ok.r, u.reach ?? 0) > 0) v -= 6;
      } else if (abeam(b, at.x, at.y) >= 0 && beside.side === (u.side === "port" ? 0 : 1) && beside.gap - ok.r <= (u.reach ?? 0)) v -= 6;
    }
  }
  for (const m of s.mines) if (!m.mine) for (let i = 1; i <= b.n; i++) if (Math.hypot(b.x[i]! - m.x, b.y[i]! - m.y) < k.r + 0.35) { v -= 5; break; }
  if (k.wish !== "plow") for (const q of s.blocks) for (let i = 1; i <= b.n; i++) if (Math.hypot(b.x[i]! - q.x, b.y[i]! - q.y) < k.r + q.r) { v -= 12; break; }
  return v;
}

/** Whether something is nearer than `r` to a line on the road. */
export function inWake(p: readonly number[], x: number, y: number, r: number): boolean {
  for (let i = 0; i < p.length; i += 2) {
    const dx = p[i]! - x;
    const dy = p[i + 1]! - y;
    if (dx * dx + dy * dy < r * r) return true;
  }
  return false;
}

/** The parts of a long ship are drawn after its head, each at one link's length, into PARTS. */
export function tow(b: Drive, chain: readonly Foe[]): void {
  const head = PARTS[0]!;
  head.n = b.n;
  head.ds = b.ds;
  for (let k = 0; k <= b.n; k++) { head.x[k] = b.x[k]!; head.y[k] = b.y[k]!; head.h[k] = b.h[k]!; head.c[k] = b.c[k]!; head.s[k] = b.s[k]!; }
  let lead = head;
  for (let i = 1; i < chain.length; i++) {
    const p = PARTS[i]!;
    const f = chain[i]!;
    let { x, y } = f;
    let h = f.h * RAD;
    p.n = b.n; p.ds = b.ds;
    p.x[0] = x; p.y[0] = y; p.h[0] = h; p.c[0] = Math.cos(h); p.s[0] = Math.sin(h);
    for (let k = 1; k <= b.n; k++) {
      const dx = lead.x[k]! - x;
      const dy = lead.y[k]! - y;
      const d = Math.hypot(dx, dy) || 1;
      const go = Math.min(Math.max(0, d - K.LINK), b.ds * 2);
      x += (dx / d) * go; y += (dy / d) * go; h = Math.atan2(dy, dx);
      p.x[k] = x; p.y[k] = y; p.h[k] = h; p.c[k] = dx / d; p.s[k] = dy / d;
    }
    lead = p;
  }
}
