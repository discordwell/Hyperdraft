// Chorister: a small round face over a ruff, singing for its life. In company they lean close and sing out; alone, one
// hardly dares hum, until you strike it hard and it sings that back.

import type { Build, Finish } from "./kit.ts";
import { TAU, blink, bone, clamp, fade, gold, ink, ivory, mix, sides, times } from "./kit.ts";

const { sin, cos, abs, max } = Math;

export const chorister: Build = (kit) => {
  const { body, joint } = kit;
  kit.tall = 0.86;
  kit.wide = 0.95;
  kit.float = 0.05;
  kit.rest = { health: 1, next0: 1, company: 2 };
  const linen = fade(["#5c78b8", 0.08, 0.6, 0.05], ["#e8f0ff", 0.06, 0.45, 0.14], 0, 1), gown = fade(["#132358", 0.16, 0.5, 0.03], ["#3b7fd8", 0.18, 0.36, 0.1], 0, 1);
  // The gown trails off in ribbons under a surplice that opens and shuts like a jelly's bell.
  const bell = joint(body, 0, 4, 0), ribbons = Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * TAU + 0.5, part = joint(body, sin(a) * 9, -14, cos(a) * 8), long = 24 + 7 * abs(sin(i * 2.3));
    part.plume(gown.to, 0.36, [0, 4, 0, 4.4], [sin(a) * 4 + 1, -long * 0.35, 0, 4], [sin(a) * 2 - 2, -long * 0.7, 0, 2.6], [sin(a) * 5, -long, 0, 0]);
    return part;
  });
  bell.skin(gown, 54, 9, (u, v) => { const a = u * TAU, r = mix(5, 17, v ** 0.8) * (1 + 0.08 * v * sin(a * 9)); return [r * sin(a), 6 - 33 * v + 2.2 * v * sin(a * 9), r * 0.9 * cos(a)]; }, true, (u, v) => 0.8 + 0.3 * sin(u * TAU * 9) * v - 0.4 * v);
  bell.skin(linen, 60, 9, (u, v) => { const a = u * TAU, r = mix(6, 21, v ** 0.75) * (1 + 0.09 * v * sin(a * 10)); return [r * sin(a), 7 - 22 * v + 2.6 * v * v * sin(a * 10), r * 0.92 * cos(a)]; }, true, (u, v) => 0.9 + 0.3 * sin(u * TAU * 10) * v - 0.3 * v);
  bell.tube(gold, 80, 5, (t) => { const a = -t * TAU, r = 21 * (1 + 0.09 * sin(a * 10)); return [r * sin(a), -15 + 2.6 * sin(a * 10), r * 0.92 * cos(a)]; }, () => 0.75);
  const arms = sides.map((side) => {
    const arm = joint(bell, side * 11, 2, 4);
    arm.skin(linen, 26, 6, (u, v) => { const a = u * TAU, r = mix(3, 6.6, v) * (1 + 0.1 * v * sin(a * 5)); return [side * 14 * v + 0.5 * r * cos(a), -4 * v + r * sin(a), 4 * v + 0.5 * r * cos(a)]; }, true, (u, v) => 0.9 + 0.2 * sin(u * TAU * 5) * v);
    arm.oval(bone, side * 15, -4.4, 4.6, 3.2, 2.8, 2.6);
    return { arm, side };
  });
  // A pleated ruff, wide as its shoulders, with one small bell at the throat.
  const head = joint(body, 0, 13, 0);
  for (const [r, y, k] of [[21, -1.4, 22], [17.4, 1.6, 20]] as const) {
    head.skin(linen, k * 8, 5, (u, v) => { const a = u * TAU, w = mix(5, r, v); return [w * sin(a), y + 3.4 * v * sin(a * k) * 0.72 - 1.6 * v, w * 0.92 * cos(a)]; }, true, (u, v) => 0.6 + 0.55 * sin(u * TAU * k) * v);
  }
  const jingle = joint(head, 0, -5, 20);
  jingle.oval(gold, 0, -3.6, 0, 3.8);
  jingle.ring(gold, 0, 0.8, 0, 1.6, 0.6);
  jingle.block(ink, 0, -5, 3.2, 4.4, 0.9, 1, 0.2);
  // The face: bare bone, hollow round the eyes, and most of it mouth.
  const face = joint(head, 0, 18, 1);
  face.oval(bone, 0, 0, 0, 18, 17.4, 16);
  /** How far down the cap comes: over the back of the head, clear of the eyes. */
  const rim = (a: number) => 1.5 - 0.46 * cos(a);
  face.skin(gown, 40, 10, (u, v) => { const a = u * TAU, p = v * rim(a), r = 18.9 * sin(p); return [r * sin(a), 18.4 * cos(p), r * 0.92 * cos(a) - 0.8]; }, true, (_, v) => 1 - 0.6 * v);
  face.tube(gold, 40, 6, (t) => { const a = -t * TAU, p = rim(a), r = 19 * sin(p); return [r * sin(a), 18.4 * cos(p) + 0.4, r * 0.92 * cos(a) - 0.6]; }, () => 1.1);
  face.star(0, 13, 14.6, 5);
  const eyes = joint(face, 0, 1.6, 14.4), mouth = joint(face, 0, -8.4, 13.6);
  for (const side of sides) {
    face.oval(["#6a7294", 0.05, 0.7, 0.02], side * 7.4, 1.6, 12, 5, 4.4, 3.4, side * 0.2);
    face.oval(ink, side * 7.4, 1.4, 13, 4, 3.4, 2.8, side * 0.2);
    eyes.oval(kit.light, side * 7.2 - 0.4, 0, 0.9, 2.5, 2.3, 1.2);
    face.plume(ivory, 0.7, [side * 3, 7, 15.4, 0.3], [side * 7.6, 8, 13.8, 1.1], [side * 11.6, 5, 11.6, 0.3]);
    face.oval(["#f3a6a0", 0.05, 0.6, 0.12], side * 11, -4, 11, 2.4, 1.6, 1.6);
  }
  mouth.oval(ink, 0, 0, 0, 5.4, 6, 3);
  mouth.ring(["#b98f86", 0.05, 0.5, 0.06], 0, 0, 1.5, 5.4, 1.1);
  mouth.oval(["#c4475a", 0.05, 0.4, 0.14], 0, -3.4, 1.6, 3, 1.8, 1.4);
  kit.moves(({ time, wind, strike, hit, tell }) => {
    // They bob to one beat and sing round after round, each coming in a little after the last.
    const loud = clamp(max(0.2, tell("company") * 0.42, tell("echoes") / 10)), t = time - 0.42 * tell("nth"), beat = sin(time * 2.4), song = 0.5 + 0.5 * sin(t * 2.4) * sin(t * 1.1 + 1);
    const wide = mix(0.34, 0.82, loud) + 0.38 * song * mix(0.3, 1, loud) + 0.75 * strike - 0.25 * wind;
    mouth.scale.set(0.72 + 0.34 * wide, max(0.12, wide * (1 - 0.8 * hit)), 1);
    face.rotation.set(-0.1 * loud - 0.16 * strike + 0.14 * wind + 0.2 * hit, 0.05 * sin(t * 0.8), 0.05 * beat);
    eyes.scale.y = max(0.08, (1 - 0.94 * blink(t, 1)) * (1 - 0.95 * hit) * mix(1, 0.62 + 0.38 * sin(t * 2.4 + 2), loud * 0.6) * (1 - 0.92 * tell("fallen")));
    head.position.y = 13 + 0.8 * beat;
    jingle.rotation.z = 0.3 * sin(time * 4.8) * loud + 0.5 * strike;
    const open = 1 + 0.07 * beat + 0.12 * strike;
    bell.scale.set(open, 2 - open, open);
    ribbons.forEach((part, i) => { part.rotation.z = 0.16 * sin(time * 2.4 - 0.8 + i) - 0.35 * strike; part.rotation.x = 0.1 * cos(time * 2.4 + i); });
    for (const { arm, side } of arms) arm.rotation.z = side * (0.1 + 0.3 * loud + 0.12 * beat + 0.7 * strike - 0.4 * wind);
  });
  kit.stance = ({ time, wind, strike, hit, tell }) => {
    const row = tell("company"), lean = row > 0.1 ? (tell("nth") - row / 2) * 0.16 * clamp(row) : 0;
    body.rotation.set(0.04, -0.26 + 0.05 * sin(time * 1.2), lean + 0.05 * sin(time * 1.2) + 0.22 * strike - 0.12 * wind - 0.25 * hit);
    body.position.set(-10 * lean, 3.4 * sin(time * 2.4), 0);
  };
};
