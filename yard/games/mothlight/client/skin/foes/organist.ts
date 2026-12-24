// The Organist: the thin player who sat inside. Four hands on a row of keys that floats without its organ. Each of its three
// moves is a way of holding them, and every card you play sends them to the next.

import type { Build, Finish, Part } from "./kit.ts";
import { TAU, clamp, fade, gold, ink, ivory, max, mix, sides, times } from "./kit.ts";

const { sin, cos, abs, PI } = Math;
type Hold = readonly [x: number, y: number, z: number];

/** Where its four hands are for Bass, Rest and Trill: the near pair, then the far. The keys lie along y -14, from x -46 to 30. */
const HELD: readonly (readonly [Hold, Hold, Hold, Hold])[] = [
  [[-41, -10, 14], [-28, -10, 16], [-35, -5, 4], [-20, -8, 4]],
  [[-13, 12, 17], [-3, 9, 18], [-24, 46, 2], [32, 44, 0]],
  [[-32, -5, 16], [24, -5, 16], [-46, 10, 2], [38, 10, 2]],
];
const SHOULDERS: readonly Hold[] = [[-9, 19, 5], [11, 19, 5], [-9, 12, 1], [11, 12, 1]];

export const organist: Build = (kit) => {
  const { body, joint, three } = kit;
  kit.wide = 1.3;
  kit.float = 0.02;
  kit.rest = { health: 1, next0: 1 };
  const cloth = fade(["#101d54", 0.16, 0.5, 0.03], ["#2f6cc8", 0.2, 0.36, 0.1], 0, 1), lining: Finish = ["#b03a55", 0.12, 0.42, 0.1], pale: Finish = ["#cfe0ee", 0.06, 0.4, 0.14], shirt: Finish = ["#eef3f6", 0.05, 0.45, 0.16];
  const man = joint(body, 1, 0, 0), chest = joint(man, 0, -2, 0);
  // The tailcoat, cut away in front, its tails torn to ribbons and hanging where legs would be.
  chest.skin(cloth, 44, 12, (u, v) => {
    const a = u * TAU, r = mix(12.4, 7.4, sin(v * PI * 0.5)) * (1 + 0.03 * sin(a * 5));
    return [r * sin(a), 24 - 30 * v, r * 0.72 * cos(a)];
  }, true, (u, v) => 0.62 + 0.36 * cos(u * TAU + 0.7) - 0.2 * v);
  chest.skin(shirt, 8, 10, (u, v) => { const w = (u * 2 - 1) * mix(5.6, 1.2, v); return [w - 0.6, 23.4 - 25 * v, mix(8.8, 6.6, v) + 0.9 - 0.05 * w * w]; });
  for (const side of sides) {
    chest.plume(cloth.to, 0.3, [side * 4, 25, 8, 2], [side * 7.4, 16, 9.6, 3], [side * 4, 5, 8.4, 1.6], [side * 1.4, -2, 7.6, 0.4]);
    chest.plume(gold, 0.6, [side * 4.6, 25.4, 9, 0.4], [side * 9.4, 17, 9.8, 0.6], [side * 5, 4, 9.4, 0.6], [side * 1.6, -3, 8.2, 0.3]);
    chest.oval(cloth.to, side * 10.6, 21, 0, 4.4, 4, 4.4);
    chest.plume(ink, 0.5, [side * 0.6, 25, 9.8, 1], [side * 4.4, 26.4, 10, 2], [side * 5, 23.4, 10, 0.6]);
  }
  times(3, (i) => chest.oval(gold, -0.6, 15 - i * 5.4, 9.3 - i * 0.6, 1.1));
  const tails = [0, 1, 2].map(() => joint(chest, 0, -4, 0));
  times(7, (i) => {
    const x = (i - 3) * 2.7, z = i % 2 ? -3 : 2, part = tails[i % 3]!, long = 30 + ((i * 7) % 5) * 3.4, out = (i - 3) * 2.2;
    part.plume(i % 2 ? cloth.from : cloth.to, 0.3, [x, 2, z, 3.6], [x + out * 0.5, -long * 0.4, z, 4.4], [x + out * 1.3, -long * 0.75, z, 3], [x + out * 1.6 + 2, -long, z, 0]);
    if (i % 3 === 0) part.plume(lining, 0.3, [x + 0.6, 0, z + 1.4, 1.2], [x + out * 0.5 + 1, -long * 0.4, z + 1.4, 1.7], [x + out * 1.3 + 1, -long * 0.7, z + 1, 0]);
  });
  // A gold mask, too calm, on a neck too long; what is behind it looks out of the holes.
  const neck = joint(chest, 0, 24, 0), head = joint(neck, -1.4, 17, 0);
  neck.plume(pale, 1, [0, -2, 0, 3.4], [1, 5, 0, 2.6], [-1, 12, 0, 3]);
  head.oval(pale, 1.4, 1, -2, 8.4, 11, 8);
  head.skin(gold, 24, 18, (u, v) => {
    const a = (u - 0.5) * 2.5, y = 13 - 26.4 * v, r = 9.7 * sin(clamp(0.13 + v * 0.8) * PI) ** 0.55 * (1 - 0.34 * v ** 3), nose = 3 * Math.exp(-((a / 0.2) ** 2)) * clamp(1.2 - abs(v - 0.5) * 5);
    return [r * sin(a), y, 2 + (r * 0.8 + nose) * cos(a)];
  });
  const eyes = joint(head, 0, 2.4, 8.6);
  for (const side of sides) {
    head.oval(ink, side * 4, 2.4, 8, 3.1, 1.8, 1.6, side * -0.16);
    eyes.oval(kit.light, side * 4, 0, 1, 1.9, 1.1, 0.8, side * -0.16);
    head.plume(ink, 0.5, [side * 1.8, 6.4, 9.6, 0.2], [side * 4.4, 7.2, 8.8, 0.5], [side * 7, 5.6, 6.4, 0.2]);
    head.plume(["#69dcff", 0.2, 0.12, 0.7], 0.5, [side * 4.4, 0, 9.4, 0.3], [side * 4.7, -3.4, 8.6, 0.8], [side * 4.7, -5.6, 7.6, 0.1]);
  }
  head.plume(ink, 0.5, [-3, -6.6, 8.6, 0.2], [0, -7.2, 9.4, 0.6], [3, -6.6, 8.6, 0.2]);
  times(9, (i) => { const a = (i - 4) * 0.36; head.plume(i % 2 ? pale : ivory, 0.6, [sin(a) * 6, 10 + cos(a) * 2, 1, 2.2], [sin(a) * 11 + 2, 13 + cos(a) * 4, -1, 1.9], [sin(a) * 15 + 6, 11 + cos(a) * 6, -2, 0.2]); });
  // The keys: a strip torn out of the console, hung in the air before it.
  const board = joint(body, 0, 0, 0);
  board.block(cloth.to, -5, -21.6, 9, 82, 5, 15, 1.2);
  board.block(gold, -5, -18.8, 16, 83, 1.6, 2.4, 0.5);
  for (const side of sides) { board.plume(gold, 0.7, [-5 + side * 40, -22, 9, 3.4], [-5 + side * 46, -22, 9, 2.4], [-5 + side * 49, -17, 9, 1.8], [-5 + side * 45, -15, 9, 1.2]); board.rock(cloth.from, -5 + side * 30, -25.6, 6, 9, 4, 5, 4 + side); }
  const keys = Array.from({ length: 8 }, (_, pair) => {
    const key = joint(board, -40.4 + pair * 10.2, -16.6, 2);
    for (const i of [pair * 2, pair * 2 + 1]) {
      const x = i % 2 ? 2.55 : -2.55;
      key.block(ivory, x, 0, 7.6, 4.6, 3.4, 14, 0.7);
      if (i % 7 !== 2 && i % 7 !== 6) key.block(ink, x + 2.5, 2.4, 4, 2.6, 3, 8, 0.6);
    }
    return key;
  });
  // Four arms, each two bones long, that go wherever their hand is wanted.
  const arms = SHOULDERS.map((from, i) => {
    const near = i < 2, sleeve = near ? cloth.to : cloth.from, upper = joint(man, from[0], from[1], from[2]), lower = joint(man, 0, 0, 0), hand = joint(man, 0, 0, 0);
    upper.plume(sleeve, 0.95, [0, 0, 0, 3.7], [0.5, 0, 0, 2.9], [1, 0, 0, 2.7]);
    lower.plume(sleeve, 0.95, [0, 0, 0, 2.8], [0.45, 0, 0, 2.6], [0.72, 0, 0, 3.4]);
    lower.plume(gold, 1, [0.7, 0, 0, 3.7], [0.76, 0, 0, 3.7]);
    lower.plume(shirt, 1, [0.76, 0, 0, 2.7], [0.82, 0, 0, 2.5]);
    lower.plume(pale, 1, [0.8, 0, 0, 1.5], [1, 0, 0, 1.6]);
    hand.oval(pale, 0, 0, 0, 3.4, 1.9, 3);
    const fingers = [0, 1].map((k) => { const f = joint(hand, 0, 0, 1.6); for (const x of [k * 1.9 - 2.85, k * 1.9 + 0.95]) f.plume(pale, 1, [x, 0, 0, 1.1], [x * 1.2, 1.6, 4, 0.9], [x * 1.3, -1.4, 7, 0.75], [x * 1.3, -6, 8.4, 0.2]); return f; });
    return { upper, lower, hand, fingers, near, side: i % 2 ? 1 : -1 };
  });
  const a = new three.Vector3(), b = new three.Vector3(), c = new three.Vector3(), d = new three.Vector3(), X = new three.Vector3(1, 0, 0);
  /** Lays a bone made one long along x from one point to another. */
  const lay = (bone: Part, from: typeof a, to: typeof a) => { bone.position.copy(from); d.subVectors(to, from); const long = d.length(); bone.quaternion.setFromUnitVectors(X, d.divideScalar(long || 1)); bone.scale.set(long, 1, 1); };
  kit.moves(({ time, wind, strike, hit, tell }) => {
    const bass = tell("next0"), rest = tell("next1"), trill = tell("next2"), sum = max(0.001, bass + rest + trill), fallen = tell("fallen");
    const way = [bass / sum, rest / sum, trill / sum] as const, press: number[] = keys.map(() => 0);
    arms.forEach((arm, i) => {
      a.set(0, 0, 0);
      HELD.forEach((hold, k) => { const [x, y, z] = hold[i]!; a.x += x * way[k]!; a.y += y * way[k]!; a.z += z * way[k]!; });
      const t = time * (1 + way[2]) + i * 1.7, down = max(0, sin(t * 2.3)) ** 3 * way[0], ripple = way[2];
      a.y += 1.6 * sin(t * 1.4) - 2.6 * down + 3 * ripple * abs(sin(time * 5 + i)) + 22 * wind * (1 - way[1]) - 6 * strike * (1 - way[1]) + 6 * hit - 24 * fallen;
      a.x += 1.6 * sin(t) + arm.side * (5 * hit - 6 * wind * way[1]) + 5 * ripple * sin(time * 1.3 + i * 2) - 4 * strike;
      const [sx, sy, sz] = SHOULDERS[i]!;
      b.set(sx, sy, sz);
      // The elbow stands out and up, as a spider's knee does.
      const reach = a.distanceTo(b);
      c.addVectors(a, b).multiplyScalar(0.5);
      c.x += arm.side * (4 + 0.12 * max(0, 50 - reach)); c.y += 6 + 0.2 * max(0, 50 - reach); c.z -= 4;
      lay(arm.upper, b, c);
      lay(arm.lower, c, a);
      arm.hand.position.copy(a);
      arm.hand.rotation.set(0.35 - 0.9 * way[1], arm.side * 0.2, -arm.side * (0.12 + 0.9 * way[1] * (arm.near ? 1 : -0.5)) + 0.3 * down);
      arm.fingers.forEach((f, k) => { f.rotation.x = 0.16 * sin(time * (2 + 9 * way[2]) + k * 2.4 + i) * (0.5 + 1.6 * way[2]) + 0.34 * down + 0.5 * strike * abs(sin(time * 19 + k)) - 0.6 * wind; f.scale.x = 1 + 0.35 * way[2] + 0.3 * wind; });
      if (a.y < 2) keys.forEach((key, k) => { press[k] = max(press[k]!, clamp(1 - abs(key.position.x - a.x) / 9) * (0.35 + down + strike)); });
    });
    keys.forEach((key, k) => { key.position.y = -16.6 - 2 * press[k]! + 0.7 * sin(time * 1.3 + k * 0.5) - 10 * fallen * ((k * 0.37) % 1); key.rotation.x = 0.16 * press[k]!; key.rotation.z = fallen * ((k % 3) - 1); });
    chest.rotation.set(0.1 + 0.14 * way[0] - 0.05 * way[1], 0, 0.14 * way[0] - 0.06 * way[1] + 0.05 * sin(time * 0.9) - 0.13 * wind + 0.2 * strike - 0.2 * hit);
    neck.rotation.z = 0.12 * way[0] + 0.02 * sin(time * 1.1) - 0.1 * wind;
    head.rotation.set(0.42 * way[1] + 0.1 * way[0], -0.2 + 0.3 * way[2] * sin(time * 1.3), 0.12 * way[0] + 0.26 * way[1] - 0.16 * way[2] + 0.16 * hit);
    eyes.scale.y = max(0.07, (1 - 0.8 * way[1]) * (1 - 0.92 * max(0, sin(time * 1.2)) ** 180) * (1 - 0.9 * hit) * (1 - 0.95 * fallen) + 0.2 * strike);
    tails.forEach((t, i) => { t.rotation.z = 0.09 * sin(time * 1.3 - i * 0.6) + 0.16 * strike + 0.16 * hit; t.rotation.x = 0.1 * cos(time * 1.1 + i); });
    board.position.y = -0.8 * sin(time * 0.9) - 3 * strike * way[0] - 20 * fallen;
    board.rotation.z = 0.02 * sin(time * 0.8);
  });
  kit.stance = ({ time, wind, strike, hit }) => {
    body.rotation.set(0.2, -0.24 + 0.04 * sin(time * 0.7), 0);
    body.position.set(-7 * strike + 4 * hit, 1.4 * sin(time * 0.9) + 3 * wind, 0);
  };
};
