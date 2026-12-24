// The Eclipse in a lighthouse that walks: it sits where the lamp was, and a hermit crab carries the tower. The tower takes the
// blows, a stone for each, till it comes apart; then the Keeper is out of doors, soft and afraid, and holds on to what it
// keeps; then the Eclipse has come up out of the lamp room with its whole ring alight.

import type { Build, Finish, Kit, Now, P2, Part } from "./kit.ts";
import { EYES, TAU, clamp, dice, fade, gold, ink, ivory, max, mix, ramp, sides, silver, times, violet } from "./kit.ts";
import { face, looks } from "./eclipse.ts";

const { sin, cos, abs, PI } = Math;
const LAMP = 2;
const horn = fade(["#0c0a16", 0.42, 0.24, 0.02], ["#4a3c74", 0.42, 0.2, 0.07], 0, 1), shin = fade(["#3a1d6e", 0.26, 0.32, 0.05], ["#9a5fe0", 0.26, 0.24, 0.13], 0, 1), stoneWhite = fade(["#6d6a86", 0.06, 0.6, 0.04], ["#ece8ee", 0.08, 0.42, 0.14], 0, 1);
const slate: Finish = ["#3a2f66", 0.2, 0.4, 0.05];

const lampGlow = (glow: number): Finish => ["#fff3cf", 0, 0.2, glow, LAMP];

/** A claw that points left from its wrist, `s` big; the lower finger opens. */
function pincer(kit: Kit, parent: Part, x: number, y: number, z: number, s: number) {
  const claw = kit.joint(parent, x, y, z), finger = kit.joint(claw, -9 * s, -5 * s, 1);
  claw.tube(horn, 18, 18, (t) => [-44 * s * t, (2 + 11 * sin(t * PI * 0.9) - 9 * t * t) * s, 0], (t) => s * (t < 0.42 ? mix(5, 13.4, sin((t / 0.42) * PI * 0.5)) : mix(13.4, 0.2, ((t - 0.42) / 0.58) ** 0.85)), 0.72, (t, a) => 0.42 + 0.45 * cos(a) + 0.2 * t);
  finger.tube(horn, 14, 14, (t) => [(4 - 36 * t) * s, (-1 - 9 * sin(t * PI * 0.8) + 8 * t * t) * s, 0], (t) => s * mix(8.6, 0.2, t ** 1.05), 0.72, (_, a) => 0.3 + 0.45 * cos(a));
  // Its cutting edges, and what grew on its knuckles.
  times(4, (i) => { claw.oval(ivory, (-19 - i * 5.4) * s, (3.4 - i * 0.4) * s, 0, 2 * s, 2.4 * s, 2 * s); finger.oval(ivory, (-9 - i * 5) * s, (-2.8 + i * 0.5) * s, 0, 1.7 * s, 2 * s, 1.7 * s); });
  times(5, (i) => claw.plume(horn.to, 1, [(-6 - i * 6) * s, (12 + 6 * sin(i * 0.9)) * s, 2, 2 * s], [(-7.6 - i * 6) * s, (17.4 + 6 * sin(i * 0.9)) * s, 2, 0]));
  return { claw, finger };
}

/** An arm to hang a claw on: two joints of it. */
function limb(kit: Kit, x: number, y: number, z: number, s: number) {
  const upper = kit.joint(kit.body, x, y, z), fore = kit.joint(upper, -15 * s, 6 * s, 3);
  upper.plume(shin, 0.9, [3 * s, -2 * s, 0, 5 * s], [-6 * s, 4 * s, 1, 6 * s], [-15 * s, 6 * s, 3, 5 * s]);
  fore.oval(gold, 0, 0, 0, 5.4 * s, 5.4 * s, 4.6 * s);
  fore.plume(shin, 0.9, [0, 0, 0, 5 * s], [-7 * s, 1 * s, 1, 6 * s], [-13 * s, 0, 1, 5 * s]);
  return { upper, fore, ...pincer(kit, fore, -13 * s, 0, 1, s) };
}

/** Three pairs of legs, `spread` out and `high` at the knee. */
function legs(kit: Kit, y: number, spread: number, high: number) {
  return [0, 1, 2, 3, 4, 5].map((i) => {
    const side = i % 2 ? 1 : -1, k = (i - (i % 2)) / 2, part = kit.joint(kit.body, side * (15 + k * 4), y, 9 - k * 9), out = side * (spread + k * 5), foot = -50 - y;
    part.plume(shin, 0.9, [0, 0, 0, 4.6], [out * 0.5, high * (1 - k * 0.12), 4 - k * 2, 4.4], [out * 0.8, high * 0.5, 5 - k * 2, 3.2]);
    part.oval(gold, out * 0.8, high * 0.5, 5 - k * 2, 3.5);
    part.plume(horn.to, 1, [out * 0.8, high * 0.5, 5 - k * 2, 3], [out * 1.02, foot * 0.5, 6 - k * 2, 2.4], [out * 1.12, foot, 7 - k * 2, 0]);
    return { part, side, k };
  });
}

/** The front of it: a plate, feelers, and two eyes on stalks, which are its whole face. `fear` 0 to 1. */
function front(kit: Kit, x: number, y: number, z: number, fear: (now: Now) => number, size = 1) {
  const { joint } = kit, face = joint(kit.body, x, y, z);
  face.oval(horn, 0, -4, -4, 24, 15, 17);
  face.skin(horn, 40, 10, (u, v) => { const a = u * TAU, p = v * PI * 0.52; return [25 * sin(p) * sin(a), -2 + 16 * cos(p) * (1 + 0.05 * sin(a * 7)), 19 * sin(p) * cos(a) - 4]; }, true, (u, v) => 0.95 - 0.6 * v + 0.15 * sin(u * TAU * 7));
  // Feathered mouthparts, never still.
  const mouth = joint(face, 0, -9, 12);
  for (const s of sides) times(3, (i) => mouth.plume(i % 2 ? shin.to : shin.from, 0.8, [s * (2 + i * 3.4), 4, 0, 2.2], [s * (3 + i * 3.6), -2, 3, 2], [s * (1.4 + i * 3), -8 + i, 3, 0.2]));
  const feelers = sides.map((s) => { const f = joint(face, s * 6, 6, 10); f.plume(shin.to, 1, [0, 0, 0, 1.3], [-11 + s * 5, 13, 5, 0.9], [-30 + s * 13, 12 + s * 3, 8, 0.6], [-43 + s * 14, 2 + s * 8, 8, 0.1]); return f; });
  const eyes = sides.map((s) => {
    const stalk = joint(face, s * 8.4, 7, 9), eye = joint(stalk, s * 1.6, 13 * size, 1);
    stalk.plume(shin.to, 1, [0, -4, 0, 3.6], [s * 0.6, 5, 0.6, 2.8], [s * 1.6, 11 * size, 1, 3]);
    stalk.oval(horn.from, s * 1.6, 13 * size, 0, 7.4 * size, 7.6 * size, 5.4 * size);
    eye.oval(["#e6eeff", 0.1, 0.2, 0.86, EYES], -0.6, 0, 2.6, 5.7 * size, 5.9 * size, 3.6 * size);
    const pupil = joint(eye, -1.6, 0, 2.6 + 3.2 * size);
    pupil.oval(ink, 0, 0, 0, 1.9 * size, 3.7 * size, 1);
    const lid = joint(stalk, s * 1.6, 13 * size, 2);
    lid.skin(horn, 20, 7, (u, v) => { const a = (u - 0.5) * PI, b = v * PI * 0.4; return [7.3 * size * sin(a), 7.3 * size * cos(b) * max(0.001, cos(a)) ** 0.7, 5.6 * size * sin(b + 0.1) * cos(a) ** 0.5]; }, false, () => 0.8);
    return { stalk, eye, pupil, lid, s };
  });
  kit.moves((now) => {
    const { time, wind, strike, hit, tell } = now, f = fear(now), fallen = tell("fallen"), quick = 1 + 1.6 * f;
    eyes.forEach(({ stalk, eye, pupil, lid, s }) => {
      stalk.rotation.set(-0.1, 0, -s * (0.1 + 0.12 * f) + 0.09 * sin(time * 1.1 * quick + s) + 0.04 * f * sin(time * 27 + s) - 0.25 * wind + 0.3 * strike);
      stalk.scale.y = 1 - 0.35 * hit + 0.1 * f - 0.4 * fallen;
      eye.scale.y = max(0.07, (1 - 0.95 * max(0, sin(time * 1.35 + (s > 0 ? 0.12 : 0))) ** 170) * (1 - 0.9 * hit) * (1 - 0.95 * fallen));
      pupil.scale.set(1 - 0.4 * f, 1 - 0.5 * f, 1);
      pupil.position.x = -1.6 + 1.2 * sin(time * 0.8 * quick) * (1 - strike) - strike;
      lid.rotation.x = -0.1 - 0.55 * f + 0.5 * hit + 0.2 * strike;
      lid.rotation.z = s * (0.34 - 0.75 * f);
    });
    mouth.scale.y = 1 + 0.12 * sin(time * 7 * quick);
    mouth.rotation.z = 0.05 * sin(time * 5.3 * quick);
    feelers.forEach((part, i) => { part.rotation.z = 0.16 * sin(time * 1.3 * quick + i * 1.4) - 0.5 * hit - 0.3 * wind; });
  });
  return face;
}

/** The tower's wall at `v` up it, from 0 at its foot to 1 at the gallery. */
const wall = (v: number): number => 18.6 - 6.6 * v + 1.6 * (1 - v) ** 4;
const HIGH = 50;

/** One drum of the tower between two heights, its top broken off by up to `broken`. */
function drum(part: Part, from: number, to: number, broken = 0) {
  const top = (u: number) => to - broken * abs(sin(u * PI * 5 + 3)) * (0.4 + 0.6 * abs(sin(u * PI * 2 + 3))), band = (v: number) => v > 0.36 && v < 0.62;
  const at = (k: number) => (u: number, v: number) => { const a = u * TAU, h = mix(top(u), from, v); return [wall(h) * k * sin(a), h * HIGH, wall(h) * k * cos(a)] as const; };
  part.skin(stoneWhite, 48, 8, at(1), true, (u, v) => { const h = mix(to, from, v); return 0.55 + 0.45 * cos(u * TAU + 0.75) - (band(h) ? 0.05 : 0); });
  if (from < 0.4 && to > 0.5) part.skin(fade(["#231344", 0.14, 0.44, 0.03], ["#7044b8", 0.16, 0.34, 0.12], 0, 1), 48, 3, (u, v) => { const a = u * TAU, h = mix(0.6, 0.38, v); return [(wall(h) + 0.35) * sin(a), h * HIGH, (wall(h) + 0.35) * cos(a)]; }, true, (u) => 0.5 + 0.5 * cos(u * TAU + 0.75));
  part.skin(["#1c1530", 0, 0.9, 0.02], 32, 4, (u, v) => { const [x, y, z] = at(0.86)(1 - u, v); return [x, y, z]; }, true);
}

/** The top of it: a gallery and its rail, and the posts of the lamp room, as many as still stand. `whole`: the roof is on, and only the pane in front is out. */
function lampRoom(part: Part, whole: boolean) {
  part.vessel(slate, 0, 0, 0, [[11, -3], [17.4, -0.6], [17.4, 1.6], [0, 1.6]], 32);
  part.ring(silver, 0, 7, 0, 16.6, 0.7, true);
  times(12, (i) => { const a = (i / 12) * TAU + 0.13; if (!whole && i > 8) return; part.plume(silver, 1, [16.6 * sin(a), 1, 16.6 * cos(a), 0.6], [16.6 * sin(a), 7, 16.6 * cos(a), 0.6]); });
  times(7, (i) => {
    const a = 0.95 + (i / 6) * (TAU - 1.9), high = whole ? 30 : 7 + 5 * abs(sin(i * 2.3));
    part.plume(slate, 1, [15 * sin(a), 1.6, 15 * cos(a), 1.2], [(whole ? 15 : 17) * sin(a), high, (whole ? 15 : 17) * cos(a), whole ? 1.2 : 0.3]);
  });
  if (!whole) return;
  part.ring(slate, 0, 29.6, 0, 15.4, 1.3, true);
  part.vessel(slate, 0, 30, 0, [[19, -0.8], [18.4, 1.2], [11.6, 8], [3.2, 12], [2, 15], [0, 15.4]], 28);
  part.oval(gold, 0, 46.4, 0, 2.8);
  part.plume(gold, 1, [0, 47, 0, 1], [1.6, 56, 0, 0]);
}

/** Its door and first cracks, below; its windows and the rest of the cracks, above. */
const doorAndWindows = (part: Part, over: Part) => {
  const on = (h: number, a: number, k = 0) => [(wall(h) + k) * sin(a), h * HIGH, (wall(h) + k) * cos(a)] as const;
  const [x, y, z] = on(0.16, -0.16);
  part.oval(ink, x, y, z, 4.6, 7, 1.6); part.ring(violet, x, y, z, 4.8, 0.9);
  for (const [h, a] of [[0.72, -0.5], [0.86, 0.25]] as const) { const [wx, wy, wz] = on(h, a); over.oval(ink, wx, wy, wz, 2.2, 3.4, 1.3); over.plume(slate, 1, [wx - 2.8, wy - 3.8, wz, 0.8], [wx + 2.8, wy - 3.8, wz, 0.8]); }
  const line = (where: Part, ...ps: readonly P2[]) => where.crack(["#15102a", 0, 0.9, 0], 1.2, ...ps.map(([h, a]) => on(h, a, 0.1)));
  line(over, [0.98, 0.3], [0.84, 0.52], [0.78, 0.35], [0.62, 0.62], [0.53, 0.46]); line(part, [0.51, 0.46], [0.42, 0.7], [0.28, 0.62]); line(part, [0.51, 0.46], [0.42, 0.16], [0.3, 0.22]); line(part, [0.02, -0.75], [0.2, -0.9], [0.28, -0.7], [0.4, -0.86]);
};

export const deadLight: Build = (kit) => {
  const { body, joint } = kit;
  kit.wide = 1.36;
  kit.rest = { health: 1, next0: 1, crust: 10 };
  const roll = dice(63), walk = legs(kit, -27, 21, 15), never = () => 0;
  front(kit, -8, -24, 12, never, 0.86);
  // Dragged along askew, in two drums and a lantern, not one of them quite on the other.
  const tower = joint(body, 7, -26, -5), lower = joint(tower, 0, 0, 0), upper = joint(tower, 0, 0, 0), top = joint(tower, 0, HIGH, 0);
  lower.vessel(slate, 0, 0, 0, [[17, -7], [22.6, -4], [22, 0], [19.6, 1]], 36);
  drum(lower, 0, 0.52); drum(upper, 0.52, 1);
  doorAndWindows(lower, upper);
  // Larger than a lighthouse has it: who sits in it is whom the fight is with.
  top.scale.setScalar(1.35);
  lampRoom(top, true);
  // What sits in there is no lamp: it looks out where the pane is gone.
  const its = face(kit, top, 0, 16, 2, 0.33, { rays: 0.35 });
  its.all.rotation.set(0.1, -0.12, 0);
  times(8, (i) => { const a = (i / 8) * TAU + 0.4; lower.plume(shin.from, 0.4, [22 * sin(a), -4, 22 * cos(a), 2.2], [23 * sin(a), -9, 23 * cos(a), 2], [22 * sin(a), -15 - (i % 3) * 3, 22 * cos(a), 0]); });
  // Its crust: ten clumps of barnacles that stand out from the tower on every side, one gone for each blow it has taken.
  const shell = fade(["#6d5f9a", 0.1, 0.6, 0.05], ["#fbf3ff", 0.12, 0.34, 0.3], -3, 7, "z");
  const barnacle = (part: Part, x: number, y: number, size: number, lean: number) => {
    const at = (g: Parameters<Part["shape"]>[0]) => g.rotateX(PI / 2).rotateY(lean).translate(x, y, 0);
    part.shape(at(new kit.three.LatheGeometry(([[1.3, -0.4], [1.12, 0.35], [0.74, 1.2], [0.56, 1.2], [0.44, 0.7]] as const).map(([r, h]) => new kit.three.Vector2(r * size, h * size)), 11)), shell);
    part.shape(at(new kit.three.SphereGeometry(size * 0.54, 9, 4).scale(1, 0.4, 1).translate(0, 0.72 * size, 0)), ink);
  };
  const stones = Array.from({ length: 10 }, (_, i) => {
    const h = 0.09 + ((i * 7) % 10) * 0.09, a = ([-1.5, 1.45, -0.7, 0.75, 0.1] as const)[i % 5]! + (roll() - 0.5) * 0.24, x = wall(h) * sin(a), z = wall(h) * cos(a), stone = joint(tower, x, h * HIGH, z);
    stone.rotation.set(0, a, (roll() - 0.5) * 0.5);
    barnacle(stone, 0, 0, 4.6 + roll() * 0.9, 0); barnacle(stone, -5.6, 2.6 - roll() * 4, 3 + roll(), -0.35); barnacle(stone, 5, 3.4 - roll() * 5, 2.8 + roll(), 0.35); barnacle(stone, 0.8 + roll() * 2, -6, 2.4 + roll() * 0.8, 0);
    return { stone, x, y: h * HIGH, z, a };
  });
  const great = limb(kit, -21, -25, 17, 0.92), small = limb(kit, 22, -26, 17, 0.5);
  small.upper.rotation.y = PI * 0.82;
  kit.moves((now) => {
    const { time, wind, strike, hit, move, tell } = now;
    looks(its, now, 0.3 * (1 - wind) * (1 - strike) + 0.7 * tell("fallen"));
    const left = tell("crust"), fallen = tell("fallen"), heave = sin(time * 1.1), slam = move === 1 ? strike * 0.6 : strike, grind = move === 1 ? strike * sin(time * 24) : 0;
    walk.forEach(({ part, side, k }) => { const step = sin(time * 1.1 + k * 2.1 + (side > 0 ? 1 : 0)); part.rotation.z = side * (0.04 * step - 0.12 * wind + 0.1 * strike + 0.24 * fallen); part.rotation.y = 0.07 * step; });
    tower.rotation.set(-0.05, 0.3, -0.2 + 0.028 * heave - 0.16 * wind + 0.22 * strike - 0.07 * hit - 0.14 * fallen);
    // Under its crust it is only stacked.
    const loose = 1 - clamp(left / 10);
    upper.rotation.z = 0.05 * loose - 0.03 * hit - 0.85 * fallen; upper.position.set(20 * fallen, HIGH * 0.06 * fallen, 0);
    top.rotation.z = 0.12 * loose + 0.03 * sin(time * 2.2) * loose - 1.3 * fallen; top.position.set(38 * fallen + 1.4 * loose, HIGH - 20 * fallen, 0);
    lower.rotation.z = 0.12 * fallen;
    stones.forEach(({ stone, x, y, z, a }, i) => {
      const off = 1 - ramp(left, i, i + 0.9), away = off * off;
      stone.position.set(x + sin(a) * 26 * off, y + 14 * off - 62 * away - (fallen * (y + 14)) * 0.8, z + cos(a) * 12 * off);
      stone.rotation.z = off * 3 * (i % 2 ? 1 : -1);
      stone.visible = off < 0.98;
      stone.scale.setScalar(max(0.001, 1 - 0.5 * away));
    });
    great.upper.rotation.z = 0.05 * sin(time * 1.1 + 0.6) - 1.15 * wind + 0.5 * slam - 0.1 * hit; great.fore.rotation.z = -0.12 + 0.06 * heave - 0.5 * wind + 0.35 * slam + 0.12 * grind;
    great.claw.rotation.z = 0.1 - 0.2 * wind + 0.12 * grind; great.finger.rotation.z = 0.3 + 0.14 * max(0, sin(time * 1.9)) + 0.4 * wind - 0.55 * strike;
    small.upper.rotation.z = 0.06 * sin(time * 1.3) + 0.2 * wind; small.fore.rotation.z = -0.3 + 0.08 * heave - 0.4 * wind; small.finger.rotation.z = 0.3 + 0.2 * max(0, sin(time * 2.6 + 1));
  });
  kit.stance = ({ time, wind, strike, hit }) => {
    // It drags itself on, stops, and drags itself on.
    const haul = sin(time * 1.1);
    body.rotation.set(0.1, -0.22 + 0.02 * haul, 0.012 * haul - 0.03 * wind + 0.04 * strike - 0.03 * hit);
    body.position.set(1.6 * haul + 5 * wind - 11 * strike, 0.8 * abs(haul) + 2 * wind - 2 * strike, 0);
  };
};

export const keeper: Build = (kit) => {
  const { body, joint } = kit;
  kit.wide = 1.42;
  kit.tall = 0.86;
  kit.rest = { health: 1, next0: 1 };
  /** Under half its health it is cornered. */
  const cornered = (now: Now) => 1 - ramp(now.tell("health"), 0.46, 0.54), afraid = (now: Now) => 0.62 + 0.38 * cornered(now);
  const skin = fade(["#7a55b4", 0.1, 0.24, 0.1], ["#f0d8f6", 0.1, 0.16, 0.24], 0, 1), blush: Finish = ["#e58fc8", 0.08, 0.24, 0.18];
  // What it never lets be seen: soft, ringed, curled up over its back.
  const soft = joint(body, 8, -18, -8), rings = (t: number) => max(0, cos(t * 66)) ** 6;
  soft.tube(skin, 64, 24, (t) => {
    // Out behind it along the water, up, and over in a curl.
    if (t < 0.3) { const k = t / 0.3; return [27 * k, 1 + 3 * k * k, 0]; }
    const k = (t - 0.3) / 0.7, a = -PI / 2 + k * 4.7, r = 21 * (1 - 0.66 * k);
    return [27 + r * cos(a) - 3 * k, 25 + r * sin(a), 7 * k];
  }, (t) => mix(17, 3.4, clamp((t - 0.2) / 0.8) ** 0.9) * (1 - 0.06 * rings(t)), 0.92, (t, a) => 0.6 + 0.42 * cos(a) - 0.3 * rings(t));
  times(6, (i) => { const a = -0.5 + i * 0.5, r = 19 - i * 0.9; soft.oval(blush, 27 + r * cos(a), 25 + r * sin(a), 14.6 - i * 0.7, 2 - i * 0.12); });
  for (const s of sides) times(3, (i) => soft.plume(blush, 0.6, [12 + i * 8, -12, 9 * s, 1.8], [15 + i * 8, -20, 12 * s, 1.5], [19 + i * 8, -24, 12 * s, 0]));
  // In the curl of it, what it keeps, no larger than it can hold.
  const its = face(kit, soft, 23, 26, 12, 0.3, { rays: 0.5 });
  const walk = legs(kit, -24, 23, 13);
  front(kit, -8, -17, 8, afraid, 1.12);
  const near = limb(kit, -22, -18, 15, 0.8), far = limb(kit, 15, -15, 15, 0.66);
  far.upper.rotation.y = PI * 0.8;
  kit.moves((now) => {
    const { time, wind, strike, hit, tell, move } = now, corner = cornered(now), fallen = tell("fallen"), pace = 1 + 1.3 * corner, breath = sin(time * 2.4 * (1 + corner)), run = time * 5.2 * pace;
    walk.forEach(({ part, side, k }) => { const step = sin(run + k * 2.1 + (side > 0 ? PI : 0)); part.rotation.set(0, 0.14 * step * (1 - 0.5 * corner), side * (0.09 * step - 0.1 * wind + 0.3 * fallen)); });
    looks(its, now, 0.25 * corner + 0.7 * fallen);
    soft.scale.set(1 + 0.02 * breath, 1 + 0.045 * breath * (1 + corner), 1 + 0.03 * breath);
    soft.rotation.z = 0.05 * sin(time * 2) + 0.16 * corner + 0.24 * hit - 0.1 * strike;
    // Cornered, both claws go up and stay up.
    const up = max(corner, wind), shut = 0.32 + 0.12 * sin(time * 3 * pace), second = move < 0 ? strike : strike * (0.7 + 0.3 * sin(time * 26));
    near.upper.rotation.z = -0.05 - 1 * up + 0.42 * strike + 0.05 * breath; near.fore.rotation.z = 0.04 - 0.62 * up + 0.4 * strike; near.claw.rotation.z = 0.12 + 0.42 * up - 0.4 * strike;
    near.finger.rotation.z = shut + 0.28 * up - 0.5 * strike;
    far.upper.rotation.set(0, PI * (0.8 - 0.62 * second), -0.1 - 1 * up + 0.5 * second + 0.05 * breath); far.fore.rotation.z = -0.2 - 0.5 * up + 0.4 * second; far.claw.rotation.z = 0.1 + 0.4 * up;
    far.finger.rotation.z = shut + 0.24 * up - 0.45 * second;
  });
  // Fast and low, two ways at once.
  kit.stance = (now) => {
    const { time, wind, strike, hit } = now, corner = cornered(now);
    body.rotation.set(0.12, -0.2 + 0.06 * sin(time * 1.7), 0.02 * sin(time * 5.2) + 0.07 * corner - 0.05 * wind + 0.05 * strike - 0.08 * hit);
    body.position.set(4.6 * sin(time * 1.7) * (1 - 0.8 * corner) + 0.5 * corner * sin(time * 29) + 7 * wind - 15 * strike + 6 * hit, 1.2 * abs(sin(time * 5.2)) + 4 * corner, 0);
  };
};

export const deadLightLit: Build = (kit) => {
  const { body, joint, three } = kit;
  kit.wide = 1.3;
  kit.tall = 1.12;
  kit.rest = { health: 1, next0: 1, light: 1 };
  const calm = () => 0, walk = legs(kit, -16, 17, 13);
  front(kit, -7, -13, 12, calm, 0.86);
  // Upright now, whatever is missing.
  const tower = joint(body, 4, -14, -5), top = joint(tower, 0, HIGH * 0.86, 0);
  tower.vessel(slate, 0, 0, 0, [[17, -7], [22.6, -4], [22, 0], [19.6, 1]], 36);
  drum(tower, 0, 0.86, 0.16);
  doorAndWindows(tower, tower);
  for (const [a, h, w] of [[-0.95, 0.3, 7], [0.62, 0.68, 8], [-0.1, 0.5, 5], [-0.75, 0.76, 6]] as const) { const x = wall(h) * sin(a), z = wall(h) * cos(a); tower.rock(["#1a1330", 0, 0.9, 0.02], x, h * HIGH, z, w * 0.7, w * 0.6, 2.4, 7 + w, 0.3, 1); tower.oval(lampGlow(0.55), x, h * HIGH, z + 0.8, w * 0.36, w * 0.24, 2); }
  lampRoom(top, false);
  // It has come up out of the lamp room, and all of its ring burns.
  const its = face(kit, top, 0, 28, 0, 0.72, { rim: ["#fff0c4", 0.1, 0.1, 2, LAMP], rays: 1.2 });
  its.all.rotation.y = -0.1;
  // The beam: light, not a thing, so it is laid on over the dark and never measured.
  const beam = kit.reach(top, -3, 28, 20), fan = new three.BufferGeometry(), points: number[] = [], tints: number[] = [], faces: number[] = [];
  for (const half of [0, 0.2, 0.45, 0.72, 1]) for (const s of [-1, 1]) for (const [x, w, k] of [[0, 4, 1], [-60, 15, 0.5], [-210, 44, 0]] as const) { points.push(x, s * w * half, 0); const f = k * (1 - half) ** 1.4; tints.push(0.8 * f, 0.88 * f, f); }
  for (let i = 0; i < 4; i++) for (const s of [0, 1]) for (const c of [0, 1]) { const a = i * 6 + s * 3 + c, b = a + 6; faces.push(a, a + 1, b, b, a + 1, b + 1); }
  fan.setAttribute("position", new three.Float32BufferAttribute(points, 3)).setAttribute("color", new three.Float32BufferAttribute(tints, 3)).setIndex(faces);
  const shine = new three.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: three.AdditiveBlending, depthWrite: false, side: three.DoubleSide }), rays = new three.Mesh(fan, shine);
  beam.add(rays);
  const great = limb(kit, -20, -14, 17, 0.86), small = limb(kit, 20, -15, 17, 0.5);
  small.upper.rotation.y = PI * 0.82;
  kit.moves((now) => {
    const { time, wind, strike, flares, hit, move, tell } = now;
    looks(its, now, 0.8 * tell("fallen"));
    const held = clamp(tell("light") / 4, 0, 1.25), fallen = tell("fallen"), sweep = move === 1 ? strike : 0, stare = move === 1 ? 0 : max(strike, 0.8 * wind);
    walk.forEach(({ part, side, k }) => { part.rotation.z = side * (0.025 * sin(time * 0.9 + k * 2) - 0.05 * wind + 0.4 * fallen); });
    kit.lamps[LAMP] = (0.55 + 0.05 * sin(time * 11) + 0.4 * held + 0.9 * flares + 0.4 * wind) * (1 - fallen);
    // Round and round, till it has something to look at.
    const round = sin(time * 0.8), facing = clamp(held * 1.1 + stare), turn = mix(round * 0.95, 0.16 + 0.04 * sin(time * 0.6), facing);
    beam.rotation.z = turn - 0.7 * sweep * sin(time * 9);
    beam.scale.set(mix(0.55 + 0.45 * abs(cos(time * 0.8)), 1, facing), 0.8 + 0.35 * held + 0.9 * stare, 1);
    shine.opacity = (0.2 + 0.3 * held + 0.55 * strike + 0.03 * sin(time * 11)) * (1 - fallen);
    its.all.scale.setScalar(0.72 * (1 + 0.05 * held + 0.1 * wind + 0.12 * strike + 0.012 * sin(time * 3)));
    tower.rotation.set(-0.02, 0.3, 0.018 * sin(time * 0.9) - 0.1 * wind + 0.14 * strike - 0.06 * hit - 0.5 * fallen);
    top.rotation.z = 0.05 + 0.02 * sin(time * 1.6) + 0.06 * hit;
    great.upper.rotation.z = -0.25 + 0.05 * sin(time * 0.9) - 0.5 * wind + 0.2 * strike; great.fore.rotation.z = -0.35 - 0.3 * wind + 0.2 * strike; great.claw.rotation.z = 0.35; great.finger.rotation.z = 0.3 + 0.12 * max(0, sin(time * 1.7)) + 0.3 * wind - 0.4 * strike;
    small.upper.rotation.z = -0.2 + 0.05 * sin(time * 1.1) - 0.3 * wind; small.fore.rotation.z = -0.4 - 0.3 * wind; small.finger.rotation.z = 0.3 + 0.15 * sin(time * 2);
  });
  kit.stance = ({ time, wind, strike, hit }) => {
    body.rotation.set(0.06, -0.22, 0.01 * sin(time * 0.9) - 0.03 * hit);
    body.position.set(3 * wind - 7 * strike, 1.4 * sin(time * 0.9) + 3 * wind, 0);
  };
};
