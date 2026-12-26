import * as THREE from "three";
import type { Pen } from "./brush.ts";
import { isQuiet } from "./quiet.ts";
import type { Stand } from "./room.ts";

// What moves in the rooms (2026-12-23, asked for so: few kinds of movement, used by every room with its own place, colour and
// time, and no room with a script of its own). A room lists its moving parts; each is a flat picture before the wall, painted
// once with it, and one of the kinds below says how it is at a time. Small and slow: something one sees at the second look.
// Nothing blinks faster than twice a second. A stage held still, or with motion off, stands at the time 0: there each part
// is as it looks best.

const { sin, cos, exp, floor, max, min, PI } = Math, TAU = PI * 2;

/** How a part is, from how it was painted: turned clockwise about its hold, its free side brought toward us about the upright through its hold, moved in the wall's px, as wide and tall as so many of itself, and how much of it is seen. */
export type Pose = { readonly turn?: number; readonly open?: number; readonly right?: number; readonly down?: number; readonly wide?: number; readonly tall?: number; readonly seen?: number };
/** A kind of movement with its measures: how the part is at a time in seconds. Every time below is in seconds, every way in the wall's px, every turn in radians; `late`: the share of its round it is ahead by at the time 0. */
export type Kind = (time: number) => Pose;

/** How far a round of `every` is gone at a time, 0 to 1, and which round it is. */
const round = (time: number, every: number, late = 0): readonly [gone: number, nth: number] => {
  const n = time / every + late;
  return [n - floor(n), floor(n)];
};
/** Up from 0 to 1 and down to 0 again between `from` and `to`, softly. */
const hump = (at: number, from: number, to: number): number => (at <= from || at >= to ? 0 : 0.5 - 0.5 * cos((TAU * (at - from)) / (to - from)));
/** Once in every so long, for most of a second. */
const dip = (time: number, every: number): number => hump(round(time, every)[0] * every, every - 1.6, every - 0.7);

/** A light that comes and goes a little about `seen`, and by `sways` to one side and the other. `dips`: once in so long it goes down for most of a second, and comes back. */
export const light = (o: { readonly seen: number; readonly by: number; readonly every: number; readonly late?: number; readonly sways?: number; readonly dips?: number }): Kind => (time) => {
  const a = sin(TAU * (time / o.every + (o.late ?? 0)));
  return { right: (o.sways ?? 0) * a, seen: max(0, o.seen + o.by * a - (o.dips === undefined ? 0 : 0.6 * o.seen * dip(time, o.dips))) };
};
/** While a light with the same `dips` is down it is there, and then it is not. */
export const glimpse = (o: { readonly seen: number; readonly dips: number }): Kind => (time) => ({ seen: o.seen * dip(time, o.dips) });

/** A flame on its foot: it stretches, and leans a little to one side and the other. `ducks`: once in so long a breath goes over it. */
export const flame = (o: { readonly leans: number; readonly every: number; readonly ducks?: number }): Kind => (time) => {
  const a = (TAU * time) / o.every, duck = o.ducks === undefined ? 0 : hump(round(time, o.ducks)[0] * o.ducks, o.ducks - 1.9, o.ducks - 0.5);
  return { tall: 1 + 0.06 * sin(a * 2.7) * sin(a * 0.6) - 0.42 * duck, wide: 1 + 0.16 * duck, turn: o.leans * (0.7 * sin(a) + 0.3 * sin(a * 1.7)) - 5 * o.leans * duck };
};

/** It hangs, and goes to and fro. What it lights goes with it: a second part with the same measures, held at the same place. */
export const swing = (o: { readonly by: number; readonly every: number; readonly late?: number; readonly seen?: number }): Kind => (time) => ({ turn: o.by * sin(TAU * (time / o.every + (o.late ?? 0))), seen: o.seen ?? 1 });

/** It stands `open` on its upright hinge, and goes a little to and open again. */
export const door = (o: { readonly open: number; readonly by: number; readonly every: number; readonly late?: number }): Kind => (time) => ({ open: o.open + o.by * sin(TAU * (time / o.every + (o.late ?? 0))) });

/** It goes round, on and on; by `teeth`, one after another, where it is a wheel of them. */
export const turn = (o: { readonly every: number; readonly teeth?: number }): Kind => (time) => {
  const [gone, nth] = round(time, o.every), step = o.teeth === undefined ? gone : (floor(gone * o.teeth) + min(1, ((gone * o.teeth) % 1) * 4)) / o.teeth;
  return { turn: TAU * (nth + step) };
};

/** It is carried round something seen aslant, narrower where it goes by at the sides: a mark on a record, a moth at a lamp. `every` below nothing: the other way round. `strays`: it flies, off its round by so much, and leans as it turns. */
export const orbit = (o: { readonly across: number; readonly deep: number; readonly every: number; readonly late?: number; readonly strays?: number }): Kind => (time) => {
  const a = TAU * (time / o.every + (o.late ?? 0)), s = o.strays ?? 0;
  return { right: o.across * cos(a) + s * sin(2 * a), down: o.deep * sin(a) + s * sin(3 * a), wide: 0.3 + 0.7 * Math.abs(sin(a)), turn: s === 0 ? 0 : 0.4 * sin(a) };
};

/** A drop: it swells where it hangs, lets go, falls `falls`, and is gone. */
export const drip = (o: { readonly falls: number; readonly every: number; readonly late?: number }): Kind => (time) => {
  const t = round(time, o.every, o.late)[0] * o.every, hangs = 0.55 * o.every, off = max(0, t - hangs), down = off < 0.5 ? 480 * off * off : 480 * off - 120;
  return { down: min(down, o.falls), tall: min(1, 0.3 + t / hangs) + min(0.5, off), wide: min(1, 0.4 + t / hangs), seen: down < o.falls ? min(1, (3 * t) / hangs) : 0 };
};

/** Steam, mist, dust: it comes, goes up `up` and off by `right`, to one side and the other, grows, and thins away. What goes by goes so too. */
export const steam = (o: { readonly up: number; readonly right?: number; readonly sways: number; readonly every: number; readonly late?: number; readonly seen: number; readonly grows?: number }): Kind => (time) => {
  const [gone] = round(time, o.every, o.late), size = 1 + (o.grows ?? 1) * gone;
  return { down: -o.up * gone, right: (o.right ?? 0) * gone + o.sways * sin(4 * gone + TAU * (o.late ?? 0)), wide: size, tall: size, seen: o.seen * sin(PI * gone) };
};

/** What a kind does to a part at its most: turned, moved, and wider and taller by these shares. */
type Most = { readonly turn?: number; readonly right?: number; readonly down?: number; readonly wide?: number; readonly tall?: number };
const partly = (o: Most, up: number, side = 1): Pose => ({ turn: side * (o.turn ?? 0) * up, right: (o.right ?? 0) * up, down: (o.down ?? 0) * up, wide: 1 + (o.wide ?? 0) * up, tall: 1 + (o.tall ?? 0) * up });

/** It goes slowly to where it is wanted, by `pushes`, waits there, and goes back faster. */
export const creep = (o: Most & { readonly every: number; readonly pushes: number; readonly late?: number }): Kind => (time) => {
  const [gone] = round(time, o.every, o.late), n = (gone / 0.6) * o.pushes, up = gone < 0.6 ? (floor(n) + min(1, (n % 1) * 2.2)) / o.pushes : gone < 0.76 ? 1 : 1 - ((gone - 0.76) / 0.24) ** 2;
  return partly(o, up);
};

/** It lies still, and once in so long it stirs `times` times, less each time. `about`: to one side in one round and to the other in the next. */
export const twitch = (o: Most & { readonly every: number; readonly times: number; readonly about?: true; readonly late?: number }): Kind => (time) => {
  const [gone, nth] = round(time, o.every, o.late), t = (gone * o.every - 0.5) / 0.6, k = floor(t), up = t <= 0 || k >= o.times ? 0 : (0.5 - 0.5 * cos(TAU * (t % 1))) * exp(-0.35 * k);
  return partly(o, up, o.about && nth % 2 !== 0 ? -1 : 1);
};

/** It breathes: wider and taller by these shares, and back. */
export const breath = (o: { readonly wide?: number; readonly tall?: number; readonly every: number; readonly late?: number; readonly seen?: number }): Kind => (time) => {
  const a = sin(TAU * (time / o.every + (o.late ?? 0)));
  return { wide: 1 + (o.wide ?? 0) * a, tall: 1 + (o.tall ?? 0) * a, seen: o.seen ?? 1 };
};

/** It swells up from its foot, stands a moment, and is gone; then nothing for as long again: a bubble. */
export const bubble = (o: { readonly every: number; readonly late?: number }): Kind => (time) => {
  const [gone] = round(time, o.every, o.late), up = min(1, gone / 0.4), size = sin((up * PI) / 2) + 0.12 * hump(gone, 0.4, 0.5);
  return { wide: max(0.01, size), tall: max(0.01, size), seen: gone < 0.5 ? 1 : 0 };
};

// Asked for so (2026-12-23): of two kinds in one room one leads while the other rests, and both move in the same second no longer
// than a moment. Each has its spell of the room's round.
type Spell = { readonly every: number; readonly from: number; readonly to: number };
/** A thing that may stop: it sets off softly, stops softly, and stands. The spell is as long as so many whole rounds of its own, so that it stops as it began. */
export const spell = ({ every, from, to }: Spell, kind: Kind): Kind => (time) => {
  const [gone, nth] = round(time - from, every), long = to - from, t = min(1, (gone * every) / long), r = 0.2;
  const soft = (u: number): number => (u * u) / (2 * r * (1 - r)), on = t < r ? soft(t) : t > 1 - r ? 1 - soft(1 - t) : (t - r / 2) / (1 - r);
  return kind(long * (nth + on));
};
/** A thing that cannot stop in the air, as steam: it goes on, and is seen only then. */
export const shown = ({ every, from, to }: Spell, kind: Kind): Kind => (time) => {
  const t = round(time - from, every)[0] * every, pose = kind(time);
  return { ...pose, seen: (pose.seen ?? 1) * (0.5 - 0.5 * cos(PI * max(0, min(1, t, to - from - t)))) };
};

/** Something that happens and is over: how it is `t` seconds in, how long it lasts, and from `t` on when it may next stand still. */
export type Once = { readonly lasts: number; readonly pose: (t: number) => Pose; readonly rests: (t: number) => number };
/**
 * Asked for so (2026-12-24): what moves with nobody at it moves seldom and stops, once in `every` seconds from start to
 * start, and never while a foe acts. It sets off only while no turn is played; one that is played makes it stand as soon as it can, and it goes on after.
 */
export const seldom = (every: number, { lasts, pose, rests }: Once, quiet: () => boolean = isQuiet): Kind => {
  // `waited`: how long it has stood; `t`: how far into it it is, null while it stands; `last`: the time it was asked for last.
  let waited = every / 2, t: number | null = null, last = 0;
  return (time) => {
    const gone = time < last ? null : min(0.25, time - last);
    last = time;
    if (gone === null) [waited, t] = [every / 2, null];
    else if (t === null) { waited += gone; if (waited >= every && quiet()) t = 0; }
    else {
      const to = quiet() ? lasts : rests(t);
      t = max(t, min(to, t + gone));
      if (t >= lasts) [waited, t] = [lasts, null];
    }
    return pose(t ?? 0);
  };
};
/** A ball on the ground that goes up by itself, `high` at first and less each time, and lies still. */
export const bounces = (o: { readonly high: number; readonly times: number }): Once => {
  const FALL = 900, hops: (readonly [from: number, lasts: number])[] = [];
  let lasts = 0;
  for (let k = 0; k < o.times; k++) { const long = 2 * Math.sqrt((2 * o.high * 0.6 ** k) / FALL); hops.push([lasts, long]); lasts += long; }
  const hop = (t: number): readonly [number, number] => hops.findLast(([from]) => t >= from)!;
  return {
    lasts,
    pose: (t) => {
      const [from, long] = hop(t), u = t - from, up = max(0, (FALL / 2) * u * (long - u)), flat = 0.12 * max(0, 1 - up / 9) * (t > 0 && t < lasts ? 1 : 0);
      return { down: -up, tall: 1 - flat, wide: 1 + flat, turn: 0.5 * sin((PI * t) / lasts) };
    },
    rests: (t) => { const [from, long] = hop(t); return t === from ? t : from + long; },
  };
};
/** Along the ground by `far`, a while there, and back; it can stop anywhere. */
export const slides = (o: { readonly far: number; readonly takes: number; readonly stays: number }): Once => {
  const soft = (u: number): number => 0.5 - 0.5 * cos(PI * max(0, min(1, u)));
  return { lasts: 2 * o.takes + o.stays, pose: (t) => ({ right: o.far * (soft(t / o.takes) - soft((t - o.takes - o.stays) / o.takes)) }), rests: (t) => t };
};
/** Hit from behind, `times` times: it gives at once and comes back slowly. */
export const knocks = (o: Most & { readonly times: number; readonly seen?: number; readonly flares?: number }): Once => {
  const EVERY = 0.8, HIT = 0.09;
  return {
    lasts: o.times * EVERY,
    pose: (t) => { const u = t % EVERY, up = u < HIT ? sin((PI / 2) * (u / HIT)) : (1 - (u - HIT) / (EVERY - HIT)) ** 2; return { ...partly(o, up), seen: (o.seen ?? 1) + (o.flares ?? 0) * up }; },
    rests: (t) => (t % EVERY === 0 ? t : (floor(t / EVERY) + 1) * EVERY),
  };
};

/** A part of a room that moves, or stands still over one that does. The later in the list, the nearer. */
export type Part = {
  readonly w: number;
  readonly h: number;
  /** Paints it, `w` by `h` from its left upper corner, `fine` px to one of the wall's; where none, it is a round soft light or cloud. */
  readonly paint?: (pen: Pen) => void;
  readonly fine?: number;
  /** Of a soft one. */
  readonly color?: string;
  /** It gives light: added to what is under it. */
  readonly lit?: true;
  /** Where on the wall it is held, and which point of it that is; its middle where none is said. */
  readonly at: readonly [x: number, y: number];
  readonly hold?: readonly [x: number, y: number];
  /** Where it stands on the floor before the wall: how far down its foot is seen, its other measures as it is seen there too. */
  readonly foot?: number;
  /** It falls, as a drop does, and so may be quicker than what goes by itself. */
  readonly falls?: true;
  readonly does?: Kind;
};

/** Puts a room's parts before its wall and gives what sets them to a time. Never hidden, only unseen: a part shown late would be sent to the graphics in the middle of a fight. */
export function movesOf(parts: readonly Part[], stand: Stand): (time: number) => void {
  const made = parts.map(({ w, h, paint, fine = 1, color, lit, at, hold = [w / 2, h / 2], foot, does }, k) => {
    const map = paint === undefined ? stand.soft : stand.picture(Math.ceil(w * fine), Math.ceil(h * fine), (pen) => { pen.scale(fine, fine); paint(pen); });
    const s = foot === undefined ? 1 : stand.madeAt(foot);
    const mesh = stand.patch({ x: (at[0] - hold[0]) * s, y: 540 + (at[1] - hold[1] - 540) * s, w: w * s, h: h * s }, 1080 * (1 - s) + 1 + k * 0.2, new THREE.MeshBasicMaterial({ map, color: color ?? "#ffffff", transparent: true, depthWrite: false, ...(lit ? { blending: THREE.AdditiveBlending } : {}) }));
    return { mesh, w, h, at, s, back: mesh.position.z, off: [w / 2 - hold[0], h / 2 - hold[1]] as const, does };
  });
  return (time) => {
    for (const { mesh, w, h, at, s: size, back, off, does } of made) {
      if (does === undefined) continue;
      const { turn: a = 0, open = 0, right = 0, down = 0, wide = 1, tall = 1, seen = 1 } = does(time), c = cos(a), s = sin(a), x = off[0] * wide * cos(open), y = off[1] * tall;
      mesh.rotation.set(0, off[0] < 0 ? open : -open, -a);
      mesh.position.z = back + (size * Math.abs(off[0]) * sin(open)) / 100;
      mesh.scale.set((size * w * wide) / 100, (size * h * tall) / 100, 1);
      mesh.position.x = (size * (at[0] + right + x * c - y * s)) / 100;
      mesh.position.y = (size * (540 - at[1] - down - x * s - y * c)) / 100;
      mesh.material.opacity = seen;
    }
  };
}
