// What comes at a foe when a card is played at him or a carriage strikes him: the thing its painting shows, cut out of it
// (art/flies.py), from its carriage or from Daisy's cab. It is on its way from the cue's first frame, faster and faster,
// is on him as the blow lands, pressed together there a moment, and leaves him by its own way (flung.ts). All of it is
// read off the stage's time, so at Fast and on a later pass of the train it is the same movement in the time there is.

import { Container, Graphics, ImageSource, Rectangle, Sprite, Texture } from "pixi.js";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { hash01 } from "../../../../packages/shell/src/stage/rig.ts";
import { flyUrl } from "../art.tsx";
import type { Size } from "../blow.ts";
import type { Flung } from "../flung.ts";
import { partsOf } from "../flung.ts";
import { DRAW, PAINT } from "../skin.tsx";
import { FLY_CUTS, type FlyCut } from "./fly-cuts.ts";
import { pictureOf } from "./gear.ts";
import type { Pen, Point } from "./marks.ts";
import { Marks, out, over, scrap, star } from "./marks.ts";
import { rings } from "./shots.ts";

/** How large a thing is by its blow's size, of its `reach`; and how long it is on him, ms at Normal. */
const LARGE = [0.8, 1, 1.3, 1.65] as const;
const HELD = [36, 46, 58, 72] as const;
/** The least it is drawn of its size at the train's largest. */
const LEAST = 0.8;
/** How large it is where it sets out, for the train is further off than he is. */
const FAR = 0.55;
/** How long each way of leaving takes, ms at Normal, from when it lets go of him. */
const LEAVES = { back: 170, bounces: 300, rolls: 330, breaks: 330, spreads: 190, passes: 230 } as const;
/** The time a cue has at Normal, that the leaving is measured by, and the least share of it a fast pass leaves. */
const CUE_MS = 140;
const PACE = 0.4;
/** How far a thing that goes for him front first is turned from how it is painted, at the most: a head stays a head. */
const TILT = 1.08;
/** What swings: how it is turned from its painting as it strikes, and from how far round it comes, radians; the left end up is more. */
const SWINGS: Readonly<Record<string, readonly [rest: number, arc: number]>> = { trip_hammer: [0.06, 1.7], rake: [0.12, 1.6], shovel: [-1.42, 2], pan: [0.1, 1.8], boot: [0.3, -1.5], ball: [0, -1.2] };
/** Jaws: how far each is turned from its painting when they are wide open, and shut. */
const JAWS: Readonly<Record<string, { readonly open: number; readonly shut: number }>> = { punch: { open: 0.3, shut: -0.04 } };
/** What tips over on its way down, head first: how far it is turned from its painting as it strikes. */
const TIPS: Readonly<Record<string, number>> = { blue_cow: -0.8 };
/** What does not stand up as it falls, but turns: whole turns on its way down. */
const TURNS: Readonly<Record<string, number>> = { saw: 1.4, flywheel: 0.9, grindstone: 2.2 };

/** Where one piece of it is: the place of its anchor, its turn, its size and how it is pressed, and its cover. */
interface Lay {
  readonly x: number;
  readonly y: number;
  readonly turn: number;
  readonly k: number;
  readonly wide?: number;
  readonly tall?: number;
  readonly alpha?: number;
}
type Piece = { readonly sprite: Sprite; readonly face: 1 | -1; readonly base: number; readonly lay: (t: number) => Lay | null };

export interface Throw {
  readonly flung: Flung;
  readonly size: Size;
  /** Who throws it and whom it is for. */
  readonly by: FigureId;
  readonly who: FigureId;
  readonly from: () => Point;
  readonly to: () => Point;
  readonly starts: number;
  readonly lands: number;
  /** How large the train is drawn, of its largest. */
  readonly k: number;
  /** The ink of a noose: its card's paint. */
  readonly ink?: string;
}

/** A throw with what all its pieces go by. */
interface Flight extends Throw {
  readonly K: number;
  readonly pace: number;
  /** When it lets go of him. */
  readonly off: number;
  /** The way from the one to the other as it set out. */
  readonly way: number;
  /** Which side it comes from: 1 from his right. */
  readonly side: 1 | -1;
  /** Three numbers of its own, -1 to 1, so that no two are alike. */
  readonly own: readonly [number, number, number];
}

type Cut = { readonly row: FlyCut; readonly whole: Texture; readonly bits: readonly Texture[] };

const smooth = (u: number): number => u * u * (3 - 2 * u);
const mix = (a: number, b: number, u: number): number => a + (b - a) * u;
const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (a: number, most: number): number => Math.max(-most, Math.min(most, a));
const rad = (deg: number): number => (deg * Math.PI) / 180;
/** Gone within the last of it, never by a slow fading. */
const ends = (q: number, from = 0.72): number => (q < from ? 1 : (1 - q) / (1 - from));

/** How far on its way it is, 0 to 1. */
const near = (f: Flight, t: number): number => over(t, f.starts, f.lands - f.starts);
/** How far it has let go of him, 0 to 1, by its way of leaving. */
const gone = (f: Flight, t: number, ms: number): number => over(t, f.off, ms * f.pace);
/** How hard it is pressed against him: 1 as it strikes, 0 as it lets go. */
const pressed = (f: Flight, t: number): number => (t < f.lands ? 0 : 1 - over(t, f.lands, f.off - f.lands));

/** Off him and away with the land, in an arc, turning. */
function bounced(f: Flight, q: number, turn: number, spin = 1): Lay {
  const to = f.to();
  const h = f.own[1];
  return { x: to.x + (185 + 45 * h) * q * f.K, y: to.y + (-250 - 60 * f.own[2]) * q * f.K + 330 * q * q * f.K, turn: turn + spin * (3.6 + h) * q, k: 1 - 0.4 * q, alpha: ends(q, 0.8) };
}

/** Front first. */
function butts(f: Flight, cut: FlyCut): { readonly face: 1 | -1; readonly lay: (t: number) => Lay | null } {
  const painted = cut.front ?? 180;
  const sideways = painted === 180 || painted === 0;
  const face = !sideways ? 1 : (painted === 180) === Math.cos(f.way) <= 0 ? 1 : -1;
  const front = rad(face === 1 ? painted : 180 - painted);
  const full = wrap(f.way - front);
  const turn = (sideways ? clamp(full, TILT) : full) + 0.1 * f.own[0];
  return {
    face,
    lay(t) {
      const [a, b] = [f.from(), f.to()];
      const [cx, cy] = [Math.cos(f.way), Math.sin(f.way)];
      // It strikes a little higher or lower each time.
      const [bx, by] = [b.x, b.y + 13 * f.own[1] * f.K];
      if (t < f.lands) {
        const u = near(f, t);
        const p = u ** 2;
        return { x: mix(a.x, bx, p), y: mix(a.y, by, p), turn: turn * mix(0.55, 1, u), k: mix(FAR, 1, p) };
      }
      const h = pressed(f, t);
      const flat = sideways ? { wide: 1 - 0.17 * h, tall: 1 + 0.09 * h } : { wide: 1 + 0.12 * h, tall: 1 - 0.3 * h };
      const into = 9 * f.K * (1 - h);
      if (t < f.off) return { x: bx + cx * into, y: by + cy * into, turn, k: 1, ...flat };
      if (f.flung.goes === "bounces") return bounced(f, gone(f, t, LEAVES.bounces), turn, -face);
      if (f.flung.goes === "breaks") return null;
      if (f.flung.goes === "spreads") {
        // A pie flat on him: it gives, slips down him and drops off.
        const q = gone(f, t, LEAVES.spreads);
        return { x: bx + (cx * 9 + 10 * q) * f.K, y: by + (cy * 9 + 88 * q * q) * f.K, turn: turn + 0.5 * f.own[2] * q, k: 1 - 0.3 * q, wide: 1 + 0.16 * (1 - q), tall: 0.62, alpha: ends(q) };
      }
      const q = gone(f, t, LEAVES.back);
      const home = 0.46 * out(q);
      return { x: mix(bx + cx * into, a.x, home), y: mix(by + cy * into, a.y, home), turn: turn * (1 - 0.4 * q), k: mix(1, FAR, out(q)), alpha: ends(q) };
    },
  };
}

/** Up over him before he knows, and down. `after` holds back one of several. */
function drops(f: Flight, aside: number, after: number): (t: number) => Lay | null {
  const tips = TIPS[f.flung.thing] ?? 0;
  const lean = tips + 0.13 * f.own[0];
  const spins = (TURNS[f.flung.thing] ?? 0) * Math.PI * 2;
  const heavy = f.size >= 2 ? 1 : 0.8;
  return (t) => {
    const [a, b] = [f.from(), f.to()];
    const bx = b.x + (aside + 12 * f.own[1]) * f.K;
    const top = Math.min(a.y, b.y - 250 * f.K) - 26 * f.K;
    if (t < f.lands) {
      const u = near(f, t - after);
      const up = 0.42;
      const y = u < up ? mix(a.y, top, out(u / up)) : mix(top, b.y, ((u - up) / (1 - up)) ** 2);
      return { x: mix(a.x, bx, out(Math.min(1, u / 0.6))), y, turn: tips !== 0 ? lean * smooth(u) : lean + (spins === 0 ? -0.35 * f.side * (1 - u) : -spins * (1 - u) * 0.5), k: mix(FAR, 1, smooth(Math.min(1, u / 0.7))) };
    }
    const h = pressed(f, t);
    if (t < f.off) return { x: bx, y: b.y + 12 * f.K * (1 - h) * heavy, turn: lean + (spins === 0 ? 0 : 0.012 * (t - f.lands)), k: 1, wide: 1 + 0.12 * h, tall: 1 - 0.2 * h };
    if (f.flung.goes === "rolls") {
      const q = gone(f, t, LEAVES.rolls);
      return { x: bx + (70 * q + 190 * q * q) * f.K, y: b.y + (12 - 34 * Math.sin(q * Math.PI) + 92 * q * q) * f.K, turn: lean + (spins === 0 ? 1.7 : 7) * q, k: 1 - 0.32 * q, alpha: ends(q, 0.8) };
    }
    if (f.flung.goes === "breaks") return null;
    const q = gone(f, t, LEAVES.back);
    return { x: mix(bx, a.x, 0.12 * q), y: b.y + 12 * f.K - 210 * f.K * out(q), turn: lean * (1 - q), k: mix(1, 0.7, q), alpha: ends(q) };
  };
}

/** Round its own point, which comes over from the train, on his side of it. */
function swings(f: Flight, cut: FlyCut, base: number): (t: number) => Lay | null {
  const [rest, arc] = SWINGS[f.flung.thing] ?? [0, 1.6];
  const at = cut.pivot ?? [0, 0];
  const [vx, vy] = [(cut.hits[0]! - at[0]!) * base * f.side, (cut.hits[1]! - at[1]!) * base];
  const last = rest + 0.1 * f.own[0];
  return (t) => {
    const [a, b] = [f.from(), f.to()];
    const turned = (r: number): Point => ({ x: vx * Math.cos(r) - vy * Math.sin(r), y: vx * Math.sin(r) + vy * Math.cos(r) });
    const end = turned(f.side * last);
    const [px, py] = [b.x - end.x, b.y + 12 * f.own[1] * f.K - end.y];
    if (t < f.lands) {
      const u = near(f, t);
      const come = out(Math.min(1, u / 0.75));
      return { x: mix(a.x, px, come), y: mix(a.y, py, come), turn: f.side * (last + arc * (1 - u ** 2.2)), k: mix(FAR, 1, come) };
    }
    const h = pressed(f, t);
    // It gives as it strikes: a little too far, and back.
    if (t < f.off) return { x: px, y: py, turn: f.side * (last - Math.sign(arc) * 0.09 * Math.sin(h * Math.PI)), k: 1 };
    const q = gone(f, t, LEAVES.back);
    return { x: mix(px, a.x, 0.3 * q), y: mix(py, a.y, 0.3 * q), turn: f.side * (last + arc * 0.62 * out(q)), k: mix(1, 0.62, q), alpha: ends(q) };
  };
}

/** A leaf on its hinge: seen from its edge, it opens flat into him, and shuts away. */
function slams(f: Flight, cut: FlyCut, base: number, side: 1 | -1): (t: number) => Lay | null {
  const at = cut.pivot ?? [0, 0];
  const half = (cut.hits[0]! - at[0]!) * base;
  const turn = 0.09 * f.own[0];
  return (t) => {
    const [a, b] = [f.from(), f.to()];
    const [hx, hy] = [b.x + side * half * 0.9, b.y + 8 * f.own[1] * f.K];
    const u = near(f, t);
    if (t < f.lands) {
      const come = out(Math.min(1, u / 0.8));
      return { x: mix(a.x, hx, come), y: mix(a.y, hy, come), turn, k: mix(FAR, 1, come), wide: Math.max(0.09, u ** 3), tall: 1 + 0.12 * Math.sin(u * Math.PI) };
    }
    const h = pressed(f, t);
    if (t < f.off) return { x: hx, y: hy, turn, k: 1, wide: 1 + 0.06 * h, tall: 1 - 0.04 * h };
    const q = gone(f, t, LEAVES.back);
    return { x: mix(hx, a.x, 0.22 * q), y: mix(hy, a.y, 0.3 * q), turn, k: mix(1, 0.72, q), wide: Math.max(0.08, 1 - smooth(Math.min(1, q * 1.25))), alpha: ends(q, 0.8) };
  };
}

/** Thrown: in an arc, turning over. */
function flies(f: Flight): (t: number) => Lay | null {
  const last = 0.42 * f.own[0];
  const spin = -f.side * (1.05 + 0.3 * f.own[1]) * Math.PI * 1.6;
  return (t) => {
    const [a, b] = [f.from(), f.to()];
    if (t < f.lands) {
      const u = near(f, t);
      const p = u ** 1.6;
      const high = (74 + 26 * f.own[2]) * f.K * 4 * p * (1 - p);
      return { x: mix(a.x, b.x, p), y: mix(a.y, b.y, p) - high, turn: last - spin * (1 - u), k: mix(FAR, 1, p) };
    }
    const h = pressed(f, t);
    if (t < f.off) return { x: b.x + Math.cos(f.way) * 8 * f.K * (1 - h), y: b.y + Math.sin(f.way) * 8 * f.K * (1 - h), turn: last, k: 1 + 0.05 * h, tall: 1 - 0.12 * h };
    if (f.flung.goes !== "bounces") return null;
    return bounced(f, gone(f, t, LEAVES.bounces), last, 1);
  };
}

/** One jaw of two: open all the way there, and shut on him. */
function bites(f: Flight, cut: FlyCut, base: number, upper: boolean): { readonly face: 1 | -1; readonly lay: (t: number) => Lay | null } {
  const face = Math.cos(f.way) <= 0 ? 1 : -1;
  const tilt = clamp(wrap(f.way - (face === 1 ? Math.PI : 0)), 0.75) + 0.1 * f.own[0];
  const at = cut.pivot ?? [0, 0];
  const [vx, vy] = [(cut.hits[0]! - at[0]!) * base * face, (cut.hits[1]! - at[1]!) * base];
  const { open, shut } = JAWS[f.flung.thing] ?? { open: 0.3, shut: 0 };
  return {
    face,
    lay(t) {
      const [a, b] = [f.from(), f.to()];
      const [px, py] = [b.x - (vx * Math.cos(tilt) - vy * Math.sin(tilt)), b.y - (vx * Math.sin(tilt) + vy * Math.cos(tilt))];
      const u = near(f, t);
      const wide = t < f.lands ? mix(open, shut, over(u, 0.72, 0.28) ** 2) : t < f.off ? shut : mix(shut, open * 0.8, smooth(gone(f, t, LEAVES.back * 0.6)));
      const turn = tilt + face * (upper ? 1 : -1) * wide;
      if (t < f.off) {
        const p = Math.min(1, u) ** 1.8;
        return { x: mix(a.x, px, p), y: mix(a.y, py, p), turn, k: mix(FAR, 1, p) };
      }
      const q = gone(f, t, LEAVES.back);
      const home = 0.42 * out(q);
      return { x: mix(px, a.x, home), y: mix(py, a.y, home), turn, k: mix(1, FAR, out(q)), alpha: ends(q) };
    },
  };
}

/** Laid flat on him, leant on, and lifted off. */
function presses(f: Flight): (t: number) => Lay | null {
  const spins = (TURNS[f.flung.thing] ?? 0) * Math.PI * 2 * f.side;
  const turn = 0.16 * f.own[0];
  return (t) => {
    const [a, b] = [f.from(), f.to()];
    const u = near(f, t);
    const roll = turn + (spins * (t - f.starts)) / CUE_MS / f.pace;
    if (t < f.lands) {
      const p = u ** 1.9;
      return { x: mix(a.x, b.x, p), y: mix(a.y, b.y, p), turn: spins === 0 ? turn - 0.5 * f.side * (1 - u) : roll, k: mix(FAR, 1.16, p) };
    }
    const h = pressed(f, t);
    if (t < f.off) return { x: b.x, y: b.y, turn: spins === 0 ? turn : roll, k: 1 - 0.07 * Math.sin((1 - h) * Math.PI) + 0.1 * h * h };
    const q = gone(f, t, LEAVES.back);
    const home = 0.42 * smooth(q);
    return { x: mix(b.x, a.x, home), y: mix(b.y, a.y, home), turn: spins === 0 ? turn * (1 - q) : roll, k: mix(1.08, FAR, smooth(q)), alpha: ends(q) };
  };
}

/** One of a handful, spread over him, a little after the one before it. */
function darts(f: Flight, cut: FlyCut, i: number, n: number, sticks: boolean): (t: number) => Lay | null {
  const own = (salt: number): number => 2 * hash01(`${f.by}.${i}`, salt + 7 * Math.round(f.own[0] * 50)) - 1;
  const wide = (i - (n - 1) / 2) * 25 + 9 * own(1);
  const flat = cut.front === null;
  const points = flat ? 0 : f.way - rad(cut.front ?? 0);
  const late = (n - 1 - i) * 5 * f.pace;
  return (t) => {
    const [a, b] = [f.from(), f.to()];
    const [nx, ny] = [-Math.sin(f.way), Math.cos(f.way)];
    const [ex, ey] = [b.x + (nx * wide + 10 * own(2)) * f.K, b.y + (ny * wide + 12 * own(3)) * f.K];
    const u = over(t, f.starts + late, f.lands - f.starts - late);
    if (t < f.lands) {
      const p = u ** 1.7;
      return { x: mix(a.x + nx * wide * 0.35 * f.K, ex, p), y: mix(a.y + ny * wide * 0.35 * f.K, ey, p), turn: flat ? (0.2 + 0.25 * own(4)) * f.side - 5 * f.side * (1 - u) : points + 0.12 * own(4), k: mix(FAR, 1, p) };
    }
    if (sticks) {
      // Stuck in him a moment, shaking, and they fall.
      const q = over(t, f.lands + 150 * f.pace, 170 * f.pace);
      const shakes = 0.16 * Math.sin((t - f.lands) / 7) * (1 - over(t, f.lands, 110));
      return { x: ex - Math.cos(f.way) * 16 * f.K, y: ey - Math.sin(f.way) * 16 * f.K + 95 * q * q * f.K, turn: points + 0.12 * own(4) + shakes + 0.9 * own(5) * q, k: 1 - 0.3 * q, alpha: ends(q) };
    }
    const q = over(t, f.lands + 14 * f.pace, 230 * f.pace);
    return { x: ex + (70 + 90 * hash01(f.by, i + 3)) * q * f.K, y: ey + (-150 - 70 * own(6)) * q * f.K + 260 * q * q * f.K, turn: points + (4 + 3 * own(5)) * q, k: 1 - 0.45 * q, alpha: ends(q, 0.8) };
  };
}

/** Through him and on, waving. */
function passes(f: Flight, face: 1 | -1): (t: number) => Lay | null {
  const turn = clamp(wrap(f.way - (face === 1 ? Math.PI : 0)), 0.6);
  return (t) => {
    const [a, b] = [f.from(), f.to()];
    const wave = Math.sin(t / 26);
    const q = over(t, f.lands, LEAVES.passes * f.pace);
    const p = t < f.lands ? near(f, t) ** 1.5 : 1;
    const on = 250 * q * f.K;
    return { x: mix(a.x, b.x, p) + Math.cos(f.way) * on, y: mix(a.y, b.y, p) + Math.sin(f.way) * on * 0.7, turn: turn + 0.05 * wave, k: mix(FAR, 1, p) + 0.16 * q, wide: 1 + 0.06 * wave, tall: 1 - 0.08 * wave, alpha: ends(q, 0.6) };
  };
}

/** One piece of what broke on him, off to its own side and down. */
function broken(f: Flight, off: readonly number[], base: number, i: number, turn: number): (t: number) => Lay | null {
  return (t) => {
    if (t < f.off) return null;
    const q = gone(f, t, LEAVES.breaks);
    if (q === 1) return null;
    const b = f.to();
    const [ox, oy] = [off[0]! * base, off[1]! * base];
    const far = Math.max(1, Math.hypot(ox, oy));
    const fling = (95 + 40 * hash01(f.by, i + 11)) * f.K * out(q);
    return { x: b.x + ox + (ox / far) * fling + 46 * q * f.K, y: b.y + oy + (oy / far) * fling * 0.8 - 60 * f.K * out(q) + 170 * f.K * q * q, turn: turn + (ox < 0 ? -1 : 1) * (1.4 + 1.6 * hash01(f.by, i + 17)) * q, k: 1 - 0.35 * q, alpha: ends(q, 0.8) };
  };
}

/** Something small that falls out of what struck him: a note, a coin, a hat. */
function falls(f: Flight, i: number, flutters: boolean): (t: number) => Lay | null {
  return (t) => {
    if (t < f.off) return null;
    const q = gone(f, t, LEAVES.breaks * (flutters ? 1.25 : 1));
    if (q === 1) return null;
    const b = f.to();
    const own = (s: number): number => 2 * hash01(`${f.by}.${i}`, s) - 1;
    return { x: b.x + (110 * own(1) + 55) * out(q) * f.K, y: b.y + (-120 - 50 * own(2)) * out(q) * f.K + (flutters ? 80 : 210) * q * q * f.K, turn: own(3) + (flutters ? 0.7 * Math.sin(q * 9) : 5 * own(4) * q), k: 1 - 0.25 * q, wide: flutters ? 1 : Math.max(0.2, Math.abs(Math.cos(q * 9 + i))), alpha: ends(q, 0.82) };
  };
}

// ---- what it leaves on him and about him --------------------------------------------------------------------------------

/** The inks of the crumbs that come off a thing as it strikes, and how many at a middling blow. */
const CRUMBS: Readonly<Record<string, readonly string[]>> = {
  crate: [PAINT.azure, DRAW.paper], barrel: [PAINT.azure, DRAW.steel], log: [PAINT.lemon, DRAW.paper], stool: [DRAW.iron, DRAW.steel], chip: [DRAW.steel, DRAW.paper], stone_head: [PAINT.bone, DRAW.steel], slag: [DRAW.lamp, DRAW.white],
  calf: [PAINT.pink, DRAW.steel], powder: [DRAW.lamp, PAINT.azure], rake: [DRAW.steel, DRAW.paper], clinker: [DRAW.lamp, DRAW.white], lump: [DRAW.lamp, DRAW.devil], horns: [PAINT.bone, DRAW.steel], door: [PAINT.azure, DRAW.white], sack: [PAINT.bone, DRAW.paper],
};
/** What is wet, by its ink. */
const WET: Readonly<Record<string, string>> = { pie: DRAW.devil, pot: DRAW.patch, bucket: DRAW.white, can: DRAW.white, milk: DRAW.white, bomb: PAINT.azure };
/** Hot irons, that leave their print; what rings, grinds or crackles, sparks; what goes off, a burst. */
const PRINTS: ReadonlySet<string> = new Set(["branding_iron", "foreleg"]);
const SPARKS: ReadonlySet<string> = new Set(["prod", "grindstone", "saw", "trip_hammer", "axle", "flywheel", "spikes"]);
const BURSTS: ReadonlySet<string> = new Set(["powder", "bomb", "buffalo"]);

/** A cloven hoof's print, `r` high. */
function print(pen: Pen, r: number, fill: string, line: number): void {
  for (const s of [-1, 1]) pen.poly([s * 0.1 * r, -r, s * 0.42 * r, -0.55 * r, s * 0.62 * r, 0.25 * r, s * 0.5 * r, 0.85 * r, s * 0.22 * r, r, s * 0.1 * r, 0.6 * r], fill, line);
}

export class Flies {
  readonly root = new Container();
  private readonly under = new Marks();
  private readonly rope = new Graphics();
  private readonly spare: Sprite[] = [];
  private readonly cuts = new Map<string, Cut>();
  private readonly asked = new Map<string, () => void>();
  private flights: { readonly f: Flight; readonly pieces: readonly Piece[]; readonly until: number }[] = [];
  private readonly count = new Map<FigureId, number>();
  private readonly came = new Map<FigureId, { readonly way: number; readonly above: boolean }>();
  private roped = false;
  private readonly marks: Marks;

  /** `marks`: where what it leaves is drawn, over it. */
  constructor(marks: Marks) {
    this.marks = marks;
    this.root.addChild(this.under.root, this.rope);
  }

  /** Asks for the pictures of these things; until one is in, `throws` says no. */
  readies(names: readonly string[]): void {
    for (const name of names) {
      const row = FLY_CUTS[name];
      const url = flyUrl(name);
      if (row === undefined || url === null || this.asked.has(name)) continue;
      this.asked.set(name, pictureOf(url, (source) => this.has(name, row, source), true));
    }
  }

  /** A thing's picture is in. */
  has(name: string, row: FlyCut, source: ImageSource): void {
    const part = ([x, y, w, h]: readonly number[]): Texture => new Texture({ source, frame: new Rectangle(x, y, w, h) });
    this.cuts.set(name, { row, whole: part(row.whole), bits: row.bits.map((b) => part(b.at)) });
  }

  /** Which way what struck him last came, radians, and whether from above; null for one nothing has been thrown at. */
  cameAt(who: FigureId): { readonly way: number; readonly above: boolean } | null {
    return this.came.get(who) ?? null;
  }

  /** Throws it; false where a picture of it is not in, and nothing is thrown. */
  throws(o: Throw): boolean {
    const names = partsOf(o.flung.thing);
    const cuts = names.map((n) => this.cuts.get(n));
    if (cuts.some((c) => c === undefined)) return false;
    const have = cuts as Cut[];
    const n = (this.count.get(o.by) ?? 0) + 1;
    this.count.set(o.by, n);
    const own = (salt: number): number => {
      // Two after each other lie on either side of the middle, each by an amount of its own.
      const u = 0.35 + 0.65 * hash01(`${o.by}.${o.flung.thing}.${n}`, salt);
      return (n + salt) % 2 === 0 ? u : -u;
    };
    const [a, b] = [o.from(), o.to()];
    const pace = Math.max(PACE, Math.min(1, (o.lands - o.starts) / CUE_MS));
    const f: Flight = { ...o, K: LARGE[o.size] * Math.max(LEAST, o.k), pace, off: o.lands + HELD[o.size] * pace, way: Math.atan2(b.y - a.y, b.x - a.x), side: a.x >= b.x ? 1 : -1, own: [own(1), own(2), own(3)] };
    const pieces = this.pieces(f, have, n);
    this.flights.push({ f, pieces, until: o.lands + 620 * pace });
    this.came.set(o.who, { way: f.way, above: o.flung.way === "drops" });
    this.leaves(f, have[0]?.row);
    return true;
  }

  private piece(tex: Texture, row: FlyCut, f: Flight, face: 1 | -1, lay: (t: number) => Lay | null, by: "hits" | "pivot" | "middle" = "hits", bit = false): Piece {
    const sprite = this.spare.pop() ?? new Sprite();
    sprite.texture = tex;
    const p = bit || by === "middle" ? [0, 0] : by === "pivot" ? row.pivot ?? [0, 0] : row.hits;
    const { width, height } = tex.frame;
    sprite.anchor.set(0.5 + p[0]! / width, 0.5 + p[1]! / height);
    sprite.visible = false;
    this.root.addChild(sprite);
    return { sprite, face, base: base(row, f), lay };
  }

  private pieces(f: Flight, cuts: readonly Cut[], nth: number): Piece[] {
    const { flung } = f;
    const first = cuts[0];
    if (first === undefined) return [];
    const { row, whole } = first;
    const k = base(row, f);
    // What has no front of its own is seen from its other side as often.
    const either = f.own[0] < 0 ? -1 : 1;
    const main = ((): Piece[] => {
      switch (flung.way) {
        case "butts": {
          const go = butts(f, row);
          return [this.piece(whole, row, f, go.face, go.lay)];
        }
        case "drops":
          return cuts.length === 2 && flung.goes === "back"
            ? cuts.map((c, i) => this.piece(c.whole, c.row, f, i === 0 ? 1 : -1, drops(f, (i - 0.5) * 66, i * 16 * f.pace)))
            : [this.piece(whole, row, f, TIPS[flung.thing] === undefined ? either : 1, drops(f, 0, 0))];
        case "swings":
          return [this.piece(whole, row, f, f.side, swings(f, row, k), "pivot")];
        case "slams": {
          const side = nth % 2 === 0 ? 1 : -1;
          return [this.piece(whole, row, f, side === 1 ? -1 : 1, slams(f, row, k, side), "pivot")];
        }
        case "flies":
          return [this.piece(whole, row, f, either, flies(f))];
        case "bites":
          return cuts.map((c, i) => {
            const go = bites(f, c.row, base(c.row, f), i === 1);
            return this.piece(c.whole, c.row, f, go.face, go.lay, "pivot");
          });
        case "presses":
          return [this.piece(whole, row, f, 1, presses(f))];
        case "darts": {
          const n = Math.max(1, (flung.n ?? 3) + (f.size === 0 ? -1 : f.size === 3 ? 2 : 0));
          return Array.from({ length: n }, (_, i) => this.piece(whole, row, f, 1, darts(f, row, i, n, flung.thing === "feather")));
        }
        case "passes": {
          const face = Math.cos(f.way) <= 0 ? 1 : -1;
          return [this.piece(whole, row, f, face, passes(f, face))];
        }
        case "loops":
          return [0.16, 0.36, 0.58, 0.8].map((u, i) => this.piece(whole, row, f, 1, (t) => {
            const r = noose(f, t);
            const p = r === null ? null : along(r.line, u);
            return p === null ? null : { x: p.x, y: p.y, turn: i * 0.7 + 0.2, k: 1 };
          }));
      }
    })();
    const later: Piece[] = [];
    if (flung.goes === "breaks") first.bits.forEach((tex, i) => later.push(this.piece(tex, row, f, 1, broken(f, row.bits[i]!.off, k, i, 0.13 * f.own[0]), "middle", true)));
    if (flung.thing === "safe") {
      const [, open, hat, note] = cuts as [Cut, Cut, Cut, Cut];
      later.push(
        this.piece(open.whole, open.row, f, 1, (t) => (t < f.off ? null : { ...bounced(f, gone(f, t, LEAVES.bounces), 0.1 * f.own[0], 0.35), y: f.to().y + (-60 * Math.sin(gone(f, t, LEAVES.bounces) * Math.PI) + 60 * gone(f, t, LEAVES.bounces)) * f.K }), "middle"),
        this.piece(hat.whole, hat.row, f, 1, falls(f, 1, true)),
        ...[2, 3, 4].map((i) => this.piece(note.whole, note.row, f, 1, falls(f, i, true))),
      );
    }
    if (flung.thing === "sack") later.push(...[2, 3].map((i) => this.piece(cuts[1]!.whole, cuts[1]!.row, f, 1, falls(f, i, true))));
    if (flung.thing === "pie") later.push(this.piece(cuts[1]!.whole, cuts[1]!.row, f, 1, falls(f, 2, true)));
    if (flung.thing === "flame") later.push(...[2, 3].map((i) => this.piece(cuts[1]!.whole, cuts[1]!.row, f, i === 2 ? 1 : -1, falls(f, i, false))));
    if (flung.thing === "calf") later.push(...[2, 3, 4, 5].map((i) => this.piece(cuts[1]!.whole, cuts[1]!.row, f, 1, falls(f, i, false))));
    return [...main, ...later];
  }

  /** The streaks behind it, and what stays on him and flies off him. */
  private leaves(f: Flight, row: FlyCut | undefined): void {
    const { marks, under } = this;
    const { thing, way } = f.flung;
    const { K, lands, size } = f;
    const line = Math.max(1.6, 3 * f.k);
    if (way !== "loops" && way !== "passes" && way !== "slams") {
      const down = way === "drops";
      const turn = down ? Math.PI / 2 : f.way;
      // They begin where the thing ends: behind a head comes its body, over a crate its lid.
      const [w, h] = [row?.whole[2] ?? 1, row?.whole[3] ?? 1];
      const behind = ((row?.reach ?? 0) * (way === "butts" ? 0.66 : (0.42 * h) / Math.max(w, h)));
      under.add(f.starts + 0.3 * (lands - f.starts), lands + 50 * f.pace, (pen, t) => {
        const [a, b] = [f.from(), f.to()];
        const u = near(f, t);
        const p = down ? Math.max(0, (u - 0.42) / 0.58) ** 2 : u ** 2;
        const [x, y] = down ? [b.x, mix(Math.min(a.y, b.y - 250 * K) - 26 * K, b.y, p)] : [mix(a.x, b.x, p), mix(a.y, b.y, p)];
        const long = Math.min(0.42 * Math.hypot(b.x - a.x, b.y - a.y), 170 * K) * p * (1 - over(t, lands, 50 * f.pace));
        if (long < 8) return;
        for (const [across, share, thick] of [[-0.3, 0.75, 4.4], [0.02, 1, 6.4], [0.33, 0.6, 3.8]] as const)
          pen.at(x - Math.cos(turn) * behind * K, y - Math.sin(turn) * behind * K, turn).poly([0, (across * 100 - thick) * K, 0, (across * 100 + thick) * K, -long * share, across * 100 * K], DRAW.white, line * 0.7);
      });
    }
    const inks = CRUMBS[thing];
    if (inks !== undefined) this.flings(f, 3 + 2 * size, (i, pen, u) => pen.poly(scrap(i, (8 + 2 * size) * (1 - 0.5 * u)), inks[i % 2]!, 2.4 * f.k));
    const wet = WET[thing];
    if (wet !== undefined) {
      this.flings(f, 5 + 2 * size, (i, pen, u) => pen.poly([-9, 0, -2, -5.5, 6, -5, 10, 0, 6, 5, -2, 5.5].map((v) => v * (1 + 0.3 * (i % 3)) * (1 - 0.6 * u)), wet, 2.4 * f.k));
      // What stays on him runs down him.
      marks.add(lands, lands + 380 * f.pace, (pen, t) => {
        const u = over(t, lands, 380 * f.pace);
        const b = f.to();
        const small = u < 0.8 ? 1 : (1 - u) / 0.2;
        for (const [x, r, runs] of [[-26, 12, 34], [2, 17, 58], [25, 10, 26]] as const) {
          const low = runs * out(u);
          pen.at(b.x + x * K, b.y + 6 * K, 0, K * small).poly([-r, -r * 0.7, -r * 0.3, -r * 1.1, r * 0.7, -r * 0.9, r, 0, r * 0.62, low * 0.6, r * 0.55, low + r * 0.4, 0, low + r * 0.95, -r * 0.55, low + r * 0.4, -r * 0.6, low * 0.5], wet, line);
        }
      });
    }
    if (PRINTS.has(thing))
      marks.add(f.off, f.off + 330 * f.pace, (pen, t) => {
        const u = over(t, f.off, 330 * f.pace);
        const b = f.to();
        pen.at(b.x, b.y, 0.16 * f.own[0], K * (u < 0.75 ? 1 : (1 - u) / 0.25));
        print(pen, 29, DRAW.lamp, line);
        if (u < 0.4) print(pen, 17, DRAW.white, 0);
      });
    if (SPARKS.has(thing)) rings(marks, lands, f.to, f.way + Math.PI, size, K);
    if (BURSTS.has(thing))
      marks.add(lands, lands + 150 * f.pace, (pen, t) => {
        const u = over(t, lands, 150 * f.pace);
        const b = f.to();
        const r = (58 + 34 * out(u)) * (u < 0.6 ? 1 : (1 - u) / 0.4);
        pen.at(b.x, b.y, 0.3 * f.own[0], K).poly(star(r, 0.55, 9), DRAW.lamp, line).poly(star(r * 0.62, 0.55, 9, 0.35), DRAW.white);
      });
    if (thing === "steam_hammer")
      marks.add(lands, lands + 240 * f.pace, (pen, t) => {
        const u = over(t, lands, 240 * f.pace);
        const b = f.to();
        for (const s of [-1, 1]) {
          const far = s * (40 + 46 * out(u));
          pen.at(b.x + far * K, b.y - 6 * K, 0, K).puff([[0, 0, 13 * (1 - u)], [s * 13, -6, 10 * (1 - u)], [s * 22, 3, 6.5 * (1 - u)]], DRAW.white, line);
        }
      });
    if (way === "bites" && thing === "punch") this.flings(f, 1, (_, pen, u) => pen.dot(0, 0, 8 * (1 - 0.4 * u), DRAW.paper, 2.4 * f.k));
  }

  /** `n` small things off him and away with the land. */
  private flings(f: Flight, n: number, draw: (i: number, pen: Pen, u: number) => void): void {
    const ms = 270 * f.pace;
    this.marks.add(f.lands, f.lands + ms, (pen, t) => {
      const u = over(t, f.lands, ms);
      const b = f.to();
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (n === 1 ? 0.6 : (i / (n - 1) - 0.5) * 3.9 + 0.25) + 0.2 * f.own[i % 3]!;
        const far = (26 + (66 + 46 * hash01(f.by, i)) * out(u)) * f.K;
        draw(i, pen.at(b.x + Math.cos(a) * far + 26 * u * f.K, b.y + Math.sin(a) * far + 96 * u * u * f.K, a + 6 * u, f.K), u);
      }
    });
  }

  draw(t: number, moving: boolean): void {
    if (this.roped) this.rope.clear();
    this.roped = false;
    if (!moving) this.clear();
    this.under.draw(t, moving);
    this.flights = this.flights.filter(({ f, pieces, until }) => {
      if (t >= until) {
        for (const p of pieces) this.drop(p.sprite);
        return false;
      }
      for (const { sprite, face, base: b, lay } of pieces) {
        const l = t < f.starts ? null : lay(t);
        sprite.visible = l !== null && (l.alpha ?? 1) > 0;
        if (l === null) continue;
        sprite.position.set(l.x, l.y);
        sprite.rotation = l.turn;
        sprite.scale.set(b * l.k * (l.wide ?? 1) * face, b * l.k * (l.tall ?? 1));
        sprite.alpha = l.alpha ?? 1;
      }
      if (f.flung.way === "loops" && t >= f.starts) this.ropes(f, t);
      return true;
    });
  }

  private ropes(f: Flight, t: number): void {
    const r = noose(f, t);
    if (r === null) return;
    this.roped = true;
    const wide = 6 * Math.max(LEAST, f.k);
    for (const [ink, w] of [[DRAW.steel, wide + 10 * f.k], [DRAW.line, wide + 5.4 * f.k], [f.ink ?? DRAW.hide, wide]] as const)
      for (const points of [r.line, r.ring]) this.rope.poly(points, false).stroke({ color: ink, width: w, cap: "round", join: "round" });
  }

  private drop(s: Sprite): void {
    s.visible = false;
    s.removeFromParent();
    this.spare.push(s);
  }

  clear(): void {
    for (const { pieces } of this.flights) for (const p of pieces) this.drop(p.sprite);
    this.flights = [];
    this.under.clear();
    this.rope.clear();
  }

  destroy(): void {
    this.clear();
    for (const s of this.spare) s.destroy();
    for (const c of this.cuts.values()) for (const tex of [c.whole, ...c.bits]) tex.destroy();
    for (const stop of this.asked.values()) stop();
    this.root.destroy({ children: true });
  }
}

/** Px of the page to one of its written picture, at its largest. */
const base = (row: FlyCut, f: { readonly K: number }): number => (row.reach * f.K) / Math.max(row.whole[2]!, row.whole[3]!);

/** The noose and its rope: open over him, down round him, pulled tight with a jerk, and home. */
function noose(f: Flight, t: number): { readonly line: number[]; readonly ring: number[] } | null {
  const [a, b] = [f.from(), f.to()];
  const far = Math.hypot(b.x - a.x, b.y - a.y);
  const back = over(t, f.off + 50 * f.pace, LEAVES.back * f.pace);
  if (back === 1) return null;
  const u = near(f, t);
  const p = t < f.lands ? u ** 1.3 : 1 - 0.75 * smooth(back);
  const high = t < f.lands ? 0.2 * far * 4 * u * (1 - u) : 0;
  const shut = smooth(over(t, f.lands - 0.18 * (f.lands - f.starts), 0.4 * (f.lands - f.starts)));
  const jerk = t < f.lands ? 0 : Math.sin(over(t, f.lands, 90 * f.pace) * Math.PI);
  const at = { x: mix(a.x, b.x, p) + 10 * jerk * f.side * f.K, y: mix(a.y, b.y, p) - high - 7 * jerk * f.K };
  const r = mix(74, 40, shut) * f.K * (t < f.lands ? mix(0.5, 1, u) : 1 - 0.6 * back);
  const tilt = 0.22 * f.own[0];
  const ring: number[] = [];
  const spot = (w: number): Point => {
    const [x, y] = [r * Math.cos(w), r * 0.46 * Math.sin(w)];
    return { x: at.x + x * Math.cos(tilt) - y * Math.sin(tilt), y: at.y + x * Math.sin(tilt) + y * Math.cos(tilt) };
  };
  for (let i = 0; i <= 28; i++) {
    const s = spot((i / 28) * Math.PI * 2);
    ring.push(s.x, s.y);
  }
  const end = spot(Math.atan2(a.y - at.y, a.x - at.x));
  const hangs = (t < f.lands ? 0.13 * (1 - u) : 0.16 * back) * far;
  const swing = t < f.lands ? 0.05 * far * f.own[1] * Math.sin(u * Math.PI * 2) : 0;
  const line: number[] = [];
  for (let i = 0; i <= 16; i++) {
    const v = i / 16;
    line.push(mix(a.x, end.x, v) + 4 * swing * v * (1 - v), mix(a.y, end.y, v) + 4 * hangs * v * (1 - v));
  }
  return { line, ring };
}

/** The point so far along a line of corners. */
function along(line: readonly number[], u: number): Point {
  const n = line.length / 2 - 1;
  const i = Math.min(n - 1, Math.floor(u * n));
  const v = u * n - i;
  return { x: mix(line[2 * i]!, line[2 * i + 2]!, v), y: mix(line[2 * i + 1]!, line[2 * i + 3]!, v) };
}
