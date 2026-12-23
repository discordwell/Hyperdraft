// The Harbour Master: an old octopus who has taken every lamp of the quay. An arm holds each of them up out of the water:
// an arm that is hit goes under, its lamp with it, and comes up again as your turn starts. Each one that is up strikes.

import type { Build, Finish, P2 } from "./kit.ts";
import { TAU, amber, bronze, clamp, fade, gold, ink, ivory, mix, ramp, sides, times } from "./kit.ts";

const { sin, cos, abs, PI } = Math;
/** The arms' own lamps, from this one on. */
const LAMP = 2;
/** Where each arm leaves the water, and where its lamp is held: the outermost first, for they go under first. */
const ARMS: readonly { readonly root: P2; readonly tip: P2; readonly z: number }[] = [
  { root: [-30, -35], tip: [-63, -17], z: 16 }, { root: [31, -35], tip: [64, -17], z: 14 },
  { root: [-27, -35], tip: [-55, 12], z: 4 }, { root: [28, -35], tip: [57, 12], z: 2 },
  { root: [-22, -35], tip: [-43, 37], z: -9 }, { root: [23, -35], tip: [46, 37], z: -11 },
  { root: [-16, -35], tip: [-22, 53], z: -18 }, { root: [17, -35], tip: [27, 53], z: -20 },
];

export const master: Build = (kit) => {
  const { body, joint, three } = kit;
  kit.wide = 1.42;
  kit.tall = 1.16;
  kit.float = -0.26;
  kit.wades = true;
  kit.halos = 10;
  kit.rest = { health: 1, next0: 1, arms: ARMS.length };
  const dark: Finish = ["#143c4a", 0.2, 0.42, 0.04], pale: Finish = ["#64b9ae", 0.16, 0.4, 0.09], cup: Finish = ["#f2dcc4", 0.08, 0.45, 0.12];
  const hide = fade(dark, pale, 0, 1);

  // Its head, slumped with age, the skirt of its arms under it.
  const head = joint(body, 1, 0, 0);
  const shape = new three.SplineCurve(([[0, 41], [13, 38], [24, 27], [29, 11], [25.5, -5], [20.5, -16], [22, -27], [28, -37], [34, -47]] as const).map(([r, y]) => new three.Vector2(r, y)));
  const slump = (y: number) => 9 * clamp((y + 8) / 48) ** 1.5;
  head.skin(hide, 48, 34, (u, v) => {
    const a = u * TAU, p = shape.getPoint(v), fold = 1 + 0.035 * sin(a * 3 + p.y * 0.14) * clamp((p.y + 14) / 20) + 0.06 * abs(cos(a * 4)) * clamp((-24 - p.y) / 20);
    return [p.x * fold * sin(a) + slump(p.y), p.y, p.x * fold * 0.9 * cos(a)];
  }, true, (u, v) => { const y = shape.getPoint(v).y; return 0.12 + 0.75 * ramp(-y, -22, 26) * (0.65 + 0.35 * cos(u * TAU)) + 0.16 * sin(u * TAU * 5 + y * 0.5) * sin(y * 0.31 + 2); });

  // Eyes on their two mounds, the pupils lying flat, the lids too heavy for it.
  const lids: ReturnType<typeof joint>[] = [], sight: ReturnType<typeof joint>[] = [];
  for (const side of sides) {
    const x = side * 13, y = -10, z = 18;
    head.oval(pale, x, y + 0.5, z - 2, 10.4, 9.8, 8, side * 0.2);
    head.oval(ink, x, y, z + 3, 8.4, 7.4, 4.6);
    const eye = joint(head, x, y, z + 6);
    eye.oval(kit.light, 0, 0, 0, 7, 6, 2.6);
    sight.push(joint(eye, 0, 0, 2.2));
    sight.at(-1)!.block(ink, 0, 0, 0.6, 7.6, 2.4, 1.2, 0.5);
    lids.push(joint(head, x, y + 1.4, z + 3.4));
    lids.at(-1)!.skin(fade(dark, pale, 0, 1), 18, 6, (u, v) => { const a = (u - 0.5) * PI * 1.04, t = v * PI * 0.5; return [9.2 * sin(a) * sin(t), 7.8 * cos(t) - side * 1.6 * sin(a) * sin(t), 7.2 * cos(a) * sin(t)]; }, false, () => 0.35);
    head.plume(dark, 0.6, [x - side * 6, y - 8.2, z + 3.4, 0.2], [x, y - 9.6, z + 5, 0.8], [x + side * 6, y - 7.6, z + 3, 0.2]);
  }
  // A moustache, waxed.
  const whisker = joint(head, 0, -21, 22);
  for (const side of sides) whisker.plume(ivory, 0.8, [side * 0.6, 0.6, 0, 1.2], [side * 5, -1.6, 1, 3], [side * 11, -5, 0, 2.7], [side * 17.5, -4.6, -2.6, 1.7], [side * 21, 0, -4.4, 1], [side * 19.4, 3.6, -4.6, 0]);

  // The cap of the harbour, made for a smaller head.
  const cap = joint(head, 7, 36.5, 5);
  cap.vessel(ivory, 0, 0, 0, [[9.6, 3], [13.4, 7.4], [12.6, 9.8], [6, 11], [0, 11.2]], 30);
  cap.vessel(["#132a4e", 0.3, 0.4, 0.04], 0, 0, 0, [[9.8, -1.4], [10.3, -1], [10.3, 3], [9.6, 3.4]], 30);
  cap.ring(gold, 0, 2.8, 0, 10.2, 0.7, true);
  cap.skin(ink, 16, 5, (u, v) => { const a = (u - 0.5) * 2.5, r = 10 + 6.4 * v * cos(a * 0.62); return [r * sin(a), -0.6 - 3.4 * v * v, r * cos(a)]; });
  cap.plume(gold, 0.6, [-13, -3, 6, 0.2], [-8, -3.9, 13.2, 0.5], [0, -4.2, 16.4, 0.55], [8, -3.9, 13.2, 0.5], [13, -3, 6, 0.2]);
  cap.star(0, 5.4, 12, 4.4, gold);

  const arms = ARMS.map(({ root: [rx, ry], tip: [tx, ty], z }, i) => {
    const side = tx < 0 ? -1 : 1, up = ty - ry, out = tx - rx;
    // Out along the water, up, and over at the tip, where the lamp hangs.
    const way = new three.CatmullRomCurve3([[rx * 0.6, ry - 11, z * 0.6], [rx, ry - 1, z], [rx + out * 0.62, ry + up * 0.22, z * 1.15], [tx - out * 0.02 + side * 3, ry + up * 0.66, z], [tx - side * 1, ty + 8, z], [tx - side * 6.5, ty + 10.5, z + 1.5], [tx - side * 8.6, ty + 5.5, z + 2.5]].map(([x, y, w]) => new three.Vector3(x, y, w)));
    const half = 0.5, bend = way.getPoint(half), arm = joint(body, rx, ry, z), fore = joint(arm, bend.x - rx, bend.y - ry, bend.z - z);
    const thick = (t: number) => mix(7.4, 1.5, t ** 0.8);
    const span = (part: typeof arm, from: number, to: number, o: { x: number; y: number; z: number }) => {
      const at = (t: number) => { const p = way.getPoint(clamp(mix(from, to, t))); return [p.x - o.x, p.y - o.y, p.z - o.z] as const; };
      part.tube(hide, 14, 12, at, (t) => thick(mix(from, to, t)), 0.92, (t, a) => 0.32 + 0.5 * sin(a) - 0.2 * mix(from, to, t) + 0.12 * sin(mix(from, to, t) * 40));
      times(6, (k) => {
        const t = mix(from, to, (k + 0.6) / 6), p = way.getPoint(t), d = way.getTangent(t), r = thick(t);
        if (p.y < ry - 4) return;
        part.oval(cup, p.x - o.x + side * -d.y * r * 0.42, p.y - o.y + side * d.x * r * 0.42, p.z - o.z + r * 0.78, r * 0.4, r * 0.4, r * 0.24);
      });
    };
    span(arm, 0, half + 0.02, { x: rx, y: ry, z });
    span(fore, half, 1, bend);
    const lamp = joint(fore, tx - bend.x, ty + 7 - bend.y, z - bend.z);
    lamp.ring(gold, 0, -1.6, 0, 2.2, 0.55);
    lamp.vessel(bronze, 0, 0, 0, [[4.6, -5.6], [4.2, -4.4], [1.6, -3.2], [0, -3]], 16);
    lamp.vessel(amber(LAMP + i), 0, 0, 0, [[0, -15.2], [3.6, -15], [5, -12], [5.2, -9.4], [4.2, -5.6]], 18);
    lamp.vessel(gold, 0, 0, 0, [[0, -17.2], [4.6, -17], [4.8, -15.6], [3.4, -14.8]], 16);
    for (const s of [-1, 0, 1]) lamp.plume(gold, 1, [s * 4.4, -5.6, s === 0 ? 4.4 : 1.4, 0.4], [s * 5.5, -10, s === 0 ? 5.5 : 1.8, 0.4], [s * 4.4, -15.2, s === 0 ? 4.4 : 1.4, 0.4]);
    return { arm, fore, lamp, side, tall: ty - ry + 44 };
  });

  kit.moves(({ time, wind, strike, flares, blow, hit, move, tell }) => {
    const up = tell("arms"), standing = Math.round(up), fallen = tell("fallen");
    arms.forEach(({ arm, fore, lamp, side, tall }, i) => {
      // The arms are named from the outermost in, so the one with the highest number goes under last.
      const place = ARMS.length - 1 - i, there = ramp(clamp(up - place), 0, 1) * (1 - fallen), under = 1 - there;
      const mine = move >= 0 && place < standing && blow % standing === place ? 1 : 0, t = time * 0.9 + i * 1.3;
      kit.lamps[LAMP + i] = there * (0.86 + 0.14 * sin(time * 6 + i * 2.1)) * (1 + 0.5 * flares * mine);
      arm.position.y = ARMS[i]!.root[1] - tall * under;
      arm.rotation.z = 0.035 * sin(t) + side * 0.5 * under - side * 0.14 * wind + mine * strike * (side < 0 ? 0.5 : 0.62) + 0.05 * hit * side;
      fore.rotation.z = 0.06 * sin(t - 0.9) - side * 0.7 * under + side * 0.12 * wind + mine * strike * 0.35;
      arm.rotation.x = mine * strike * 0.5;
      lamp.rotation.z = -arm.rotation.z - fore.rotation.z + 0.09 * sin(time * 1.6 + i) - 0.5 * mine * strike;
    });
    head.position.y = 0.9 * sin(time * 0.9) - 3 * hit - 4 * strike;
    head.scale.set(1 + 0.012 * sin(time * 1.8), 1 - 0.012 * sin(time * 1.8), 1);
    head.rotation.z = 0.03 * sin(time * 0.7) - 0.05 * wind + 0.09 * strike - 0.1 * hit;
    cap.rotation.set(0.1, 0, -0.2 + 0.03 * sin(time * 0.7 + 1) + 0.24 * hit);
    cap.position.y = 36.5 + 4 * hit;
    whisker.rotation.z = 0.05 * sin(time * 1.1) + 0.12 * strike;
    const shut = clamp(Math.max(0, sin(time * 0.8)) ** 200 + 1.2 * hit + 0.95 * fallen);
    lids.forEach((lid) => { lid.rotation.x = -0.12 + 1.4 * shut - 0.5 * strike - 0.3 * wind; });
    sight.forEach((s) => { s.position.x = -1.5 - 0.8 * sin(time * 0.6) - 0.8 * strike; });
  });
  kit.stance = ({ time, wind, strike, hit }) => {
    body.rotation.set(0.04, -0.2 + 0.03 * sin(time * 0.8), 0.012 * sin(time * 1.1) - 0.05 * hit);
    body.position.set(2 * wind - 4 * strike + 3 * hit, 0, 0);
  };
};
