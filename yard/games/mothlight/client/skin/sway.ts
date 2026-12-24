// Where a blow takes the two it is between: the one who strikes draws back, comes and goes home, and the one struck is
// thrown and comes back, or, too great to be thrown, is pressed down into the sea. Laid over the shell's own figure motion,
// which moves a foe struck for 40 hardly further than one struck for 4. Lengths are in heights of the figure's own.

import type { FigureId, Weight } from "../../../../packages/shell/src/game.ts";

export type Sway = {
  /** Toward the other side is over 0, up is over 0. */
  readonly ahead: number; readonly up: number;
  /** The way it leans, in radians: ahead is over 0. */
  readonly lean: number;
  readonly wide: number; readonly tall: number;
  /** How much of it is pressed under the water. */
  readonly under: number;
  /** How far it is into a blow of its own: under 0 as it draws back. */
  readonly blow: number;
};
export const STILL: Sway = { ahead: 0, up: 0, lean: 0, wide: 1, tall: 1, under: 0, blow: 0 };

const { min, max, sin, cos, exp, PI } = Math;
const part = (x: number, from: number, to: number): number => min(1, max(0, (x - from) / max(1, to - from)));
const mix = (a: number, b: number, u: number): number => a + (b - a) * u;
const out = (u: number): number => 1 - (1 - u) ** 3;
const into = (u: number): number => u ** 2.6;
const soft = (u: number): number => u * u * (3 - 2 * u);

/** How far a blow throws one of its weight, beside a small one. */
const THROWN: Readonly<Record<Exclude<Weight, "boss">, number>> = { small: 1, medium: 0.9, heavy: 0.62 };
/** From here on it leaves the water. */
const LEAPS = 0.3;

/** One struck at 0 and held for `hold` ms: knocked back a little, or off its place over the water and back, by how heavy it was. One it `fells` goes down where it lands. */
export function thrown(heft: number, hold: number, weight: Exclude<Weight, "boss">, fells = false): Move {
  const far = (0.13 + 0.6 * heft) * THROWN[weight], hop = heft > LEAPS ? 0.42 * (heft - LEAPS) * THROWN[weight] : 0, lean = 0.12 + 0.36 * heft;
  const goes = hold + 90 + 110 * heft, rests = goes + 30 + 50 * heft, home = rests + 170 + 230 * heft;
  return {
    ms: fells ? 1600 : home + 160,
    at(ms) {
      const go = out(part(ms, hold, goes)), back = fells ? 0 : soft(part(ms, rests, home)), hit = part(ms, 0, 1), stays = 1 - back;
      const settle = !fells && ms > home ? sin(PI * part(ms, home, home + 160)) : 0, flies = sin(PI * part(ms, hold, rests)), crushed = hit * (1 - part(ms, hold, hold + 90));
      const lands = sin(PI * part(ms, rests - 20, rests + 110));
      return {
        ahead: -far * mix(0.34, 1, go) * stays + 0.05 * heft * settle, up: hop * flies, lean: -lean * mix(0.55, 1, go) * stays + 0.06 * heft * settle,
        wide: 1 - (0.07 + 0.12 * heft) * crushed + 0.08 * heft * lands, tall: 1 + (0.03 + 0.05 * heft) * crushed - 0.1 * heft * lands, under: 0, blow: 0,
      };
    },
  };
}

/** One too great to be thrown: down into the sea under the blow, and up again, rocking. */
export function pressed(heft: number, hold: number): Move {
  const deep = 0.012 + 0.15 * heft, down = hold + 80 + 40 * heft, ms = down + 420 + 620 * heft;
  return {
    ms,
    at(at) {
      const go = mix(0.3, 1, out(part(at, hold * 0.5, down))), t = max(0, at - down), left = exp(-t / (130 + 190 * heft)) * (1 - part(at, ms - 120, ms));
      const rock = go * (t === 0 ? 1 : left * cos(t / (90 + 40 * heft))), crushed = go * left;
      return { ahead: -(0.02 + 0.07 * heft) * rock, up: 0, lean: -(0.02 + 0.09 * heft) * rock, wide: 1 + (0.015 + 0.07 * heft) * crushed, tall: 1 - (0.015 + 0.09 * heft) * crushed, under: deep * rock, blow: 0 };
    },
  };
}

/** A figure's way of a blow, by ms from its beginning. */
export type Move = { readonly ms: number; at(ms: number): Sway };

/** How long the last of a blow's way takes, and the way home, in ms: a light one is quick to come. */
export const DASH_MS = 130, HOME_MS = 300;

/**
 * One who strikes, from the moment it begins to draw back: `lands` is when each of its blows falls, `hold` how long the
 * last one holds. `far`: how far it goes for it, in its own heights; one who throws only leans after it, and what it
 * throws leaves it `flies` ms before it lands.
 */
export function strikes(heft: number, lands: readonly number[], hold: number, far: number, over: number, flies = 0): Move {
  const first = lands[0]!, last = lands.at(-1)!, pull = 0.15 + 0.2 * heft, dash = min(first * 0.45, DASH_MS), leaves = first - max(dash, min(flies, 0.7 * first)), there = leaves + dash;
  const back = last + hold, home = back + HOME_MS + 60 * heft, crouch = 0.03 + 0.09 * heft;
  return {
    ms: home,
    at(ms) {
      if (ms < leaves) {
        const u = out(part(ms, 0, leaves));
        return { ahead: -pull * u, up: 0, lean: -(0.05 + 0.24 * heft) * u, wide: 1 + crouch * 0.6 * u, tall: 1 - crouch * u, under: 0, blow: -(0.25 + 0.45 * heft) * u };
      }
      if (ms < there) {
        const u = into(part(ms, leaves, there));
        return { ahead: mix(-pull, far, u), up: over * sin(PI * u), lean: mix(-(0.05 + 0.24 * heft), 0.1 + 0.16 * heft, u), wide: 1 + 0.12 * u, tall: mix(1 - crouch, 0.95, u), under: 0, blow: mix(-(0.25 + 0.45 * heft), 1, u) };
      }
      if (ms < back) {
        // Between two of its blows it draws back from the one it has struck, and in again.
        const i = max(0, lands.findLastIndex((t) => t <= ms)), next = lands[i + 1], from = lands[i]! + min(40, hold);
        const v = next === undefined ? 0 : sin(PI * part(ms, from, next) ** 1.6);
        // As far as it drew back for the first, or two blows are one swing (from film, 2026-12-24).
        return { ahead: far - (0.24 + 0.2 * min(1, far)) * v, up: 0.05 * v, lean: mix(0.1 + 0.16 * heft, -(0.08 + 0.2 * heft), v), wide: 1 - 0.06 * (1 - v), tall: 1 + 0.03 * (1 - v), under: 0, blow: 1 - (1.3 + 0.3 * heft) * v };
      }
      const u = soft(part(ms, back, home));
      return { ahead: far * (1 - u), up: over * sin(PI * u), lean: (0.1 + 0.16 * heft) * (1 - u) - 0.12 * min(1, far) * sin(PI * u), wide: 1, tall: 1, under: 0, blow: 1 - u };
    },
  };
}

/** One of whose own something goes off by itself, `lands` ms on its way: a beat of the wings that sends it. Laid over whatever else it does. */
export function sends(lands: number): Move {
  const ms = lands + 240;
  return {
    ms,
    at(at) {
      const up = out(part(at, 0, 0.4 * lands)), go = into(part(at, 0.4 * lands, lands)), rest = 1 - soft(part(at, lands, ms));
      return { ahead: 0.05 * (2 * go - up) * rest, up: 0.05 * up * rest, lean: (0.18 * go - 0.09 * up) * rest, wide: 1 + (0.14 * go - 0.07 * up) * rest, tall: 1 + (0.05 * up - 0.06 * go) * rest, under: 0, blow: (go > 0 ? mix(-0.4, 0.7, go) : -0.4 * up) * rest };
    },
  };
}

/** Who is under way, and since when. */
export function makeSway() {
  let on: { readonly who: FigureId; readonly t: number; readonly move: Move; readonly strikes: boolean }[] = [];
  return {
    /** A figure strikes once at a time; one struck again is thrown on from where it is. */
    goes(who: FigureId, t: number, move: Move, own: boolean) { on = [...on.filter((x) => x.t + x.move.ms > t && !(own && x.strikes && x.who === who)), { who, t, move, strikes: own }]; },
    at(t: number, who: FigureId): Sway {
      let s = STILL;
      for (const x of on) if (x.who === who && t >= x.t && t < x.t + x.move.ms) {
        const m = x.move.at(t - x.t);
        s = { ahead: s.ahead + m.ahead, up: s.up + m.up, lean: s.lean + m.lean, wide: s.wide * m.wide, tall: s.tall * m.tall, under: s.under + m.under, blow: Math.abs(m.blow) > Math.abs(s.blow) ? m.blow : s.blow };
      }
      return s;
    },
    moving: (t: number) => on.some((x) => t < x.t + x.move.ms + 40),
    still() { on = []; },
  };
}
