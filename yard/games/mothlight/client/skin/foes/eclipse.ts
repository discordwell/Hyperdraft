// The Eclipse, that put the beacons out: the last fight of every run, in one of three ways (2026-12-24: the owner wants one
// villain, there from the first minute). It stands over the last beacon itself, sits where the lamp was in a lighthouse that
// walks (deadlight.ts), or lies in a whale (whale.ts, swallowed.ts). `face` is what is the same in all of them. Over the beacon
// it turns into the Diamond Ring if you hold light, Totality if you hold none, and at the end the Last Dark, which a held
// light burns a hole in.

import type { Build, Finish, Kit, Now, Part } from "./kit.ts";
import { EYES, PIERCED, TAU, clamp, dice, fade, fire, gold, ink, ivory, max, mix, pearl, sides, times, wardrobe } from "./kit.ts";

const { sin, cos, abs, PI } = Math;
const EDGE = 2, STONE = 3;
const blaze: Finish = ["#e8f0ff", 0.2, 0.12, 1.5, EDGE];

const { shell: VIOLET, light: PINK } = wardrobe(3);
type Face = { readonly all: Part; readonly eye: Part; readonly pupil: Part; readonly corona: Part; readonly dial: Part };
/**
 * The disc, the light of what it covers round its edge, its crown and its one eye, `size` times as large as it stands over
 * the last beacon; under half of that its crown stands still. `rim`: what the light round it is made of, if a lamp of the body's own is to turn it up; `rays`: how long its crown is.
 */
export function face(kit: Kit, parent: Part, x: number, y: number, z: number, size = 1, { rim = fire, rays = 1 }: { readonly rim?: Finish; readonly rays?: number } = {}): Face {
  const all = kit.joint(parent, x, y, z), { joint } = kit;
  all.scale.setScalar(size);
  const still = size < 0.5, dial = still ? all : joint(all, 0, 0, -5), corona = still ? all : joint(all, 0, 0, -8), [back, behind] = still ? [-5, -8] : [0, 0];
  dial.ring(gold, 0, 0, back, 43, 0.94);
  dial.ring(PINK, 0, 0, back, 41, 0.38);
  const marks = still ? 20 : 40;
  times(marks, (i) => { const a = (i * TAU) / marks; dial.oval(i % 2 ? gold : rim, sin(a) * 43, cos(a) * 43, back + 0.3, 1, i % 2 ? 3 : 6, 1, -a); });
  times(24, (i) => {
    const a = (i * PI) / 12, long = 36 + (i % 2 ? 14 : 24) * rays, mid = 36 + 9 * rays;
    corona.plume(i % 2 ? VIOLET : gold, 0.6, [sin(a) * 36, cos(a) * 36, behind, 5], [sin(a + 0.04) * mid, cos(a + 0.04) * mid, behind, 3], [sin(a + 0.14) * long, cos(a + 0.14) * long, behind, 0]);
  });
  all.oval(rim, 0, 0, 0, 40, 40, 8);
  all.oval(ink, 3, -2, 5, 38, 38, 11);
  times(12, (i) => { const a = (i * PI) / 6; all.star(sin(a) * 32, cos(a) * 30, 15, i % 2 ? 2 : 4, PINK); });
  for (const s of sides) all.plume(gold, 0.4, [-30, 0, 19, 0], [0, s * 16, 19, 2], [30, 0, 19, 0]);
  const eye = joint(all, 0, 0, 18);
  eye.plume(ivory, 0.66, [-29, 0, 0, 0], [-13, 0, 0, 11], [0, 0, 0, 15], [13, 0, 0, 11], [29, 0, 0, 0]);
  const pupil = joint(eye, -4, 0, 8);
  pupil.oval(VIOLET, 0, 0, 0, 13, 13, 7);
  pupil.ring(PINK, 0, 0, 5, 10, 1.2);
  pupil.oval(ink, 0, 0, 7, 4, 12, 2);
  pupil.star(-4, 5, 9, 5);
  return { all, eye, pupil, corona, dial };
}
/** It looks about, blinks, and narrows its eye on a blow. `lids`: how far down they are, 0 to 1. */
export function looks({ all, eye, pupil, corona, dial }: Face, { time, strike, hit }: Now, lids = 0): void {
  if (dial !== all) dial.rotation.z = time * 0.11 + strike * 0.35;
  if (corona !== all) corona.rotation.z = -0.09 * time - strike * 0.45;
  pupil.position.x = -4 + sin(time * 1.6) * 2 - strike * 3;
  pupil.scale.x = 1 - strike * 0.42;
  eye.scale.y = max(0.05, (1 - 0.93 * max(0, sin(time * 1.16)) ** 160 * (1 - strike) - hit * 0.85 + strike * 0.25) * (1 - lids));
}

/** Over the last beacon, as itself. */
export const lastEclipse: Build = (kit) => {
  const { body, joint } = kit;
  // It fills its place both ways.
  kit.fills = true;
  const its = face(kit, body, 0, 0, 0);
  const veils = sides.map((s) => {
    const veil = joint(body, s * 17, -19, 8);
    times(4, (i) => {
      const reach = 14 + i * 9;
      veil.plume(i % 2 ? pearl : VIOLET, 0.63, [0, 0, -i, 6], [s * reach, 8 * i - 14, -i, 6], [s * (reach + 11), 14 * i - 20, -i, 3], [s * (reach + 6), 19 * i - 36, -i, 0]);
      veil.oval(PINK, s * reach, 8 * i - 14, 4 - i, 1.25);
    });
    return { veil, s };
  });
  body.star(0, -30, 17, 12);
  kit.moves((now) => {
    looks(its, now);
    for (const { veil, s } of veils) veil.rotation.z = s * (0.12 * sin(now.time * 1.8) - 0.55 * now.strike);
  });
};

export const diamondRing: Build = (kit) => {
  const { body, joint, three } = kit;
  kit.wide = 1.3;
  kit.float = 0.02;
  kit.rest = { health: 1, next0: 1, spines: 2 };
  const black = fade(["#020106", 0, 0.95, 0], ["#1b1240", 0, 0.8, 0.05], 0, 1), glass: Finish = ["#bcd2ff", 0.6, 0.06, 0.35, EDGE], roll = dice(17);
  const disc = joint(body, 0, 0, 0);
  disc.oval(black, 0, 0, -1, 32, 32, 7);
  disc.ring(blaze, 0, 0, 0, 33.4, 1.2);
  disc.ring(["#7f9ff0", 0.3, 0.2, 0.8, EDGE], 0, 0, -1, 36, 0.7);
  // What it had for an eye has narrowed to a cut.
  const eye = joint(disc, -3, 0, 6);
  eye.oval(["#8fa6e8", 0.3, 0.2, 0.5], 0, 0, 0, 16, 4.6, 1.4, -0.06);
  eye.oval(["#e6eeff", 0.1, 0.2, 0.8, EYES], 0, 0, 0.8, 14.4, 3.4, 1.4, -0.06);
  const pupil = joint(eye, 0, 0, 2);
  pupil.oval(ink, 0, 0, 0.4, 1.4, 3.2, 0.8);
  disc.plume(blaze, 0.6, [-24, 10.6, 3, 0.2], [-6, 9, 7, 1.4], [15, 3.6, 5.4, 0.2]);
  // Shards of light, in two rings that turn against each other: four-sided, cut to a point at both ends.
  const shard = (part: Part, a: number, from: number, to: number, wide: number) => {
    const g = new three.ConeGeometry(wide, (to - from) * 0.72, 4, 1), h = new three.ConeGeometry(wide, (to - from) * 0.28, 4, 1);
    g.translate(0, from + (to - from) * 0.64, 0); h.rotateX(PI).translate(0, from + (to - from) * 0.14, 0);
    for (const s of [g, h]) { const flat = s.toNonIndexed(); flat.computeVertexNormals(); part.shape(flat.scale(1, 1, 0.6).rotateZ(-a), glass); }
  };
  const near = joint(body, 0, 0, 2), far = joint(body, 0, 0, -4);
  times(16, (i) => shard(near, (i / 16) * TAU + roll() * 0.12, 37, 48 + (i % 4 === 0 ? 17 : i % 2 ? 2 : 8) + roll() * 3, i % 4 === 0 ? 3 : 2.1));
  times(22, (i) => shard(far, ((i + 0.5) / 22) * TAU + roll() * 0.1, 37.6, 45 + (i % 3) * 4 + roll() * 3, 1.6));
  // The diamond, on the edge of it nearest you.
  const stone = joint(body, -23.6, 23.6, 5), cut = joint(stone, 0, 0, 0), rays = joint(stone, 0, 0, 9);
  const facets: readonly (readonly [number, number])[] = [[0, 9.4], [6.4, 9.4], [11.6, 4], [0, -12.6]];
  const gem = new three.LatheGeometry(facets.map(([r, y]) => new three.Vector2(r, y)).reverse(), 8).toNonIndexed();
  gem.computeVertexNormals();
  cut.shape(gem, ["#78a2f6", 0.7, 0.03, 0.3, STONE]);
  times(8, (i) => { const a = (i / 8) * TAU; cut.plume(["#ffffff", 0, 0.2, 0.6, STONE], 1, [11.6 * sin(a), 4, 11.6 * cos(a), 0.34], [6.4 * sin(a), 9.4, 6.4 * cos(a), 0.34]); });
  cut.rotation.x = 0.5;
  for (const [a, long, w] of [[0, 36, 1], [PI / 2, 36, 1], [PI / 4, 21, 0.7], [-PI / 4, 21, 0.7]] as const) for (const s of sides) rays.plume(["#dfe9ff", 0, 0.2, 0.86, STONE], 0.5, [0, 0, 0, w * 1.6], [s * long * 0.3 * cos(a), s * long * 0.3 * sin(a), 0, w * 0.6], [s * long * cos(a), s * long * sin(a), 0, 0]);
  kit.moves(({ time, wind, strike, flares, hit, move, tell }) => {
    const flare = move === 1 ? max(wind * 0.6, strike) : 0, glitter = move === 0 ? strike : 0, fallen = tell("fallen"), jab = max(hit, 0.8 * glitter), beat = 0.5 + 0.5 * sin(time * 2.6);
    kit.lamps[EDGE] = (0.85 + 0.12 * sin(time * 5) + 0.7 * flares + 0.5 * hit) * (1 - fallen);
    kit.lamps[STONE] = (0.85 + 0.25 * beat + 1.3 * flare + 0.4 * glitter) * (1 - fallen);
    near.rotation.z = -time * 0.32 - 2.4 * glitter; far.rotation.z = time * 0.22 + 1.8 * glitter;
    near.scale.setScalar(1 + 0.02 * beat - 0.05 * wind + 0.24 * jab - 0.5 * fallen); far.scale.setScalar(1 + 0.02 * (1 - beat) - 0.05 * wind + 0.17 * jab - 0.5 * fallen);
    cut.rotation.y = time * 0.9 + 3 * strike;
    stone.scale.setScalar(1.28 + 0.06 * beat + 0.9 * flare + 0.2 * hit - 0.9 * fallen);
    rays.rotation.z = 0.12 * sin(time * 0.7) + 0.6 * glitter;
    rays.scale.setScalar(0.85 + 0.2 * beat + 0.5 * flare);
    eye.scale.y = max(0.05, (1 - 0.94 * max(0, sin(time * 0.9)) ** 160) * (1 - 0.9 * hit) * (1 + 0.5 * wind) * (1 - fallen));
    pupil.position.x = -4 + 2 * sin(time * 0.6) - 3 * strike;
    disc.scale.setScalar(1 - 0.03 * hit);
  });
  kit.stance = ({ time, wind, strike, hit }) => {
    body.rotation.set(0.04, -0.3 + 0.1 * sin(time * 0.6), 0.02 * sin(time) + 0.1 * hit);
    body.position.set(7 * wind - 14 * strike, 2 * sin(time * 1.1), 0);
  };
};

export const totality: Build = (kit) => {
  const { body, joint } = kit;
  kit.wide = 1.3;
  kit.float = 0.01;
  // Small hits go into it and are not heard of again.
  kit.tough = 0.3;
  kit.rest = { health: 1, next0: 1 };
  const matt = fade(["#020106", 0, 1, 0], ["#1a1348", 0, 1, 0.05], 0, 1), crown = fade(["#120a26", 0, 0.9, 0.02], ["#8a55dc", 0, 0.7, 0.6], 0, 1), roll = dice(29);
  // The crown first, behind: slow streamers, longest at its waist.
  const coronas = [joint(body, 0, 0, -9), joint(body, 0, 0, -13)];
  times(34, (i) => {
    const a = (i / 34) * TAU + roll() * 0.1, waist = abs(sin(a)) ** 3, long = 50 + 5 * roll() + 13 * waist + (i % 4 === 0 ? 6 : 0), bend = (roll() - 0.5) * 0.36, r0 = 34;
    coronas[i % 2]!.tube(crown, 9, 6, (t) => { const r = mix(r0, long, t), b = a + bend * t * t; return [r * sin(b), r * cos(b), 0]; }, (t) => 5.6 * (1 - t) ** 1.2 + 0.03, 0.25, (t) => 0.9 - 1.1 * t);
  });
  const disc = joint(body, 0, 0, 0);
  disc.skin(matt, 72, 14, (u, v) => { const a = -u * TAU, p = v * PI * 0.62; return [40 * sin(p) * sin(a), 40 * sin(p) * cos(a), 15 * cos(p)]; }, true, (u, v) => 0.12 + 0.9 * max(0, cos(u * TAU - 0.7)) * v ** 2);
  // It closed like a lid: three heavy plates, one over another.
  times(3, (i) => disc.tube(["#08060f", 0, 1, 0], 60, 5, (t) => { const a = t * TAU, r = 37 - i * 8.6; return [r * cos(a) + i * 1.6, r * sin(a) - i * 1.1, 15 * Math.sqrt(1 - (r / 40) ** 2) + 0.2]; }, () => 0.8));
  const eyes = joint(disc, -4, 5, 14.6);
  for (const side of sides) {
    eyes.plume(["#d9c8ff", 0, 0.3, 1.25, EYES], 0.6, [side * 4.4, -1.8, 0.6, 0.2], [side * 11, 0, 0.8, 1.35], [side * 20, 2.6, -1, 0.15]);
  }
  kit.moves(({ time, wind, strike, hit, tell }) => {
    const slow = sin(time * 0.45), fallen = tell("fallen");
    coronas.forEach((c, i) => { c.rotation.z = (i ? -1 : 1) * (time * 0.05 + 0.03 * slow) + (i ? -0.2 : 0.2) * strike; c.scale.setScalar(1 + 0.03 * sin(time * 0.8 + i * 2) - 0.09 * wind + 0.12 * strike - 0.2 * fallen); });
    // A blow dents it by a hand's breadth, and it comes back.
    disc.scale.set(1 - 0.02 * hit, 1 - 0.02 * hit, 1 - 0.3 * hit);
    disc.rotation.z = 0.05 * slow;
    eyes.scale.y = max(0.1, (0.75 + 0.2 * sin(time * 0.7)) * (1 - 0.95 * max(0, sin(time * 0.5)) ** 120) + 1.3 * wind + 0.9 * strike) * (1 - 0.95 * fallen);
    eyes.position.x = -4 + 1.6 * sin(time * 0.33);
  });
  kit.stance = ({ time, wind, strike, hit }) => {
    body.rotation.set(0.05 + 0.12 * strike, -0.3 + 0.05 * sin(time * 0.3), 0);
    body.position.set(8 * wind - 17 * strike + 0.8 * hit, 1.6 * sin(time * 0.55) + 5 * wind - 3 * strike, 0);
    body.scale.setScalar(1 + 0.05 * wind + 0.03 * strike);
  };
};

const STARS = 2, GROUPS = 7;

export const lastDark: Build = (kit) => {
  const { body, joint } = kit;
  kit.wide = 2;
  kit.float = 0;
  kit.tough = 0.55;
  kit.rest = { health: 1, next0: 1 };
  const dark = fade(["#09063a", 0, 0.75, 0.03, PIERCED], ["#4a30b8", 0, 0.55, 0.16, PIERCED], 0, 1), far = fade(["#060428", 0, 0.9, 0.03, PIERCED], ["#2c2090", 0, 0.7, 0.14, PIERCED], 0, 1), arm = fade(["#0b0730", 0, 0.75, 0.03], ["#4b34b4", 0, 0.6, 0.15], 0, 1), roll = dice(77);
  /** A great torn cloak of night: `u` from one wingtip to the other. Its shoulders stand up in rags, and its edges catch what light there is. */
  const cloak = (part: Part, paint: typeof dark, wide: number, top: number, foot: number, z: number, seed: number) => {
    const at = (u: number, v: number) => {
      const k = (u - 0.5) * 2, out = abs(k), rag = abs(((out * 4.4 + seed) % 1) * 2 - 1) ** 1.6, ridge = top - 6 * out - 30 * out ** 3.4 + 13 * rag * clamp(out * 3 - 0.7) * (1.15 - out);
      const tail = abs(((u * 9 + seed) % 1) * 2 - 1) ** 0.8 * 13 + 4 * sin(u * 47 + seed), hem = foot + 24 * out ** 1.7 - tail;
      return [k * wide * (1 + 0.06 * sin(v * 3)), mix(ridge, Math.min(hem, ridge - 1), v), z + 13 * out ** 2 - 16 * (1 - out) * (v - 0.4) ** 2 + (1 + 3 * v) * sin(u * PI * 11 + seed)] as const;
    };
    part.skin(paint, 120, 18, at, false, (u, v) => 0.58 - 0.5 * v + 0.34 * sin(u * PI * 11 + seed) * (0.3 + v * 0.7) + 0.5 * max(0, 1 - v * 7));
    for (const v of [0, 1]) part.tube(["#6f7ee0", 0.2, 0.3, 0.45], 120, 4, (t) => at(t, v), (t) => 0.6 * sin(t * PI) ** 0.5 + 0.03);
  };
  const behind = joint(body, 4, 0, -14), front = joint(body, 0, 0, 0);
  cloak(behind, far, 92, 36, -32, 0, 0.62);
  cloak(front, dark, 74, 26, -36, 0, 0.15);
  // Its stars, seven handfuls, that go out as it fails.
  const set: (readonly [number, number])[] = [];
  times(110, (i) => {
    const k = (roll() * 2 - 1) * 0.92, y = mix(24 - 40 * abs(k) ** 3, -26 + 22 * k * k, roll()), size = 1.2 + 3.4 * roll() ** 2.6, tint: Finish = [i % 4 === 0 ? "#ffdfa0" : i % 3 ? "#cfdcff" : "#b99cff", 0.1, 0.2, 1.25, STARS + (i % GROUPS)];
    if ((abs(k * 74 + 6) < 17 && abs(y + 6) < 15) || set.some(([x, o]) => Math.hypot(x - k * 74, o - y) < 6)) return;
    set.push([k * 74, y]);
    front.glint(k * 74, y, 15 + 9 * k * k, size > 1.7 ? size * 1.5 : 1.3, tint);
  });
  // The last of the ring hangs about its head in pieces.
  const halo = joint(body, -7, 33, -4);
  for (const [from, to] of [[0.2, 1.25], [1.55, 2.2], [2.6, 3.7], [4.3, 4.9]] as const) halo.tube(["#aab8ea", 0.4, 0.2, 0.55], 20, 7, (t) => { const a = mix(from, to, t); return [24 * cos(a), 24 * sin(a), 0]; }, (t) => 1.5 * sin(t * PI) ** 0.4 + 0.05);
  const neck = joint(body, -5, 24, 4), head = joint(neck, -3, 9, 9);
  head.skin(arm, 48, 22, (u, v) => { const a = u * TAU, p = v * PI, r = 17 * sin(p) ** 0.85 * (1 + 0.1 * sin(a * 5) * v); return [r * sin(a) * 1.16, 14.5 * cos(p) - (v > 0.7 ? 14 * (v - 0.7) * (1 + sin(a * 7)) : 0), r * 0.8 * cos(a)]; }, true, (u, v) => 0.5 - 0.35 * v + 0.35 * max(0, cos(u * TAU + 0.8)));
  for (const side of sides) times(3, (i) => head.plume(arm.to, 0.6, [side * (8 + i * 3.4), 10 - i * 4, -2, 4.4], [side * (15 + i * 4.6), 17 - i * 5, -4, 2.6], [side * (20 + i * 7), 26 - i * 9, -5, 0]));
  const eyes = joint(head, -1, 0, 13);
  for (const side of sides) {
    head.oval(ink, -1 + side * 8.4, 0, 11, 7.6, 4.8, 2.6, side * 0.26);
    eyes.oval(["#e6eeff", 0.1, 0.2, 0.86, EYES], side * 8.4, 0, 1.2, 6.2, 3.1, 1.6, side * 0.26);
    eyes.oval(ink, side * 8.4 - 1.2, -0.3, 2.8, 1.1, 2.7, 0.5);
  }
  // Two hands, as wide as the stage.
  const hands = sides.map((side) => {
    const upper = joint(body, side * 36, 12, 8), fore = joint(upper, side * 22, -14, 12), hand = joint(fore, side * 4 - 5, -16, 8);
    upper.tube(arm, 14, 14, (t) => [side * 22 * t, 7 * sin(t * PI) - 14 * t, 12 * t], (t) => 8.4 - 2.4 * t, 0.85, (_, a) => 0.4 + 0.5 * cos(a));
    fore.tube(arm, 12, 14, (t) => [(side * 4 - 5) * t + side * 4 * sin(t * PI), -16 * t, 8 * t], (t) => 6 - 0.8 * t, 0.85, (_, a) => 0.4 + 0.5 * cos(a));
    hand.oval(arm.to, 0, -1, 0, 9, 7.6, 4.6);
    const fingers = [joint(hand, 0, -5, 1), joint(hand, 0, -5, 1)];
    times(5, (i) => {
      const k = i - 2, thumb = i === (side === 1 ? 0 : 4), x = k * 3.8, long = thumb ? 0.72 : 1 - abs(k) * 0.07;
      const f = fingers[i % 2]!;
      f.plume(arm.to, 0.85, [x, thumb ? 4 : 0, 0, 3], [x * 1.9, -8 * long, 5, 2.7], [x * 2.2, -19 * long, 7, 2.1], [x * 2.1, -29 * long, 5, 1.2]);
      f.oval(["#33207a", 0, 0.5, 0.14], x * 1.9, -8 * long, 5.6, 3.1);
      f.plume(["#cdd8f8", 0.5, 0.18, 0.4], 0.8, [x * 2.13, -26 * long, 5.8, 1.7], [x * 2.05, -31 * long, 4.6, 1.1], [x * 1.8, -37 * long, 1.4, 0]);
    });
    return { upper, fore, hand, fingers, side };
  });
  kit.moves(({ time, wind, strike, hit, tell }) => {
    const held = clamp(tell("light") / 3), fallen = tell("fallen"), health = tell("health"), slow = sin(time * 0.6);
    kit.hole.set(-4, -5, 25 * held * (1 + 0.05 * sin(time * 5)) + 60 * fallen);
    kit.thin.value = clamp(0.1 * (1 - health) + 0.95 * fallen + 0.06 * hit, 0, 0.98);
    times(GROUPS, (i) => {
      const on = clamp(health * GROUPS * 1.04 - i), dying = on > 0 && on < 1 ? 0.6 + 0.4 * sin(time * 13) : 1;
      kit.lamps[STARS + i] = on ** 0.7 * dying * (0.8 + 0.28 * sin(time * (1.2 + i * 0.3) + i * 2)) * (1 - fallen);
    });
    front.rotation.z = 0.012 * slow; behind.rotation.z = -0.018 * slow;
    front.scale.set(1 + 0.025 * slow + 0.05 * wind - 0.03 * held, 1 + 0.02 * sin(time * 0.8) + 0.05 * wind, 1);
    behind.scale.set(1 + 0.02 * sin(time * 0.6 + 2) + 0.07 * wind, 1 + 0.03 * slow + 0.07 * wind, 1);
    neck.rotation.set(0.12 * strike - 0.16 * held, 0, 0.05 * sin(time * 0.5) + 0.12 * strike - 0.14 * held - 0.1 * hit);
    head.position.set(-3 - 7 * strike + 5 * held, 9 + 1.4 * slow + 4 * wind - 4 * strike, 9);
    halo.rotation.z = time * 0.09;
    halo.position.set(-7 + 5 * held, 33 + 1.4 * slow + 3 * wind, -4);
    eyes.scale.y = max(0.08, (1 - 0.95 * max(0, sin(time * 0.62)) ** 130) * (1 - 0.8 * hit) * (1 - 0.5 * held) * (1 + 0.35 * wind) * (1 - 0.95 * fallen));
    hands.forEach(({ upper, fore, hand, fingers, side }) => {
      const near = side === -1 ? 1 : 0.55, late = sin(time * 0.6 - 0.9 - side);
      upper.rotation.set(0, -side * 0.12, side * (0.05 * late + 0.7 * wind * near + 0.25 * held) - 0.34 * strike * near);
      fore.rotation.set(-0.2 * strike, 0, side * (0.06 * late + 0.55 * wind * near + 0.9 * held) - 0.4 * strike * near);
      hand.rotation.set(-0.12 + 0.1 * late + 0.5 * wind - 0.3 * strike, 0, side * (0.08 * late + 0.2 * held));
      fingers.forEach((f, i) => { f.rotation.x = 0.1 * sin(time * 1.1 + i * 1.5 + side) - 0.55 * wind + 0.55 * strike; f.scale.x = 1 + 0.2 * wind + 0.12 * held; });
    });
  });
  // It stands over you; a light in your hand makes it straighten up.
  kit.stance = ({ time, wind, strike, hit, tell }) => {
    const held = clamp(tell("light") / 3);
    body.rotation.set(0.1 + 0.1 * strike - 0.1 * held, -0.16 + 0.03 * sin(time * 0.4), 0.05 + 0.015 * sin(time * 0.6) - 0.05 * wind + 0.08 * strike - 0.07 * held - 0.03 * hit);
    body.position.set(-15 * strike + 8 * held + 4 * wind, 1.5 * sin(time * 0.6) + 4 * wind - 5 * strike, 0);
  };
};
