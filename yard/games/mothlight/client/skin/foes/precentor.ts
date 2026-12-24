// Precentor: the choir's master, a wading bird in a long robe. All of it goes into the hand with the baton: neck, crest and
// sleeve follow it round the beat, and the Choristers follow them.

import type { Build, Finish } from "./kit.ts";
import { TAU, bone, clamp, fade, fire, gold, ink, ivory, max, mix, sides, silver, times } from "./kit.ts";

const { sin, cos, abs, PI } = Math;

export const precentor: Build = (kit) => {
  const { body, joint } = kit;
  kit.wide = 1.25;
  kit.rest = { health: 1, next0: 1, company: 2 };
  const silkRobe = fade(["#0f1c4c", 0.18, 0.5, 0.03], ["#2c78cc", 0.2, 0.34, 0.1], 0, 1), lining: Finish = ["#8fd3f2", 0.14, 0.4, 0.14], plumage = fade(["#17307c", 0.24, 0.4, 0.05], ["#4fa3e8", 0.26, 0.3, 0.12], 0, 1);
  // The robe: narrow at the breast, a train behind, one long fold open down the front.
  const robe = joint(body, 4, -48, 0);
  robe.skin(silkRobe, 72, 22, (u, v) => {
    const a = u * TAU, r = mix(8.5, 24, v ** 1.5) * (1 + 0.08 * v * sin(a * 8)), train = 13 * v ** 3 * max(0, sin(a)) ** 2;
    return [r * sin(a) + train, 60 - 60 * v, r * 0.8 * cos(a) - 2 * v];
  }, true, (u, v) => 0.75 + 0.35 * sin(u * TAU * 8) * v - 0.3 * v);
  robe.skin(lining, 6, 14, (u, v) => { const w = (u * 2 - 1) * mix(1.2, 6, v); return [w - 1, 50 - 49 * v, mix(7.6, 18.4, v ** 1.5) + 1.2 - 0.08 * w * w]; }, false);
  for (const side of sides) robe.plume(gold, 0.7, [side * 1.4 - 1, 50, 8.6, 0.7], [side * 3 - 1, 26, 12.4, 1], [side * 6.6 - 1, 1, 19.4, 1.1]);
  times(6, (i) => { const a = -1.3 + i * 0.5; robe.star(sin(a) * 23 + (a > 0 ? 3 : 0), 7 + (i % 2) * 5, cos(a) * 18 + 0.6, i % 2 ? 2.6 : 3.8, gold); });
  // Its breast is all collar: three tiers of gold with blue glass set in them.
  const chest = joint(body, 4, 11, 0);
  chest.oval(plumage, 0, 0, 0, 11.4, 10, 9.6);
  times(3, (i) => chest.vessel(i === 1 ? ["#d08a3c", 0.7, 0.3, 0.1] : gold, 0, 2.6 - i * 3.4, 0, [[7.4 + i * 3.1, 3], [10.8 + i * 3.1, 0], [10.6 + i * 3.1, -1.2], [7 + i * 3, 1]], 36));
  times(9, (i) => { const a = (i - 4) * 0.36; chest.oval(["#69dcff", 0.2, 0.12, 0.55], sin(a) * 15.6, -3.6, cos(a) * 15.6, 1.5, 2.1, 1.1); });
  chest.oval(["#69dcff", 0.2, 0.12, 0.8], 0, -8, 16.4, 2.8, 3.8, 1.6);
  chest.ring(gold, 0, -8, 16.4, 3.8, 0.9);
  // Neck in two joints, so it can bow into a beat.
  const neck = joint(body, 4, 16, 0), upper = joint(neck, 6.5, 14, 0);
  neck.plume(plumage, 1, [0, -4, 0, 7], [5, 5, 0, 4.8], [6.5, 14, 0, 4]);
  upper.plume(plumage, 1, [0, -1, 0, 4], [-0.6, 8, 0, 3.6], [-6, 15, 0, 5]);
  const head = joint(upper, -7.6, 17, 0);
  head.oval(plumage, 0.6, 0, 0, 8.6, 7.6, 7.2, 0.1);
  head.oval(bone, -4, -0.6, 0, 6.4, 5.4, 5.8);
  head.plume(fade(["#8d7750", 0.1, 0.4, 0.04], bone, -44, -14, "x"), 0.7, [-6, 0, 0, 4.8], [-18, -0.6, 0, 3], [-32, -3.4, 0, 1.7], [-43, -8.6, 0, 0.1]);
  const bill = joint(head, -8, -3.4, 0);
  bill.plume(bone, 0.7, [0, 0, 0, 2.6], [-12, -1.2, 0, 1.7], [-29, -4.4, 0, 0.1]);
  for (const side of sides) head.oval(ink, -3.4, 1, side * 5, 4.6, 3.6, 2.6, 0.2);
  const eye = joint(head, -4, 1.2, 7);
  eye.oval(kit.light, 0, 0, 0, 3.4, 2.1, 1.3, 0.24);
  eye.oval(ink, -0.8, 0, 1.2, 0.7, 1.7, 0.5);
  head.plume(gold, 0.7, [-9, 1.6, 6.6, 0.2], [-4, 4, 8, 1], [3, 7, 6, 0.2]);
  const crest = joint(head, 5, 4, 0);
  times(5, (i) => {
    crest.plume(i % 2 ? lining : plumage.to, 0.4, [-3, 0, i - 2, 1.4], [8, 8 - i * 2.6, (i - 2) * 1.4, 1.7], [20 + i, 11 - i * 6, (i - 2) * 1.8, 1.2]);
    crest.oval(i % 2 ? gold : ivory, 20 + i, 11 - i * 6, (i - 2) * 1.8, 2.5, 2.1, 1.2);
  });
  // The conducting arm: a sleeve that hangs like a wing, and a baton with a light at its tip.
  const wing = (z: number, x: number) => {
    const arm = joint(body, x, 15, z), fore = joint(arm, -17, 3, 2);
    arm.plume(silkRobe.to, 0.8, [2, 0, 0, 5.4], [-8, 1, 1, 4.8], [-18, 3, 2, 4.6]);
    fore.plume(silkRobe.to, 0.8, [1, 0, 0, 4.6], [-9, 5, 1, 4.4], [-16, 10, 2, 5]);
    // The hanging of the sleeve, scalloped like primaries.
    const hang = (part: typeof body, x0: number, y0: number, x1: number, y1: number, d0: number, d1: number) => part.skin(silkRobe, 20, 7, (u, v) => {
      const x = mix(x0, x1, u), y = mix(y0, y1, u), drop = mix(d0, d1, u) * (1 + 0.12 * abs(sin(u * PI * 2.5)));
      return [x + 2 * v, y - drop * v, 1.4 * sin(u * 12) * v];
    }, false, (u, v) => 0.95 - 0.5 * v + 0.22 * sin(u * 24) * v);
    hang(arm, 2, 0, -18, 3, 12, 27); hang(fore, 1, 0, -17, 11, 27, 20);
    fore.tube(gold, 20, 5, (t) => { const u = t; return [mix(1, -17, u) + 2, mix(0, 11, u) - mix(27, 20, u) * (1 + 0.12 * abs(sin(u * PI * 2.5))), 1.4 * sin(u * 12)]; }, () => 0.85);
    fore.oval(gold, -17, 10.6, 2, 5.4, 5.4, 4, 0.5);
    return { arm, fore };
  };
  const lead = wing(9, -2), back = wing(-9, 0), hand = joint(lead.fore, -19, 13, 3);
  hand.oval(bone, 0, 0, 0, 3.8, 3.2, 2.8);
  times(3, (i) => hand.plume(bone, 1, [-1, 1 - i, 1, 1.5], [-5, 1.4 - i * 1.8, 2.4, 1.1], [-6.4, -1 - i * 1.4, 1, 0.4]));
  hand.plume(ivory, 1, [5, -3, 0, 1.1], [-6, 3, 0, 0.95], [-27, 14.6, 0, 0.5]);
  hand.oval(gold, 5, -3, 0, 1.9);
  hand.star(-28, 15, 0, 6, fire);
  back.fore.plume(bone, 0.8, [-17, 11, 2, 2.6], [-23, 15, 3, 1.6], [-28, 15, 3, 0]);
  body.plume(silver, 1, [8, -46, 6, 1.6], [2, -47.6, 14, 1.4], [-3, -48.4, 17, 0]);
  kit.moves(({ time, wind, strike, hit, move, tell }) => {
    // Four to the bar: down, in, out, up. With a choir before it, the whole arm; alone, hardly the wrist.
    const lively = mix(0.45, 1, clamp(tell("company"))), t = time * 1.2, x = sin(t * TAU / 4) * 0.5 + sin(t * TAU / 2) * 0.4, y = cos(t * TAU / 2) * 0.55 + 0.25 * sin(t * TAU / 4), note = move === 0 ? strike : 0, beat = move === 0 ? 0 : strike;
    lead.arm.rotation.set(0, 0.24 * x * lively, -0.22 - 0.26 * y * lively - 0.85 * wind + 1.05 * beat - 0.42 * note + 0.3 * hit);
    lead.fore.rotation.set(0, 0.2 * x * lively, -0.12 - 0.34 * y * lively - 0.4 * wind + 0.5 * beat);
    hand.rotation.z = -0.3 * cos(t * TAU / 2 - 0.7) * lively + 0.5 * beat - 0.4 * wind;
    back.arm.rotation.set(0, -0.42, 0.3 * y * lively + 0.32 - 0.6 * wind + 0.3 * strike);
    back.fore.rotation.set(0, 0, 0.2 * y * lively + 0.2);
    neck.rotation.z = 0.05 * y * lively - 0.2 * wind + 0.5 * strike - 0.26 * hit;
    upper.rotation.z = -0.07 * x * lively - 0.14 * wind + 0.2 * strike;
    head.rotation.z = -0.7 * (neck.rotation.z + upper.rotation.z) + 0.05 * y;
    bill.rotation.z = 0.05 + 0.09 * max(0, sin(time * 2.6)) + 0.42 * max(note, 0.6 * beat);
    crest.rotation.z = 0.1 * sin(time * 1.9) + 0.32 * wind - 0.5 * strike;
    crest.scale.setScalar(1 + 0.12 * strike);
    eye.scale.y = max(0.06, (1 - 0.92 * max(0, sin(time * 1.3)) ** 180) * (1 - 0.9 * hit) * (1 - 0.9 * tell("fallen")));
  });
  kit.stance = ({ time, wind, strike, hit }) => {
    body.rotation.set(0.04, -0.32 + 0.04 * sin(time * 0.95), 0.03 * sin(time * 0.95) - 0.07 * wind + 0.15 * strike - 0.14 * hit);
    body.position.set(-4 * strike, 0, 0);
  };
};
