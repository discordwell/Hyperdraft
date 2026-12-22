// How good a fight stands for the player, in points of hull: what the search players steer by. It looks one drive ahead:
// what could be passed from here, and what would hit there.

import { abeam, beside, course, drive, newDrive, r3, RAD, SIDES } from "./geo.ts";
import { K } from "./numbers.ts";
import { goal } from "./item.ts";
import { answer, bearing, covers, PARTS, tow } from "./plot.ts";
import type { FightRules } from "./rules.ts";
import type { Act } from "./rules.ts";
import type { Fight } from "./state.ts";

const PLANS = Array.from({ length: 10 }, newDrive);
const TRY = newDrive();
const COPY = newDrive();
/** What a point of a driver's hull is worth, and a driver that still stands. */
const HULL = 0.8;
const SHIP = 6;

export function value(R: FightRules, s: Fight): number {
  const end = R.over(s);
  if (end === "lost") return -1000;
  if (end === "won") return 1000 + s.hp + R.owed(s);
  let v = s.hp + s.skin * 0.8 + R.owed(s) + hope(s);
  for (const f of s.due) v -= f.hp * HULL + SHIP;
  for (const f of s.foes) {
    let burnt = 0;
    for (let n = f.burn, left = f.hp, i = 0; n > 0 && left > 0 && i < 4; n--, i++) { const q = Math.min(left, n); burnt += q; left -= q; }
    v -= (f.hp - burnt * 0.8) * HULL + SHIP;
    if (f.tar === s.turn) v += 4;
  }
  for (const q of s.mines) if (q.mine) v += 1.2;
  for (const w of s.wakes) v += w.lay.length * 1.5;
  v += s.drill * 3 + s.pile * 2 + s.saved * 0.6 + (s.top - K.TOP) * 1.5;
  for (const side of SIDES) for (const l of s.ports[side]) {
    const k = R.kitOf(s, l.c);
    v += l.g !== undefined ? l.g * 0.6 : k.stays ? 5 : 1.5 + (l.w ?? 0) * k.wait * 0.4;
  }
  const chain = s.foes.filter((f) => R.kindOf(f).chain);
  const [head] = chain;
  if (head) tow(course(TRY, head, head.plan), chain);
  s.foes.forEach((f, i) => { if (i < PLANS.length && !R.kindOf(f).chain) course(PLANS[i]!, f, f.plan); });
  const r = R.reach(s);
  const power = K.SMALL + s.drill + 3;
  let best = -1e9;
  for (const len of [r.lo, (r.lo + r.hi) / 2, r.hi]) for (const q of [-1, 0, 1]) {
    const b = drive(TRY, s.me.x, s.me.y, s.me.h, len, q * R.most(s, len));
    const ex = b.x[b.n]!;
    const ey = b.y[b.n]!;
    let g = 0;
    s.foes.forEach((f, i) => {
      const k = R.kindOf(f);
      const at = abeam(b, f.x, f.y);
      if (at >= 0 && beside.gap - k.r <= K.REACH) {
        g += Math.min(f.hp, power * (beside.gap - k.r <= K.CLOSE ? 2 : 1)) * 0.3;
      }
      const p = k.chain ? PARTS[chain.indexOf(f)] : k.wish === "copy" ? course(COPY, f, answer(f, k, s.me, { len, turn: q * R.most(s, len) })) : PLANS[i];
      if (!p) return;
      for (const u of bearing(f, k)) {
        if (k.wish === "follow" ? Math.hypot(f.x - ex, f.y - ey) <= f.plan.len + k.r + K.BODY : covers(p, k.r, u, ex, ey, K.BODY)) g -= R.bite(s, u) * 0.7;
      }
    });
    for (const m of s.mines) if (!m.mine) for (let i = 1; i <= b.n; i++) if (Math.hypot(b.x[i]! - m.x, b.y[i]! - m.y) < 0.85) { g -= m.hit * 0.7; break; }
    for (const q of s.blocks) for (let i = 1; i <= b.n; i++) if (Math.hypot(b.x[i]! - q.x, b.y[i]! - q.y) < q.r + K.ME) { g -= K.RECOIL * 0.7; break; }
    best = Math.max(best, g);
  }
  // How long until a side bears again: far off or behind is time lost.
  let soon = 99;
  let sum = 0;
  for (const f of s.foes) {
    const dx = f.x - s.me.x;
    const dy = f.y - s.me.y;
    const d = Math.hypot(dx, dy);
    const t = Math.max(0, d - 4) / 5 + Math.max(0, 1 - (dx * Math.cos(s.me.h * RAD) + dy * Math.sin(s.me.h * RAD)) / (d || 1)) * 0.8;
    sum += t;
    soon = Math.min(soon, t);
  }
  if (s.foes.length > 0) v -= (soon * 2 + (sum / s.foes.length) * 2) * 1.5;
  return r3(v + best);
}

/** What the examiner's item is worth while it is still to be done: more the nearer it is and the longer it waits. */
function hope(s: Fight): number {
  const i = s.item;
  if (i.done !== "open") return 0;
  const to = i.kind === "pass" ? (s.foes.find((f) => f.id === i.who) ?? s.me) : goal(s, i);
  return i.worth * 0.6 * Math.max(0, 1 - Math.hypot(to.x - s.me.x, to.y - s.me.y) / 6 / (i.last - s.turn + 2));
}

/** A turn in a player's words, for the bench to tell one plan from another. */
export function shape(R: FightRules, s: Fight, line: readonly Act[]): string {
  let q = s;
  for (const a of line) { if (a.kind === "end") break; q = R.step(q, a).state; }
  const { events } = R.forecast(q);
  const { turn } = q.plan;
  const on = { port: new Set(), starboard: new Set(), bow: new Set(), wake: new Set() };
  for (const e of events) {
    if (e.t === "pass" && (e.side === "port" || e.side === "starboard")) on[e.side].add(e.to);
    if (e.t === "hit" && e.by === "me") { if (e.side === "bow") on.bow.add(e.to); if (e.wake) on.wake.add(e.to); }
  }
  const words = [q.helm.back ? "there and back" : turn > 65 ? "hard right" : turn > 15 ? "right" : turn < -65 ? "hard left" : turn < -15 ? "left" : "straight on"];
  if (on.port.size && on.starboard.size) words.push(`both sides on ${on.port.size + on.starboard.size}`);
  else if (on.port.size) words.push(`left side on ${on.port.size}`);
  else if (on.starboard.size) words.push(`right side on ${on.starboard.size}`);
  if (on.bow.size) words.push(`front on ${on.bow.size}`);
  if (on.wake.size) words.push(`road behind on ${on.wake.size}`);
  if (events.some((e) => e.t === "ram")) words.push("crash");
  if (words.length === 1) words.push("nothing");
  return words.join(", ");
}
