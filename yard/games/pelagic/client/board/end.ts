// The end of a hunter: the instant its last blow is held, and its own way down to the bed (the owner, 2026-12-23: "A blow
// has a wind-up, a contact and a consequence, in picture and in sound"). Motion only, and pure: where the body is and how
// it holds itself so long after the blow. What of the water goes with it is scene.ts's, its paint skin-end.ts's.

import type { Goes } from "../../skin/goes.ts";
import { CATCHES, OUT, TOUCHES } from "../ends.ts";
import type { Measure, Pt } from "./measure.ts";
import { TAU, clamp, lerp, smooth } from "./measure.ts";
import { late } from "./skin-paint.ts";

export type Stand = Pt & { readonly rot: number };
/** `at`: the blow, on the stage's clock; `hold`: how long all stands still for it; `secs`: from the blow till it is on the bed; `rest`: how long it takes to lie still there. `long`: its length in the stage's units; `each`: how far every one of many has to turn to lie flat. */
export type End = { readonly goes: Goes; readonly at: number; readonly hold: number; readonly secs: number; readonly rest: number; readonly from: Stand; readonly to: Stand; readonly long: number; /** From its middle to its nose. */ readonly nose: number; readonly each?: number; /** How dark its water was already. */ readonly dark?: number; /** Where the middle of what is seen of it is, once it is on the bed, from where it is drawn from. */ middle?: number; readonly seed: number; /** So long after the blow its jaws shut on what is in them (parting.ts). */ readonly shuts?: number; /** It is Maren's own. */ readonly hers?: true; /** Its own body was down before the last blow, which fell there, on another of its bodies: it goes down as it lay (by hand, 2026-12-27: it sat up for the blow and sank again). */ readonly limp?: Pt };
/** How it holds itself: what is the body's own (skin/poses.ts), how far its parts are from one another, its lids, and how much of its light and its colour is left. */
export type Laid = Stand & { readonly roll: number; readonly recoil: number; readonly sink: number; readonly leave: number; readonly strike: number; readonly apart: number; readonly lids: number; readonly pale: number; readonly light: number; /** How fast it still beats, 1 to 0. */ readonly beat: number };

/** A thing let fall: it hangs, and then goes, faster and faster. */
const drops = (p: number, from: number, by = 2.1): number => clamp((p - from) / (1 - from)) ** by;
/** It rocks where it lies, `times` over, each time less. */
const rocks = (t: number, times: number): number => (t >= 1 ? 0 : Math.sin(t * TAU * times) * (1 - t) ** 2);
/** A bounce, and one more. */
const bounces = (t: number): number => (t >= 1 ? 0 : Math.abs(Math.sin(t * Math.PI * 2)) * (1 - t) ** 2);

const STILL: Omit<Laid, keyof Stand> = { roll: 0, recoil: 0, sink: 0, leave: 0, strike: 0, apart: 0, lids: 0, pale: 0, light: 1, beat: 1 };

/** How steep one that ploughs the bed comes down on it. */
const DIVES = -0.52;
/** How much of its way along the bed it has done as its head comes down there. */
export const BEFORE = 0.28;

/** How far a body that is down hangs, alive or not (draw.ts `motionOf`). */
export const SLACK = 0.85;

/** Where its body is and how it lies, at `clock`. */
export function laidAt(e: End, clock: number): Laid {
  const l = goesDown(e, clock);
  return e.limp === undefined ? l : { ...l, recoil: 0, strike: 0, sink: Math.max(l.sink, SLACK), lids: 1 };
}
function goesDown(e: End, clock: number): Laid {
  const t = clock - e.at;
  const { from, to } = e;
  // While it is held it is only struck: drawn back on itself, and white (`flashOf`).
  if (t < e.hold) return { ...STILL, ...from, recoil: 1, beat: 0 };
  const p = clamp((t - e.hold) / (e.secs - e.hold));
  const r = clamp((t - e.secs) / Math.max(0.01, e.rest));
  // The blow throws it first, whatever it is.
  const thrown = Math.sin(Math.PI * clamp(p / 0.36)) * (1 - 0.4 * clamp(p / 0.36));
  const kick = { x: 58 * thrown, y: -16 * thrown };
  const at = (px: number, py: number, rot: number): Stand => ({ x: lerp(from.x, to.x, px) + kick.x, y: lerp(from.y, to.y, py) + kick.y, rot });
  const hurt = 1 - smooth(0, 0.3, p);
  switch (e.goes) {
    case "over": {
      const turns = smooth(0.1, 0.56, p);
      // It goes down by the head, and the rest of it comes down after that.
      const down = lerp(from.rot + 0.3 * thrown, -0.36, smooth(0.3, 0.9, p));
      const s = at(smooth(0.1, 1, p), drops(p, 0.22, 2.7), lerp(down, to.rot, late(r * 2.6)) + 0.08 * rocks(r, 1.5));
      return { ...STILL, ...s, y: s.y - 20 * bounces(r), roll: turns + 0.05 * Math.sin(Math.PI * turns), recoil: hurt, lids: smooth(0.3, 0.6, p), pale: 0.2 * smooth(0.1, 0.7, p), light: 1 - 0.1 * p, beat: 1 - smooth(0, 0.6, p) };
    }
    case "slack": {
      // Down as a leaf goes: from side to side, and slower at each turn.
      const sway = smooth(0.08, 0.3, p) * (1 - smooth(0.86, 1, p));
      const a = (p - 0.08) * TAU * 1.15;
      const s = at(p, 0.86 * smooth(0.06, 1, p) + 0.14 * p ** 2, lerp(from.rot, to.rot, p) - 0.3 * Math.cos(a) * sway);
      // Its colours go over it once more, and out.
      const flush = p < 0.42 ? 0.5 + 0.5 * Math.cos(p * TAU * 6) : 1;
      return { ...STILL, ...s, x: s.x + 46 * Math.sin(a) * sway, recoil: hurt * 0.8, sink: 0.7 * smooth(0.02, 0.5, p) - 0.06 * bounces(r), lids: smooth(0.4, 0.7, p), pale: lerp(0.25, 0.85, smooth(0, 0.42, p)) * lerp(flush, 1, smooth(0.1, 0.42, p)), beat: 1 - smooth(0.1, 0.8, p) };
    }
    case "apart": {
      const s = at(p, drops(p, 0.1, 1.5), lerp(from.rot, to.rot, smooth(0, 0.6, p)));
      return { ...STILL, ...s, recoil: hurt, apart: p, lids: smooth(0.2, 0.6, p), pale: 0.34 * smooth(0.1, 0.8, p), beat: 1 - smooth(0.2, 0.9, p) };
    }
    case "folds": {
      const over = smooth(0.2, 0.94, p) ** 1.4;
      const s = at(smooth(0.1, 1, p), drops(p, 0.26, 2.6), lerp(from.rot, to.rot, over) + 0.3 * rocks(r, 2));
      return { ...STILL, ...s, y: s.y - 26 * bounces(r), recoil: 1, leave: 0.8 * smooth(0.04, 0.22, p), lids: smooth(0.2, 0.5, p), pale: 0.3 * p, light: 1 - 0.12 * p, beat: 1 - smooth(0, 0.3, p) };
    }
    case "sleeps": {
      const s = at(smooth(0.12, 1, p), smooth(0.1, 1.02, p), lerp(from.rot, to.rot, smooth(0.6, 1, p)) - 0.42 * Math.sin(Math.PI * smooth(0.12, 0.98, p)));
      return { ...STILL, ...s, recoil: hurt * 0.7, sink: 0.4 * smooth(0.5, 1, p), lids: smooth(0.1, 0.4, p), light: 1 - 0.2 * p, beat: 1 - 0.8 * smooth(0, 0.7, p) };
    }
    case "ploughs": {
      // Head first, still with the way it had on it; then the bed takes that from it.
      const [fall, slides] = [clamp(p / TOUCHES), 1 - (1 - clamp((p - TOUCHES) / (1 - TOUCHES))) ** 2.2];
      const dives = lerp(from.rot + 0.34 * thrown, DIVES, smooth(0.15, 0.8, fall));
      const rot = lerp(dives, to.rot, smooth(0, 0.8, slides));
      const s = at(BEFORE * smooth(0.2, 1, fall) + (1 - BEFORE) * slides, 0, rot + 0.05 * Math.sin(slides * TAU * 2) * (1 - slides));
      // The one end of it is on the bed as the other still stands in the water.
      const bed = to.y - 0.9 * e.nose * (Math.sin(-rot) - Math.sin(-to.rot));
      return { ...STILL, ...s, y: lerp(from.y, bed, drops(fall, 0.2, 2.2)) + kick.y - 9 * bounces(slides), recoil: hurt, lids: smooth(0.5, 0.9, p), pale: 0.16 * smooth(0.1, 0.7, p), light: 1 - 0.1 * p, beat: 1 - smooth(0.3, 0.95, p) };
    }
    case "dims": {
      // It hangs there while its lamp goes, its jaw open; then nothing holds it up.
      const s = at(smooth(0.3, 1, p), 0.06 * smooth(0, 0.4, p) + 0.94 * drops(p, 0.4, 2.2), lerp(lerp(from.rot + 0.2 * thrown, -0.3, smooth(0.36, 0.86, p)), to.rot, late(r * 2.2)) + 0.05 * rocks(r, 1.5));
      return { ...STILL, ...s, y: s.y - 14 * bounces(r), strike: 0.9 * smooth(0.02, 0.24, p) * (e.shuts === undefined ? 1 : 1 - 0.75 * smooth(e.shuts - 0.12, e.shuts, t)) * (e.dark === undefined ? 1 : 1 - 0.8 * smooth(0.1, 0.8, r)), recoil: hurt * 0.6, pale: e.dark === undefined ? 0.3 * smooth(OUT - 0.1, 0.8, p) : 0, light: 0.5 + 0.4 * Math.min(1, lampAt(p)) + 0.2 * r, beat: 1 - smooth(0.1, OUT, p) };
    }
    case "up": {
      // It rides on the water it lies in.
      const s = at(p, smooth(0.16, 1, p), from.rot + 0.05 * Math.sin(p * TAU * 1.5));
      return { ...STILL, ...s, y: s.y + 5 * Math.sin(r * TAU), recoil: hurt, apart: p, lids: smooth(0.2, 0.5, p), pale: 0.2 * p, beat: 1 - smooth(0, 0.5, p) };
    }
  }
}

/** How much light a lamp that goes out still gives, `p` of the way down: it flares with the blow, catches again, and again, and is out. */
const lampAt = (p: number): number => (p >= OUT ? 0 : Math.max(...CATCHES.map(([at, lamp]) => (p < at ? 0 : lamp * Math.exp((at - p) * 13)))));
/** What a boss made of the water goes out of it once it lies there, before the page turns: how much of it is left. */
export const stillHis = (e: End | null, clock: number): number => (e === null ? 1 : 1 - smooth(0.1, 0.85, (clock - e.at - e.secs) / Math.max(0.01, e.rest)));
/** Of one whose lamp goes out: how much that gives, and how dark all the water is without it. Once it has lain there a while one sees again. */
export function lampOf(e: End, clock: number): { readonly lamp: number; readonly dark: number } {
  const p = clamp((clock - e.at - e.hold) / (e.secs - e.hold));
  return { lamp: lampAt(p), dark: lerp(e.dark ?? 0, 1, smooth(0.04, OUT, p)) * stillHis(e, clock) };
}

/** How dark all of the water but where she lies has gone, once it is Maren who falls. */
export const darkOf = (e: End | null, clock: number): number => (e?.hers === true ? smooth(e.hold, e.hold + 0.45 * e.secs, clock - e.at) : 0);

/** How white it is with the blow: all of it as it lands, and gone with the hold. */
export const flashOf = (e: End, clock: number): number => e.limp !== undefined ? 0 : 1 - smooth(e.hold * 0.55, e.hold + 0.07, clock - e.at);

/**
 * Where a part of what comes apart is by now, `k` of the way: how far from its own place, across and down, how far it has
 * turned, and how much of its light is left. `place`: where it was, from the middle of the whole; `flat`: how far each has to
 * turn to lie flat, its head to the left, where it stood on its tail. The far end lets go first; each goes out from the middle, and all
 * of them come to lie along the bed. Birds stay up, belly to the sky.
 */
export function partAt(i: number, n: number, k: number, long: number, up: boolean, place: Pt, flat?: number): Pt & { readonly rot: number; readonly light: number } {
  const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453;
  const die = x - Math.floor(x);
  const first = 0.34 * clamp(0.5 + place.x / long) * (n > 1 ? 1 : 0);
  const u = clamp((k - first) / (1 - first));
  const side = place.x < 0 || (place.x === 0 && i % 2 === 0) ? -1 : 1;
  const out = 0.7 * place.x + side * long * (0.06 + 0.2 * die);
  return {
    x: out * late(u * 1.2),
    y: up ? long * 0.05 * (die - 0.5) * u : -0.72 * place.y * u ** 1.6 + long * 0.13 * (die - 0.3) * Math.sin(Math.PI * u),
    rot: (flat !== undefined ? flat + 0.3 * (die - 0.5) : side * (up ? 1.6 + 1.3 * die : 0.3 + 1.1 * die)) * late(u),
    light: 1 - 0.24 * smooth(0.05, 0.4, u),
  };
}

/** Where one that goes this way comes to lie, from where it is: `own`, what its own body does in its end (ends.ts `OWN_END`). One felled close to her stays there: it does not plough on into her. */
export function bedded(goes: Goes, own: { readonly high?: number; readonly lean?: number; readonly each?: number } | undefined, a: { readonly x: number; readonly h: number }, m: Measure): Stand {
  const lies = LIES[goes];
  return { x: Math.max(a.x + lies.on, Math.min(a.x - 40, 0.64 * m.W)), y: goes === "up" ? 26 : m.food.y - a.h * (own?.high ?? (own?.each === undefined ? lies.high : 0.1)), rot: lies.rot + (own?.lean ?? 0) };
}

/** How many times its own height over the bed the middle of one lies, by how it goes. */
const LIES: Readonly<Record<Goes, { readonly high: number; readonly rot: number; readonly on: number }>> = {
  over: { high: 0.36, rot: 0.1, on: -64 },
  slack: { high: 0.3, rot: 0.06, on: -40 },
  apart: { high: 0.3, rot: 0.02, on: -30 },
  folds: { high: 0.3, rot: Math.PI * 0.96, on: -56 },
  sleeps: { high: 0.2, rot: 0.04, on: -150 },
  up: { high: 0, rot: 0, on: -20 },
  ploughs: { high: 0.28, rot: -0.14, on: -480 },
  dims: { high: 0.4, rot: -0.1, on: -90 },
};
