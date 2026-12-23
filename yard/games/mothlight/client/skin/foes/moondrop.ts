// Moon Drop: one heavy drop hung from a horn of the moon, always about to fall, and nearer to it the less health it has. Its
// arms hug it from under and are wound into one long thread that lies on the water; in it, behind a clear skin, a dark moon
// looks out. Felled, it lets go, and two Droplets are what is left.

import type { Build, Finish, P2, P3 } from "./kit.ts";
import { TAU, clamp, fade, gold, ivory, max, mix, ramp, times } from "./kit.ts";

const { sin, cos, sqrt, exp, min, PI } = Math;
/** Where it hangs from; how many arms it has; the pieces their thread bends between, each so long. */
const HOOK = 47, ARMS = 6, PIECES = 4, PIECE = 8;
/** The drop's outline from the hook down: how wide, how far below. */
const OUTLINE: readonly P2[] = [[1.7, 0], [2.4, 5], [4.8, 11.4], [10, 18.4], [18.4, 25.6], [27, 33.2], [33.2, 41.4], [35.4, 50], [33, 58.4], [25.6, 65.6], [14.6, 70.2], [4, 72], [0.1, 72.2]];
const MOON = 21, FOOT = 72;
/** Seconds it takes to gather itself, all but fall, and catch itself again. */
const DRIP = 5.4;

/** How far it hangs down in its own time, 0 to 1: slower than you can see at first, then faster, then back with a shake. */
function drips(time: number): number {
  const p = (time / DRIP) % 1, back = (p - 0.84) / 0.16;
  return p < 0.84 ? (p / 0.84) ** 2.6 : exp(-3.4 * back) * cos(back * 13) * (1 - back);
}

export const moonDrop: Build = (kit) => {
  const { body, joint, three } = kit;
  kit.rest = { health: 1, next0: 1 };
  kit.wades = true;
  kit.tall = 1.06;
  kit.float = -0.07;
  const line = new three.CatmullRomCurve3(OUTLINE.map(([r, y]) => new three.Vector3(r, -y, 0))), at = (v: number): P2 => { const p = line.getPoint(clamp(v)); return [max(0.05, p.x), p.y]; };
  const horn = joint(body, 0, HOOK, 0), drop = joint(body, 0, HOOK, 0);
  horn.tube(ivory, 26, 10, (t) => { const a = -PI / 2 + (t - 0.5) * 4.1 - 0.22; return [9.4 * cos(a), 9.8 + 9.4 * sin(a), 0]; }, (t) => 3 * sin(t * PI) ** 0.8 + 0.05, 0.7);
  horn.ring(gold, 0, -3, 0, 2.9, 1.1, true);
  // The far side of it, lit from under as if the light had settled there.
  const deep: Finish = ["#1d0c46", 0, 0.7, 0.3], settled: Finish = ["#a05af0", 0, 0.6, 0.42];
  drop.skin(fade(deep, settled, 0, 1), 40, 30, (u, v) => { const [r, y] = at(v), a = -u * TAU; return [0.985 * r * sin(a), y, 0.985 * r * cos(a)]; }, true, (_, v) => ramp(v, 0.1, 0.95));
  drop.oval(["#7a45d6", 0.2, 0.1, 0.1], 0, -2.6, 0, 2.7);
  // The dark moon, its light coming round one side of it.
  const orb = joint(drop, 0, -47.6, 0), night: Finish = ["#06040f", 0.1, 0.42, 0], mare: Finish = ["#2c1a55", 0.1, 0.6, 0.05];
  // Under what the stage gives a halo: the eyes are to be the brightest of it.
  const limb: Finish = ["#fff4ac", 0.08, 0.2, 0.88];
  orb.oval(limb, -2.4, -2, -3, MOON + 0.8, MOON + 0.8, 2);
  orb.oval(night, 0, 0, 0, MOON);
  for (const [x, y, r] of [[10.4, 10.6, 4.2], [3, 15.4, 2.1], [-11, 10.4, 2.5], [13, -8, 3.2], [-2.6, -14.6, 3.6], [5, -12, 1.6]] as const) orb.oval(mare, x, y, sqrt(MOON ** 2 - x * x - y * y) - 0.7, r, r * 0.8, 1);
  const face = joint(orb, 0, 0, 0);
  kit.gaze(face, 0.6, MOON - 1.4, 9, 7.2);
  for (const [x, y, z, s] of [[-18, 18, 6, 2.4], [15, 23, 6, 3], [-6, 28, 4, 2], [25, 6, 8, 2.2], [3, 34, 0, 1.6]] as const) orb.glint(x, y, z, s, ivory);
  // Its skin.
  const skin = kit.glass(drop, 0, 0, 0), water = fade(["#7a45d6", 0.2, 0.1, 0.06], ["#d9b4ff", 0.2, 0.08, 0.1], 0, 1), shine: Finish = ["#fff6ff", 0, 0.3, 0.7];
  skin.skin(water, 56, 44, (u, v) => { const [r, y] = at(v), a = u * TAU; return [r * sin(a), y, r * cos(a)]; }, true, (_, v) => v * 1.1 - 0.1);
  skin.tube(shine, 16, 8, (t) => { const [r, y] = at(mix(0.32, 0.6, t)), a = -0.86; return [r * sin(a), y, r * cos(a)]; }, (t) => 2 * sin(t * PI) ** 0.7 + 0.03, 0.4);
  skin.oval(shine, -25.8, -57, 20, 1.5, 2.6, 0.8, -0.3);
  // The arms come from round its widest place and hug it to its foot. There they are wound into one, which hangs in pieces, so that it can bend.
  const thread: ReturnType<typeof joint>[] = [];
  for (let k = 0; k < PIECES; k++) thread.push(joint(thread[k - 1] ?? drop, 0, k === 0 ? -FOOT - 3 : -PIECE, 0));
  times(ARMS, (i) => {
    const paint = i % 2 ? kit.silk : kit.shell, a0 = (i / ARMS) * TAU, girth = (t: number) => mix(4.8, 2.7, t);
    /** Round the thread at `d` below the drop's foot. */
    const wound = (d: number): P3 => { const r = 2.4 * exp(-d / 30) + 9 * exp(-d / 2.4), a = a0 + 2.5 + d * 0.19; return [r * sin(a), -d, r * cos(a)]; };
    const [r1, y1] = at(0.9);
    drop.tube(paint, 40, 8, (t) => {
      const hug = clamp(t / 0.72), k = ramp(t, 0.72, 1), [r0, y0] = at(mix(0.56, 0.9, hug ** 0.8)), a = a0 + 2 * hug - 0.4, [x, y, z] = wound(3 * ((t - 0.72) / 0.28)), on = joinAt(hug < 1 ? r0 + 0.9 : r1 + 0.9, a);
      return hug < 1 ? [on[0], y0, on[1]] : [mix(on[0], x, k), mix(y1, y - FOOT, k), mix(on[1], z, k)];
    }, (t) => sin((min(1, t / 0.5) * PI) / 2) * girth(t));
    thread.forEach((piece, n) => piece.tube(paint, 14, 7, (t) => { const d = 3 + (n + t * 1.06) * PIECE, [x, , z] = wound(d); return [x, 3 + n * PIECE - d, z]; }, (t) => 2.7 * (1 - 0.72 * ((n + t) / PIECES)) + 0.12));
  });
  thread[PIECES - 1]!.oval(kit.light, 0, -PIECE - 2, 0, 2.5, 4, 2.5);
  kit.moves(({ time: now, wind, strike, hit, tell }) => {
    // Two of them hang each in its own time.
    const time = now + 2.3 * tell("nth");
    const struck = clamp(hit * 8), low = 1 - tell("health"), fallen = tell("fallen"), fresh = tell("fresh"), calm = (1 - wind) * (1 - strike) * (1 - fallen);
    const hangs = 0.1 * low + (0.05 + 0.07 * low) * drips(time) * calm + 0.13 * wind + 0.1 * strike - 0.07 * struck * sin(time * 38) - 0.34 * fallen;
    const swing = 0.045 * sin(time * 1.15) * calm + 0.24 * wind - 0.74 * strike + 0.1 * struck;
    // Two Droplets have just run together: it swells out of the horn.
    const grown = 1 - 0.55 * fresh;
    drop.scale.set((1 - 0.55 * hangs) * grown, (1 + hangs) * grown, (1 - 0.55 * hangs) * grown);
    drop.rotation.z = swing;
    // It lets go of the horn, and the horn springs up.
    drop.position.set(-15 * strike, HOOK - 9 * strike - 34 * fallen, 0);
    horn.rotation.z = 0.5 * swing * (1 - strike) + 0.16 * strike * sin(time * 22) - 0.9 * fallen;
    horn.position.y = HOOK + 1.6 * strike - 14 * fallen * fallen;
    // The moon in it comes after.
    orb.position.set(3.2 * swing * (1 - strike) + 5 * strike, -47.6 - 2.5 * wind + 1.4 * sin(time * 0.8), 0);
    orb.rotation.z = -0.55 * swing;
    orb.rotation.y = 0.12 * sin(time * 0.6);
    thread.forEach((piece, n) => { piece.rotation.z = (0.1 * sin(time * 1.15 - 0.7 * (n + 1)) + 0.05 * sin(time * 2.6 - n)) * calm - 0.16 * wind + (n === 0 ? 0.1 : -0.3) * strike + 0.5 * fallen * (n % 2 ? 1 : -1); });
  });
  kit.stance = ({ time, wind, strike, hit }) => {
    body.rotation.set(0.05, -0.3 + 0.05 * sin(time * 0.7) - 0.1 * strike, -0.08 * clamp(hit * 8));
    body.position.set(5 * wind, 0, 0);
  };
};

const joinAt = (r: number, a: number): P2 => [r * sin(a), r * cos(a)];
