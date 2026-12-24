// Food as it is eaten, and what comes of it: each mouthful goes down by itself, what it has grown by comes up off its back as
// the last is down, and a young one that has had its food is grown, all at once. State and motion only.

import { FIG } from "../shape.tsx";
import type { Pt } from "./measure.ts";
import { clamp, lerp } from "./measure.ts";
import type { Actor, Pearl, Scene } from "./scene.ts";
import { YOUNG } from "./stand.ts";

/** From one mouthful to the next, in seconds, where there is time for it. */
const EACH = 0.1;

/** How long one takes that has to come up from the heap first. */
const COMES = 0.17;
/** Whether it is so far from its mouth that it is seen to come. */
const FAR = 90;
/** `a` eats `food`, one after another, and has grown by `grew` as the last of it is down. */
export function eats(s: Scene, a: Actor, food: readonly Pearl[], grew: number, secs: number): void {
  // What is in its mouth goes down first, and what is still on its way there after it.
  const { x, y } = s.jaws(a);
  const far = (p: Pearl): number => Math.hypot(p.x - x, p.y - y);
  const row = [...food].sort((p, q) => far(p) - far(q));
  const comes = s.calm || !row.some((p) => far(p) > FAR) ? 0 : COMES;
  const each = s.calm ? 0 : Math.min(EACH, Math.max(0.05, comes > 0 ? secs * 1.9 - comes : secs * 1.1) / Math.max(1, food.length));
  row.forEach((p, i) => {
    if (comes > 0 && far(p) > FAR) p.falls = { x: p.x, y: p.y, at: s.clock + i * each, secs: comes };
    s.after(i * each + comes, () => {
      Object.assign(p, { gone: true, alpha: 0.9 });
      a.swell = 0.2;
      if (i < 12) s.fizz(p.x, p.y, 3);
      if (s.calm || a.gone) return;
      // Its jaws shut on it, and are open for the next.
      a.strike = 0.1;
      a.v["x"] = a.f * 90;
    });
  });
  if (grew > 0) s.after(s.calm ? 0 : comes + each * Math.max(0, food.length - 1) + 0.03, () => {
    if (!a.gone) s.gains(a, grew);
  });
}
/** `n` food is paid for the card let go: off the top of the heap, one after another, and up into the card. */
export function pays(s: Scene, n: number, secs: number): void {
  const to = s.enterFrom ?? { x: s.m.food.x, y: s.m.food.y - 190 };
  const food = s.top(n);
  const each = Math.min(0.06, (secs * 0.5) / Math.max(1, food.length));
  food.forEach((p, i) => Object.assign(p, { paid: { x: to.x, y: to.y }, falls: { x: p.x, y: p.y, at: s.clock + i * each, secs: Math.max(0.12, secs * 1.3 - food.length * each) } }));
  if (!s.calm && food.length > 0) s.after(secs, () => s.fizz(to.x, to.y, 3 + Math.min(8, n)));
}
/** Where one that is gulped is on its way up to the mouth, `to`. */
export function rising(s: Scene, p: Pearl, to: Pt): void {
  const { x, y, at, secs } = p.falls!;
  const u = clamp((s.clock - at) / secs);
  Object.assign(p, { x: lerp(x, to.x, u ** 1.5), y: lerp(y, to.y, u ** 1.2) + 30 * Math.sin(Math.PI * u) });
  if (u >= 1) p.falls = null;
}

/** From one food that falls to the next, in seconds, and however many they are no more than so much of the time. */
const AFTER = { each: 0.035, of: 0.35 } as const;
/** `n` food falls on the heap out of `from`, thrown up a little first, and all of it is there in `secs`. */
export function pours(s: Scene, from: Pt, n: number, secs: number): void {
  const all = secs > 0 ? secs : 0.2;
  const each = Math.min(AFTER.each, (all * AFTER.of) / Math.max(1, n - 1));
  s.fizz(from.x, from.y, 4 + Math.min(8, n));
  for (const [i, p] of s.shed(from.x, from.y, n).entries()) Object.assign(p, { falls: { x: p.x, y: from.y, at: s.clock + i * each, secs: all - (n - 1) * each }, y: from.y, r: 7 });
}
/** Where one that falls to `to` is now. */
export function falling(s: Scene, p: Pearl, to: Pt): void {
  const { x, y, at, secs } = p.falls!;
  const u = clamp((s.clock - at) / secs);
  Object.assign(p, { x: lerp(x, to.x, u ** 0.8), y: lerp(y, to.y, u ** 1.9) - 46 * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (1 - u) });
  if (u < 1) return;
  // What lies there is stirred up by it.
  Object.assign(p, { falls: null, v: { x: 0, y: -120 } });
  s.fizz(to.x, to.y, 1);
  for (const q of s.pearls) if (q !== p && !q.gone && q.by === null && q.falls === null && Math.abs(q.x - to.x) < 40) q.v["y"] = (q.v["y"] ?? 0) - 90;
}

/** How long a young one that is full draws itself together before it is grown, in seconds and of its time. */
const GATHERS = { most: 0.12, of: 0.34 } as const;
/** A young one is grown: it draws itself together, and is as large as it will be, with its jaws open. */
export function growsUp(s: Scene, a: Actor, secs: number): void {
  if (s.calm || secs <= 0) return;
  const small = a.s;
  const full = small / YOUNG;
  const gathers = Math.min(GATHERS.most, secs * GATHERS.of);
  const draws = (a.play = { coil: 1, tense: 1, strike: 0, s: small * 0.86 });
  a.shake = 0.6;
  s.after(gathers, () => {
    if (a.gone || a.play !== draws) return;
    const opens = (a.play = { strike: 1, coil: 0, tense: 0, s: full * 1.1 });
    Object.assign(a, { s: small + (full - small) * 0.7, flash: 1, swell: 0.24, shake: 0 });
    Object.assign(a.v, { s: 6, y: -460 });
    s.ring(a.x, a.y, a.size.w * 0.5);
    s.ring(a.x, a.y, a.size.w * 0.8);
    s.spray(a, { dx: 0, dy: -1 }, 0.5, true);
    s.fizz(a.x, a.y, 14);
    // Those round it are glad of it.
    for (const q of s.actors.values()) if (q !== a && q.side === "hers" && !q.gone && q.id !== FIG.hero) q.v["y"] = (q.v["y"] ?? 0) - 130;
    s.after(Math.max(0.16, secs - gathers), () => {
      if (a.play === opens) a.play = null;
    });
  });
}
