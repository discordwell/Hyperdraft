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
import type { Broken } from "./broken.ts";
import type { Point } from "./marks.ts";
import { Marks, Pen, out, over, scrap, star } from "./marks.ts";
import { rings } from "./shots.ts";

/** How large a thing is by its blow's size, of its `reach`; and how long it is on him, ms at Normal. */
const LARGE = [0.8, 1, 1.3, 1.65] as const;
const HELD = [36, 46, 58, 72] as const;
/** The least it is drawn of its size on a page, however long the train and however small the engine that pulls it. */
const LEAST = 0.8;
/** How large it is drawn, 1 on a page of a desk: smaller on a small one, as its foes are, and before a long train; `train`, how large that is drawn, of its largest. */
export function largeOn(page: { readonly wide: number; readonly high: number }, train: number): number {
  const of = Math.min(1, page.wide / 1440, page.high / 900) ** 0.8;
  return of * Math.max(LEAST, Math.min(1, train / of));
}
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
const SWINGS: Readonly<Record<string, readonly [rest: number, arc: number]>> = { trip_hammer: [0.06, 1.7], rake: [0.12, 1.6], shovel: [-1.42, 2], pan: [0.1, 1.8], crane_arm: [-0.05, 1.25] };
/** Jaws: how far each is turned from its painting when they are wide open, and shut. */
const JAWS: Readonly<Record<string, { readonly open: number; readonly shut: number }>> = { punch: { open: 0.3, shut: -0.04 } };
/** What tips over on its way down, head first: how far it is turned from its painting as it strikes. */
const TIPS: Readonly<Record<string, number>> = { blue_cow: -0.8 };
/** What does not stand up as it falls, but turns: whole turns on its way down. */
const TURNS: Readonly<Record<string, number>> = { saw: 1.4, flywheel: 0.9, grindstone: 2.2 };

/** A flat round thing is painted from its edge; turning in the air it shows its face, drawn this many times as tall. */
const FACES: Readonly<Record<string, number>> = { chip: 2.3 };
/** What drops goes up over him first, for this share of its way. */
const RISES = 0.42;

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
  /** How large it is drawn (`largeOn`). */
  readonly k: number;
  /** The ink of a lasso: its card's paint. */
  readonly ink?: string;
  /** What is hurled, where that is a carriage of the train. */
  readonly carriage?: Hurled;
}

/** A carriage of the train as something to throw: its painting and what it breaks into (rail/broken.ts), and how long it stands on its rail, px of the page. */
export interface Hurled {
  readonly texture: Texture;
  readonly breaks: Broken;
  readonly long: number;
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

/** Painted with its front to the left or the right, as a head is; else to the top or the foot of its picture. */
const isSideways = (cut: FlyCut): boolean => (cut.front ?? 180) % 180 === 0;

/** Front first. */
function butts(f: Flight, cut: FlyCut): { readonly face: 1 | -1; readonly lay: (t: number) => Lay | null } {
  const painted = cut.front ?? 180;
  const sideways = isSideways(cut);
  const face = !sideways ? 1 : (painted === 180) === Math.cos(f.way) <= 0 ? 1 : -1;
  const front = rad(face === 1 ? painted : 180 - painted);
  const full = wrap(f.way - front);
  const turn = (sideways ? clamp(full, TILT) : full) + 0.17 * f.own[0];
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
        // One comes over high, the next one low.
        const bow = 46 * f.own[2] * f.K * 4 * p * (1 - p);
        return { x: mix(a.x, bx, p) - cy * bow, y: mix(a.y, by, p) + cx * bow, turn: turn * mix(0.55, 1, u), k: mix(FAR, 1, p) };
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

/** Up over him before he knows, and down. */
function drops(f: Flight): (t: number) => Lay | null {
  const tips = TIPS[f.flung.thing] ?? 0;
  const lean = tips + 0.13 * f.own[0];
  const spins = (TURNS[f.flung.thing] ?? 0) * Math.PI * 2;
  const heavy = f.size >= 2 ? 1 : 0.8;
  return (t) => {
    const [a, b] = [f.from(), f.to()];
    const bx = b.x + 12 * f.own[1] * f.K;
    const top = Math.min(a.y, b.y - 250 * f.K) - 26 * f.K;
    if (t < f.lands) {
      const u = near(f, t);
      const y = u < RISES ? mix(a.y, top, out(u / RISES)) : mix(top, b.y, ((u - RISES) / (1 - RISES)) ** 2);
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
  const face = FACES[f.flung.thing] ?? 1;
  return (t) => {
    const tall = mix(1, face, Math.abs(Math.sin((t - f.starts) / 34 + i)));
    const [a, b] = [f.from(), f.to()];
    const [nx, ny] = [-Math.sin(f.way), Math.cos(f.way)];
    const [ex, ey] = [b.x + (nx * wide + 10 * own(2)) * f.K, b.y + (ny * wide + 12 * own(3)) * f.K];
    const u = over(t, f.starts + late, f.lands - f.starts - late);
    if (t < f.lands) {
      const p = u ** 1.7;
      return { x: mix(a.x + nx * wide * 0.35 * f.K, ex, p), y: mix(a.y + ny * wide * 0.35 * f.K, ey, p), turn: flat ? (0.2 + 0.25 * own(4)) * f.side - 5 * f.side * (1 - u) : points + 0.12 * own(4), k: mix(FAR, 1, p), tall };
    }
    if (sticks) {
      // Stuck in him a moment, shaking, and they fall.
      const q = over(t, f.lands + 150 * f.pace, 170 * f.pace);
      const shakes = 0.16 * Math.sin((t - f.lands) / 7) * (1 - over(t, f.lands, 110));
      return { x: ex - Math.cos(f.way) * 16 * f.K, y: ey - Math.sin(f.way) * 16 * f.K + 95 * q * q * f.K, turn: points + 0.12 * own(4) + shakes + 0.9 * own(5) * q, k: 1 - 0.3 * q, alpha: ends(q) };
    }
    if (f.flung.goes === "spreads") {
      // A flame stands up on him where it struck, licks, and burns down.
      const q = over(t, f.lands + 20 * f.pace, 260 * f.pace);
      return { x: ex, y: ey - 20 * q * f.K, turn: wrap(points) * (1 - smooth(Math.min(1, 2.4 * q))) + 0.14 * Math.sin(t / 19 + i), k: 1.12 - 0.5 * q, wide: 1 + 0.12 * Math.sin(t / 15 + 2 * i), tall: 1 + 0.16 * Math.sin(t / 17 + i), alpha: ends(q, 0.8) };
    }
    const q = over(t, f.lands + 14 * f.pace, 230 * f.pace);
    return { x: ex + (70 + 90 * hash01(f.by, i + 3)) * q * f.K, y: ey + (-150 - 70 * own(6)) * q * f.K + 260 * q * q * f.K, turn: points + (4 + 3 * own(5)) * q, k: 1 - 0.45 * q, tall, alpha: ends(q, 0.8) };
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

/** A jet of fire: its tail stays at the mouth it comes out of while its nose goes to him, and then goes into him after it. */
function roars(f: Flight, cut: FlyCut, base: number): (t: number) => Lay | null {
  const long = Math.abs(cut.hits[0]! - (cut.pivot?.[0] ?? 0)) * base;
  return (t) => {
    const [a, b] = [f.from(), f.to()];
    const way = Math.atan2(b.y - a.y, b.x - a.x), far = Math.hypot(b.x - a.x, b.y - a.y) + 16 * f.K;
    const u = near(f, t), q = gone(f, t, LEAVES.spreads);
    const [tail, nose] = [q ** 1.4, t < f.lands ? u ** 1.4 : 1];
    if (nose - tail < 0.03) return null;
    // It licks, as fire does.
    const licks = 1 + 0.08 * Math.sin(t / 11) + 0.05 * Math.sin(t / 5.3);
    return { x: a.x + Math.cos(way) * far * tail, y: a.y + Math.sin(way) * far * tail, turn: f.side === 1 ? way - Math.PI : way, k: 1, wide: ((nose - tail) * far) / long, tall: mix(0.5, 1, u) * licks * (1 + 0.14 * pressed(f, t)) * (1 - 0.35 * q), alpha: ends(q, 0.85) };
  };
}

/** How a carriage is turned as it comes down on him: the end it goes first with is down. */
const tipped = (f: Flight): number => -f.side * (0.62 + 0.12 * f.own[0]);
/** A carriage, off its rail as large as it stood there, over, and down on him end first. */
function hurls(f: Flight, stood: number): (t: number) => Lay | null {
  const last = tipped(f);
  return (t) => {
    const b = f.to();
    if (t >= f.off) return null;
    if (t >= f.lands) return { x: b.x, y: b.y + 10 * f.K * (1 - pressed(f, t)), turn: last, k: 1, wide: 1 - 0.1 * pressed(f, t), tall: 1 + 0.05 * pressed(f, t) };
    const a = f.from(), u = near(f, t), p = u ** 1.5;
    const high = Math.max(130, 90 + 0.12 * Math.abs(b.x - a.x)) * f.K * 4 * p * (1 - p);
    return { x: mix(a.x, b.x, p), y: mix(a.y, b.y, p) - high, turn: last * smooth(u), k: mix(stood, 1, p) };
  };
}

/** One piece of what broke on him, off to its own side and down. */
function broken(f: Flight, off: readonly number[], base: number, i: number, turn: number): (t: number) => Lay | null {
  const [px, py] = [off[0]! * base, off[1]! * base];
  const [ox, oy] = [px * Math.cos(turn) - py * Math.sin(turn), px * Math.sin(turn) + py * Math.cos(turn)];
  return (t) => {
    if (t < f.off) return null;
    const q = gone(f, t, LEAVES.breaks);
    if (q === 1) return null;
    const b = f.to();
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
  blast: [DRAW.lamp, PAINT.azure], stove_flame: [PAINT.azure, DRAW.white], ash: [DRAW.lamp, DRAW.iron], carriage: [DRAW.wash, DRAW.steel],
};
/** What a gush of ash is made of: puffs, lumps of clinker, flakes. */
const ASHES = { puffs: 30, lumps: 7, flakes: 12 } as const;
/** What is wet, by its ink. */
const WET: Readonly<Record<string, string>> = { pie: DRAW.devil, pot: DRAW.patch, bucket: DRAW.white, can: DRAW.white, milk: DRAW.white };
/** Hot irons, that leave their print; what rings, grinds or crackles, sparks; what goes off, a burst. */
const PRINTS: ReadonlySet<string> = new Set(["branding_iron", "foreleg"]);
const SPARKS: ReadonlySet<string> = new Set(["prod", "grindstone", "saw", "trip_hammer", "axle", "flywheel", "spikes", "crane_arm"]);
const BURSTS: ReadonlySet<string> = new Set(["powder", "fire_door", "buffalo", "blast"]);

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

  /** Whether what strikes him at `t` comes down on him. */
  fromAbove(who: FigureId, t: number): boolean {
    return this.flights.some(({ f }) => f.who === who && (f.flung.way === "drops" || f.flung.way === "hurls") && Math.abs(t - f.lands) < 40);
  }

  /** Throws it; false where a picture of it is not in, and nothing is thrown. */
  throws(o: Throw): boolean {
    const names = partsOf(o.flung.thing);
    const cuts = o.flung.way === "hurls" ? [o.carriage === undefined ? undefined : cutOf(o.carriage)] : names.map((n) => this.cuts.get(n));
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
    const f: Flight = { ...o, K: LARGE[o.size] * o.k, pace, off: o.lands + HELD[o.size] * pace, way: Math.atan2(b.y - a.y, b.x - a.x), side: a.x >= b.x ? 1 : -1, own: [own(1), own(2), own(3)] };
    const pieces = this.pieces(f, have, n);
    this.flights.push({ f, pieces, until: o.lands + 620 * pace });
    this.leaves(f, have[0]?.row, pieces);
    return true;
  }

  /** `bit`: it is a piece of it, so many px of its picture to one of the whole's. */
  private piece(tex: Texture, row: FlyCut, f: Flight, face: 1 | -1, lay: (t: number) => Lay | null, by: "hits" | "pivot" | "middle" = "hits", bit = 0): Piece {
    const sprite = this.spare.pop() ?? new Sprite();
    sprite.texture = tex;
    const p = bit > 0 || by === "middle" ? [0, 0] : by === "pivot" ? row.pivot ?? [0, 0] : row.hits;
    const { width, height } = tex.frame;
    sprite.anchor.set(0.5 + p[0]! / width, 0.5 + p[1]! / height);
    sprite.visible = false;
    this.root.addChild(sprite);
    return { sprite, face, base: base(row, f) / (bit || 1), lay };
  }

  private pieces(f: Flight, cuts: readonly Cut[], nth: number): Piece[] {
    const { flung } = f;
    if (flung.way === "pours" || flung.way === "showers") return [];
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
          return [this.piece(whole, row, f, TIPS[flung.thing] === undefined ? either : 1, drops(f))];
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
        case "roars":
          return [this.piece(whole, row, f, f.side, roars(f, row, k), "pivot")];
        case "hurls":
          return [this.piece(whole, row, f, 1, hurls(f, (f.carriage?.long ?? 0) / (row.whole[2]! * k)))];
        case "loops":
          return [0.16, 0.36, 0.58, 0.8].map((u, i) => this.piece(whole, row, f, 1, (t) => {
            const r = lasso(f, t);
            const p = r === null ? null : along(r.line, u);
            return p === null ? null : { x: p.x, y: p.y, turn: i * 0.7 + 0.2, k: 1 };
          }));
      }
    })();
    const later: Piece[] = [];
    if (flung.goes === "breaks") first.bits.forEach((tex, i) => later.push(this.piece(tex, row, f, 1, broken(f, row.bits[i]!.off, k, i, flung.way === "hurls" ? tipped(f) : 0.13 * f.own[0]), "middle", f.carriage?.breaks.k ?? 1)));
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
  private leaves(f: Flight, row: FlyCut | undefined, pieces: readonly Piece[]): void {
    const { marks } = this;
    const { thing, way } = f.flung;
    const { K, lands, size } = f;
    const line = Math.max(1.6, 3 * f.k);
    if (way === "darts") for (const p of pieces) this.streaks(f, [DART], p.lay, 0.4 * (row?.reach ?? 0) * K);
    else if (row !== undefined && way !== "loops" && way !== "pours" && way !== "passes" && way !== "slams" && way !== "roars" && pieces[0] !== undefined) {
      const { base: k, face, lay } = pieces[0];
      // What swings is watched at its head, and the streaks go round with it.
      const [vx, vy] = way === "swings" ? [(row.hits[0]! - (row.pivot?.[0] ?? 0)) * k * face, (row.hits[1]! - (row.pivot?.[1] ?? 0)) * k] : [0, 0];
      // They begin where the thing ends: behind a head comes its body, over a crate its lid.
      const [w, h] = [row.whole[2]!, row.whole[3]!];
      const deep = (way === "butts" && isSideways(row) ? w : h) / Math.max(w, h);
      const behind = row.reach * (way === "butts" ? 0.66 * deep : way === "swings" ? 0.3 : 0.42 * deep) * K;
      this.streaks(f, STREAKS, (t) => {
        const l = lay(t);
        return l === null ? null : { x: l.x + (vx * Math.cos(l.turn) - vy * Math.sin(l.turn)) * l.k, y: l.y + (vx * Math.sin(l.turn) + vy * Math.cos(l.turn)) * l.k };
      }, behind);
    }
    if (way === "showers") this.showers(f);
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
    if (thing === "ash")
      // It goes up round him in a cloud.
      marks.add(lands, lands + 300 * f.pace, (pen, t) => {
        const u = over(t, lands, 300 * f.pace), b = f.to();
        const rounds = Array.from({ length: 11 }, (_, i) => {
          const [a, far] = [2.4 * i, (12 + (28 + 16 * hash01(f.by, i + 31)) * out(u)) * K];
          return [b.x + Math.cos(a) * far, b.y + (Math.sin(a) * far - 34 * u * K) * 0.8, (18 + 7 * hash01(f.by, i + 37)) * (1 - u ** 3) * K] as const;
        });
        pen.at(0, 0).puff(rounds, DRAW.soot, line);
        for (const [x, y, r] of rounds) pen.dot(x, y - 0.24 * r, 0.88 * r, DRAW.wash);
      });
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

  /** Streaks along the way a thing came, from `behind` px after it: longer the faster it is, and into it as it strikes. */
  private streaks(f: Flight, lines: readonly Streak[], spot: (t: number) => Point | null, behind: number): void {
    // What drops goes up first; only its way down is streaked.
    const since = f.flung.way === "drops" ? mix(f.starts, f.lands, RISES) : f.starts;
    this.under.add(mix(f.starts, f.lands, 0.3), f.lands + 50 * f.pace, (pen, t) => {
      const { back, far } = trail(spot, Math.min(t, f.lands - 0.01), since);
      const long = Math.min(far - behind, 165 * f.K * over(t, since, f.lands - since) ** 2 * (1 - over(t, f.lands, 50 * f.pace)));
      if (long < 8) return;
      for (const [across, share, thick] of lines) {
        const [one, other] = [[] as number[], [] as number[]];
        for (let i = 0; i <= 8; i++) {
          const p = back(behind + (i / 8) * long * share);
          if (p === null) break;
          const [mid, wide] = [across * 100 * f.K, thick * f.K * (1 - i / 8)];
          one.push(p.x + p.nx * (mid + wide), p.y + p.ny * (mid + wide));
          other.unshift(p.x + p.nx * (mid - wide), p.y + p.ny * (mid - wide));
        }
        if (one.length > 2) pen.at(0, 0).poly([...one, ...other], DRAW.white, Math.max(1.2, 2.1 * f.k));
      }
    });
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
      if (f.flung.way === "pours" && t >= f.starts) this.pours(f, t);
      return true;
    });
  }

  private ropes(f: Flight, t: number): void {
    const r = lasso(f, t);
    if (r === null) return;
    this.roped = true;
    const wide = Math.max(3, 6 * f.k);
    for (const [ink, w] of [[DRAW.steel, wide + 10 * f.k], [DRAW.line, wide + 5.4 * f.k], [f.ink ?? DRAW.hide, wide]] as const)
      for (const points of [r.line, r.ring]) this.rope.poly(points, false).stroke({ color: ink, width: w, cap: "round", join: "round" });
    this.rope.circle(r.knot.x, r.knot.y, wide + 2.7 * f.k).fill({ color: DRAW.line }).circle(r.knot.x, r.knot.y, wide).fill({ color: f.ink ?? DRAW.hide });
  }

  /** A gush over the land from her side to him: thick at its head, thin at its tail, which comes after it into him. */
  private pours(f: Flight, t: number): void {
    const [a, b] = [f.from(), f.to()];
    const head = near(f, t) ** 1.5;
    const tail = t < f.lands ? Math.max(0, head - 0.62) : mix(0.38, 1, over(t, f.lands, LEAVES.spreads * f.pace) ** 1.4);
    if (head - tail < 0.02) return;
    this.roped = true;
    const high = (62 + 18 * f.own[1]) * f.K;
    const spot = (u: number): Point => ({ x: mix(a.x, b.x, u), y: mix(a.y, b.y, u) - high * 4 * u * (1 - u) });
    if (f.flung.thing === "ash") return this.ashes(f, t, (s) => spot(mix(tail, head, s)), head - tail);
    const edge = (side: 1 | -1, share: number): number[] => Array.from({ length: 13 }, (_, i) => {
      const s = i / 12;
      const u = mix(tail, head, s), [p, q] = [spot(u), spot(u + 0.01)];
      const way = Math.atan2(q.y - p.y, q.x - p.x) + (Math.PI / 2) * side;
      // It swells and thins on its way, as what is poured does.
      const wide = share * f.K * (3 + 21 * s ** 0.8 + 3.4 * Math.sin(s * 9 + t / 22 + side)) * (s === 1 ? 0.55 : 1);
      return [p.x + Math.cos(way) * wide, p.y + Math.sin(way) * wide] as const;
    }).flat();
    const back = (line: readonly number[]): number[] => Array.from({ length: line.length / 2 }, (_, i) => [line[line.length - 2 - 2 * i]!, line[line.length - 1 - 2 * i]!]).flat();
    const nose = spot(Math.min(1.04, head + 0.04));
    const shape = [...edge(1, 1), nose.x, nose.y, ...back(edge(-1, 1))];
    const line = Math.max(2.6, 5.4 * f.k);
    this.rope.poly(shape, true).stroke({ color: DRAW.steel, width: line + 6 * f.k, join: "round" }).poly(shape, true).fill({ color: DRAW.white }).stroke({ color: DRAW.line, width: line, join: "round" });
    this.rope.poly([...edge(1, 0.72), ...back(edge(1, 0.42))], true).fill({ color: DRAW.steel });
  }

  /** A gush of ash: small grey puffs rolling over each other, more and more toward its head, with lumps of clinker tumbling in it and flakes adrift behind. `spot`: along it from its tail to its head; `share`: how much of the way it covers. */
  private ashes(f: Flight, t: number, spot: (s: number) => Point, share: number): void {
    const pen = new Pen(this.rope);
    const thick = Math.min(1, 0.45 + share);
    const own = (i: number, salt: number): number => hash01(`${f.by}.${i}`, salt);
    const wide = (s: number): number => (6 + 37 * s ** 0.85) * thick;
    /** So far along it and so far across, 1 at its edge. */
    const at = (s: number, across: number): Point => {
      const [p, q] = [spot(s - 0.02), spot(s + 0.02)];
      const far = Math.max(0.01, Math.hypot(q.x - p.x, q.y - p.y));
      const [x, y] = [(p.x + q.x) / 2, (p.y + q.y) / 2];
      return { x: x - ((q.y - p.y) / far) * across * wide(s) * f.K, y: y + ((q.x - p.x) / far) * across * wide(s) * f.K };
    };
    const { puffs, lumps, flakes } = ASHES;
    const clouds = Array.from({ length: puffs }, (_, i) => {
      const s = (i + own(i, 5)) / puffs, r = wide(s) * (0.34 + 0.3 * own(i, 6)) * f.K;
      const p = at(s, (i % 3 === 1 ? 0.15 : 0.72) * Math.sin(t / 70 + 2.4 * i));
      return [p.x, p.y, r] as const;
    });
    for (let i = 0; i < flakes; i++) {
      const s = 0.9 * own(i, 11), p = at(s, (i % 2 === 0 ? 1 : -1) * (1.15 + 0.8 * own(i, 12)));
      pen.at(p.x, p.y, t / 80 + i, f.K * thick).poly([-5, 0, -1, -2.6, 5, -1, 3, 2.2, -2, 2.6], DRAW.paper, 1.6 * f.k);
    }
    pen.at(0, 0).puff(clouds, DRAW.soot, Math.max(2.2, 4 * f.k));
    // One grey mass lit from above, dark under each roll of it.
    for (const [x, y, r] of clouds) pen.dot(x, y - 0.24 * r, 0.88 * r, DRAW.wash);
    for (const [i, [x, y, r]] of clouds.entries()) if (i % 3 === 0) pen.dot(x + 0.1 * r, y + 0.1 * r, 0.5 * r, DRAW.soot).dot(x + 0.04 * r, y - 0.1 * r, 0.5 * r, DRAW.wash);
    for (let i = 0; i < lumps; i++) {
      const s = 1.02 - (0.8 * i) / lumps, p = at(s, 0.95 * Math.sin(2.1 * i + 0.6)), r = (8 + 9 * s * own(i, 13)) * thick;
      pen.at(p.x, p.y, t / 55 + i, f.K).poly([-1, -0.3, -0.4, -0.95, 0.5, -0.85, 1, -0.1, 0.7, 0.75, -0.3, 0.95, -0.95, 0.45].map((v) => v * r), DRAW.ironDeep, 2.4 * f.k);
      pen.poly([-0.75, -0.1, -0.1, -0.35, 0.05, 0.1, 0.7, -0.2, 0.1, 0.42, -0.12, -0.02].map((v) => v * r), DRAW.lamp);
    }
  }

  /** Sparks: they fly up from the train in a sheaf, over him, and rain down on him one after another, each with its tail, and go out where they strike. */
  private showers(f: Flight): void {
    const n = 7 + 2 * f.size;
    for (let i = 0; i < n; i++) {
      const own = (salt: number): number => 2 * hash01(`${f.by}.${f.who}.${i}`, salt) - 1;
      const lands = f.lands + (i / (n - 1)) * 110 * f.pace, starts = f.starts + 14 * f.pace * (i % 3);
      const [dx, dy] = [(((i * 5) % n) / (n - 1) - 0.5) * 118 + 8 * own(1), i === 0 ? 0 : 26 * own(2)];
      const high = 225 + 50 * own(3), r = 9.4 + 2.6 * own(4);
      const spot = (u: number): Point => {
        const [a, b] = [f.from(), f.to()];
        return { x: mix(a.x, b.x + dx * f.K, u), y: mix(a.y, b.y + dy * f.K, u) - high * f.K * 4 * u * (1 - u) };
      };
      this.under.add(starts, lands + 90 * f.pace, (pen, t) => {
        if (t >= lands) {
          const q = over(t, lands, 90 * f.pace), at = spot(1);
          pen.at(at.x, at.y, own(5), f.K * (1 - 0.7 * q)).poly(star(2.7 * r, 0.42, 6), DRAW.lamp, 2.2 * f.k).poly(star(1.3 * r, 0.42, 6), DRAW.white);
          return;
        }
        const u = over(t, starts, lands - starts) ** 1.15, back = Math.max(0, u - 0.2);
        const [one, other] = [[] as number[], [] as number[]];
        for (let j = 0; j <= 6; j++) {
          const p = spot(mix(u, back, j / 6)), q = spot(mix(u, back, j / 6) + 0.01);
          const across = Math.atan2(q.y - p.y, q.x - p.x) + Math.PI / 2, wide = 0.72 * r * f.K * (1 - j / 6);
          one.push(p.x + Math.cos(across) * wide, p.y + Math.sin(across) * wide);
          other.unshift(p.x - Math.cos(across) * wide, p.y - Math.sin(across) * wide);
        }
        const head = spot(u);
        pen.at(0, 0).poly([...one, ...other], DRAW.lamp, 2.2 * f.k);
        pen.at(head.x, head.y, 0, f.K).dot(0, 0, r, DRAW.lamp, 2.2 * f.k).dot(-0.15 * r, -0.15 * r, 0.52 * r, DRAW.white);
      });
    }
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

/** A streak: how far to the side of the middle, how long of the longest, how thick at its head. */
type Streak = readonly [across: number, share: number, thick: number];
const STREAKS: readonly Streak[] = [[-0.3, 0.75, 4.4], [0.02, 1, 6.4], [0.33, 0.6, 3.8]];
/** The one behind each of a handful. */
const DART: Streak = [0, 0.8, 4.6];

/** The way it has come, looked back along from `t`: how `far` that is, and the place so many px behind it with which way is across there. */
function trail(spot: (t: number) => Point | null, t: number, since: number): { readonly far: number; readonly back: (px: number) => (Point & { readonly nx: number; readonly ny: number }) | null } {
  const legs: { readonly from: Point; readonly to: Point; readonly at: number; readonly long: number }[] = [];
  let [last, at] = [spot(t), 0];
  for (let i = 1; i <= 24 && last !== null; i++) {
    const p = spot(mix(t, since, i / 24));
    if (p === null) break;
    const long = Math.hypot(p.x - last.x, p.y - last.y);
    if (long === 0) continue;
    legs.push({ from: last, to: p, at, long });
    at += long;
    last = p;
  }
  const back = (px: number): (Point & { readonly nx: number; readonly ny: number }) | null => {
    const leg = legs.find((l) => px <= l.at + l.long) ?? legs[legs.length - 1];
    if (leg === undefined) return null;
    const u = (px - leg.at) / leg.long;
    return { x: mix(leg.from.x, leg.to.x, u), y: mix(leg.from.y, leg.to.y, u), nx: (leg.from.y - leg.to.y) / leg.long, ny: (leg.to.x - leg.from.x) / leg.long };
  };
  return { far: at, back };
}

/** A carriage as a thing to throw: whole, and then the pieces of its load with what is left of it under them. */
function cutOf({ texture, breaks: { wreck, pieces } }: Hurled): Cut {
  const all = [wreck, ...pieces];
  return { row: { whole: [0, 0, wreck.w, wreck.h], bits: all.map((p) => ({ at: [0, 0, p.w, p.h], off: [p.x - wreck.w / 2, p.y - wreck.h / 2] })), reach: CARRIAGE, front: null, hits: [0, 0], pivot: null }, whole: texture, bits: all.map((p) => p.texture) };
}
/** How long a carriage is as it comes down on him, px at a blow of the middle size. */
const CARRIAGE = 235;

/** Px of the page to one of its written picture, at its largest. */
const base = (row: FlyCut, f: { readonly K: number }): number => (row.reach * f.K) / Math.max(row.whole[2]!, row.whole[3]!);

/** How large a lasso's loop is open, and pulled tight round him, px at a blow of the middle size; and how high it lies, as a share of its width. */
const LOOP = { open: 82, shut: 40, flat: 0.28 } as const;
/** It is over his head by this share of its way, so many px over where it closes. */
const OVERHEAD = { at: 0.7, by: 96 } as const;

/**
 * The lasso and its rope at `t`, and where its knot is (flung.ts `loops` says what it must be). It leaves as wide as it is
 * over him, comes down level round his middle, and only there it shuts; what of it is behind him then is not drawn.
 */
function lasso(f: Pick<Flight, "from" | "to" | "starts" | "lands" | "off" | "pace" | "K" | "side" | "own">, t: number): { readonly line: number[]; readonly ring: number[]; readonly knot: Point } | null {
  const [a, b] = [f.from(), f.to()];
  const far = Math.hypot(b.x - a.x, b.y - a.y);
  const back = over(t, f.off + 50 * f.pace, LEAVES.back * f.pace);
  if (back === 1) return null;
  const u = over(t, f.starts, f.lands - f.starts);
  const goes = over(u, 0, OVERHEAD.at), down = over(u, OVERHEAD.at, 1 - OVERHEAD.at);
  const top = b.y - OVERHEAD.by * f.K;
  const shut = smooth(over(t, f.lands - 0.05 * (f.lands - f.starts), 46 * f.pace));
  const jerk = t < f.lands ? 0 : Math.sin(over(t, f.lands, 90 * f.pace) * Math.PI);
  const home = 0.75 * smooth(back);
  const at =
    t < f.lands
      ? { x: mix(a.x, b.x, goes ** 1.15), y: down > 0 ? mix(top, b.y, down ** 1.5) : mix(a.y, top, goes) - 0.1 * far * 4 * goes * (1 - goes) }
      : { x: mix(b.x, a.x, home) + 10 * jerk * f.side * f.K, y: mix(b.y, a.y, home) - 7 * jerk * f.K };
  // Pulled off him it is no more than the knot's own eye, along the rope.
  const off = smooth(Math.min(1, 3 * back));
  const r = mix(mix(LOOP.open, LOOP.shut, shut), 15, off) * f.K;
  // It rocks from side to side as it turns, and is level where it closes.
  const tilt = mix(0.12 * Math.sin((1.5 * u + 0.25 * f.own[0]) * Math.PI * 2) * (1 - down) * (t < f.lands ? 1 : 0), 0, shut) + off * Math.atan((a.y - at.y) / (Math.abs(a.x - at.x) + 1)) * f.side;
  const spot = (w: number): Point => {
    const [x, y] = [r * Math.cos(w), r * LOOP.flat * Math.sin(w)];
    return { x: at.x + x * Math.cos(tilt) - y * Math.sin(tilt), y: at.y + x * Math.sin(tilt) + y * Math.cos(tilt) };
  };
  const ring: number[] = [];
  // From his right end round before him to his left, and a little on behind him.
  const past = mix(0.6, 0.2, shut);
  const [from, long] = down > 0.8 && back === 0 ? [-past, Math.PI + 2 * past] : [0, Math.PI * 2];
  for (let i = 0; i <= 32; i++) {
    const s = spot(from + (i / 32) * long);
    ring.push(s.x, s.y);
  }
  // The rope is made fast on her side of it, and its knot goes once round on the way.
  const near = a.x >= at.x ? 0 : Math.PI;
  const [end, knot] = [spot(near), spot(near + f.side * u * Math.PI * 2)];
  // Paid out it hangs in a bow under the two, so that it comes up to the loop from below; pulled in, it is tight.
  const slack = t < f.lands ? Math.min(0.3 * Math.abs(end.x - a.x), 0.1 * far * (1 - 0.75 * u) + Math.max(0, end.y - a.y) / 4) : 0.12 * back * far;
  const line: number[] = [];
  for (let i = 0; i <= 16; i++) {
    const v = i / 16;
    line.push(mix(a.x, end.x, v), mix(a.y, end.y, v) + 4 * slack * v * (1 - v));
  }
  return { line, ring, knot };
}

/** The point so far along a line of corners. */
function along(line: readonly number[], u: number): Point {
  const n = line.length / 2 - 1;
  const i = Math.min(n - 1, Math.floor(u * n));
  const v = u * n - i;
  return { x: mix(line[2 * i]!, line[2 * i + 2]!, v), y: mix(line[2 * i + 1]!, line[2 * i + 3]!, v) };
}
