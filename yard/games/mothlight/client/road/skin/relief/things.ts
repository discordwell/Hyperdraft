// What stands at the chart's stops, each a thing one knows by its outline alone, as the marks are (../marks.ts): crossed boat
// hooks on a float, a horned skull on a rock, a fire on a beach, the trading boat with its washing, a wreck, a question on the
// water, two eyes just over it, and the lamp Pip leaves where he has been. Seen from high in front, so they lean back.

import * as THREE from "three";
import type { Build, Finish, Model, Part } from "../../../skin/foes/kit.ts";
import { TAU, assemble, bone, fade, gold, ivory, max, mix, sides, times } from "../../../skin/foes/kit.ts";
import { FIRE, bar, brass, cork, darkIron, flame, hemp, lacquer, wood } from "../../../skin/finds/stuff.ts";

const { sin, cos, PI } = Math;
const pale: Finish = ["#f4ead2", 0.05, 0.5, 0.26], paleDark: Finish = ["#b79c78", 0.05, 0.6, 0.1], sand: Finish = ["#d3bd8c", 0.02, 0.9, 0.08], sandDark: Finish = ["#7f7a62", 0.02, 0.9, 0.03];
const rock: Finish = ["#5a6880", 0.06, 0.75, 0.05], rockDark: Finish = ["#28324a", 0.06, 0.8, 0.02], coal: Finish = ["#ff5a3c", 0.05, 0.4, 1.35, FIRE], glassy: Finish = ["#dff4ff", 0.1, 0.25, 0.62, FIRE], glassyDark: Finish = ["#8fc4ec", 0.15, 0.3, 0.34, FIRE];
const cloth = (ink: string): Finish => [ink, 0.03, 0.7, 0.12];

/** How it leans back to be seen, and what it burns with. */
type Thing = { readonly build: Build; readonly lean: number; /** How high it is on the page beside a mark's size. */ readonly size: number; readonly glow?: { readonly ink: string; readonly up: number; readonly reach: number; readonly power: number } };

/** A round float of planks in a painted ring. */
function float(part: Part, r: number, y: number, ink: Finish): void {
  part.vessel(fade(["#5b3a2a", 0.05, 0.7, 0.03], wood, y - 14, y + 4), 0, y - 14, 0, [[0, 0], [r * 0.9, 0], [r, 6], [r, 14], [0, 15]], 28);
  part.ring(ink, 0, y - 4, 0, r, 6.4, true);
  times(4, (i) => { const a = (i / 4) * TAU + 0.4; part.oval(ivory, r * cos(a), y - 4, r * sin(a), 7.4, 7.2, 7.4); });
}

const fight: Build = ({ body }) => {
  float(body, 40, -46, lacquer);
  const pole = fade(["#d08a4a", 0.05, 0.55, 0.14], pale, -60, 20), hook = fade(["#c98a3a", 0.5, 0.35, 0.16], ["#ffe6a6", 0.55, 0.25, 0.34], 30, 80);
  for (const side of sides) {
    bar(body, pole, [side * 40, -46, side * 6], [-side * 30, 50, side * 6], 7.8, 6.8);
    // Out over its side and back down to a point.
    body.tube(hook, 26, 10, (t) => { const a = PI * (0.08 + 1.24 * t); return [-side * (47 - 16 * cos(a)), 54 + 22 * sin(a) + 8 * (1 - t), side * 6]; }, (t) => 8 * (1 - t) ** 0.55 + 0.5);
    body.oval(hook, -side * 30, 53, side * 6, 9.6, 8, 9.6);
    // The spike that goes on past the hook.
    body.plume(hook, 1, [-side * 30, 54, side * 6, 6.4], [-side * 34, 70, side * 6, 4.4], [-side * 39, 88, side * 6, 0.5]);
    body.rope(hemp, (t) => [-side * (24 - 10 * t) + 6 * cos(t * TAU * 3) * 0.7, 32 - 14 * t + 2, side * 5 + 9 * sin(t * TAU * 3)], 2.6, 60, 26);
  }
};

const hard: Build = (kit) => {
  const { body } = kit;
  body.rock(fade(["#1d1a20", 0.04, 0.85, 0.02], ["#56504e", 0.04, 0.8, 0.04], -84, -40), 0, -62, -4, 54, 24, 42, 7, 0.26, 1);
  const skull = fade(["#8a7a5e", 0.05, 0.6, 0.05], ["#efe6c8", 0.05, 0.5, 0.2], -40, 30);
  body.oval(skull, 0, 16, 0, 42, 36, 36);
  body.oval(skull, 0, -16, 10, 28, 20, 24);
  body.block(skull, 0, -36, 14, 40, 18, 26, 5);
  for (const side of sides) {
    body.oval(skull, side * 30, -6, 14, 14, 10, 12);
    const eye = kit.joint(body, side * 17, 4, 27);
    eye.oval(["#1a0c12", 0, 0.9, 0], 0, 0, 0, 13, 12.5, 8);
    eye.oval(coal, side * 1, -1, 6.4, 5.4, 5.4, 3.4);
    // The horns: out, up and in again.
    body.tube(fade(["#6b4a3a", 0.1, 0.5, 0.04], ivory, 20, 92), 22, 10, (t) => [side * (34 + 30 * sin(t * 2.5)), 32 + 62 * t ** 1.25, 4 - 6 * t], (t) => 11.5 * (1 - t) ** 0.75 + 0.7);
  }
  body.plume(["#1a0c12", 0, 0.9, 0], 0.5, [0, -4, 34, 0.6], [0, -13, 34, 5.4], [0, -16, 33, 1.4]);
  for (const x of [-12, -4, 4, 12]) body.block(["#2a1820", 0, 0.9, 0], x, -40, 27.4, 1.8, 13, 2, 0.4);
};

const cove: Build = (kit) => {
  const { body } = kit;
  body.shape(new THREE.SphereGeometry(1, 30, 12, 0, TAU, 0, PI / 2).scale(66, 17, 46).translate(0, -52, 0), fade(sandDark, sand, -52, -40));
  times(9, (i) => { const a = (i / 9) * TAU + 0.2; body.rock(fade(rockDark, rock, -44, -26), 31 * cos(a), -34, 25 * sin(a), 8, 6.4, 7.4, i + 3, 0.2, 1); });
  for (const side of sides) bar(body, fade(["#3b2119", 0.02, 0.8, 0.02], ["#a9693e", 0.02, 0.7, 0.12], -44, -14), [side * 38, -34, 14], [-side * 34, -14, -4], 8, 7);
  flame(kit, 0, -30, 6, 100, 1);
  flame(kit, -17, -28, 12, 56, 4);
  flame(kit, 18, -28, 10, 62, 9);
};

const shop: Build = (kit) => {
  const { body } = kit, hull = fade(["#5f2f2a", 0.1, 0.5, 0.05], ["#c65a3c", 0.12, 0.45, 0.1], -52, -16);
  body.skin(hull, 40, 10, (u, v) => { const a = u * TAU, long = 66 + 8 * (1 - v), beam = 25 * (0.55 + 0.45 * (1 - v)); const x = cos(a); return [x * long * (0.8 + 0.2 * (1 - v)), -14 - 40 * v + 9 * x * x * (1 - v), sin(a) * beam * (1 - 0.5 * x * x * x * x)]; }, true);
  body.shape(new THREE.CircleGeometry(1, 30).rotateX(-PI / 2).scale(66, 1, 20).translate(0, -15, 0), wood);
  body.tube(ivory, 44, 8, (t) => { const a = t * TAU, x = cos(a); return [x * 74, -12 + 9 * x * x, sin(a) * 25 * (1 - 0.5 * x ** 4)]; }, () => 3);
  for (const x of [-50, 50]) { bar(body, fade(paleDark, pale, -20, 60), [x, -14, 0], [x * 0.98, 78, 0], 4.6, 3.6); body.oval(gold, x * 0.98, 82, 0, 5.6); }
  const line = (t: number) => [-49 + 98 * t, 66 - 14 * sin(PI * t), 0] as const;
  body.tube(hemp, 24, 6, line, () => 1.5);
  // The washing, each piece on its own wind.
  const inks = ["#f1e3c0", "#5bb8c4", "#e8a23d", "#e7ddf0"];
  inks.forEach((ink, i) => {
    const [x, y] = line(0.17 + i * 0.22), piece = kit.joint(body, x, y, 0), w = 17, h = [36, 44, 34, 40][i]!;
    piece.skin(cloth(ink), 6, 7, (u, v) => [(u - 0.5) * w * (1 + 0.1 * v), -v * h, 3.2 * sin(u * 5 + v * 4 + i) * v]);
    kit.moves(({ time }) => { piece.rotation.x = 0.16 * sin(time * 1.6 + i * 1.3); piece.rotation.z = 0.05 * sin(time * 1.1 + i); });
  });
  // The lamp she trades by.
  body.oval(["#fff0c0", 0.05, 0.25, 1.7, FIRE], -64, 10, 6, 8.5, 10, 8.5);
  body.ring(brass, -64, 20, 6, 6, 2, true);
  bar(body, darkIron, [-64, -8, 0], [-64, 30, 0], 2.4);
};

const wreck: Build = (kit) => {
  const { body } = kit, on = kit.joint(body, 0, -20, 0), hull = fade(["#33242c", 0.05, 0.8, 0.03], ["#9a7560", 0.05, 0.65, 0.12], -34, 16);
  on.rotation.set(0.24, -0.25, 0.32);
  on.skin(hull, 34, 9, (u, v) => { const a = u * TAU, x = cos(a), b = (0.4 + 0.6 * (1 - v)); return [x * (62 + 10 * (1 - v)), 8 - 40 * v + 10 * x * x * (1 - v), sin(a) * 25 * b * (1 - 0.55 * x ** 4)]; }, true);
  on.shape(new THREE.CircleGeometry(1, 30).rotateX(-PI / 2).scale(62, 1, 19).translate(0, 6, 0), ["#4a3230", 0.02, 0.85, 0.03]);
  // Her side is stove in: the ribs show.
  on.oval(["#0c0a14", 0, 0.95, 0], 20, -6, 19, 21, 11, 6);
  for (const x of [8, 18, 28, 37]) on.plume(paleDark, 0.8, [x, 9, 23, 2.6], [x - 1, -5, 25, 2.6], [x + 1, -18, 18, 2]);
  bar(on, fade(paleDark, pale, 0, 70), [-16, 4, 0], [-22, 62, 0], 5, 4);
  // The mast went at its head, and hangs by the shrouds.
  bar(on, fade(paleDark, pale, 0, 70), [-22, 62, 0], [22, 40, 8], 4, 3);
  on.skin(cloth("#cfd8e0"), 8, 6, (u, v) => { const x = -18 + 36 * u; return [x, 61 - 21 * u - v * (26 + 9 * sin(u * 9)), 3 + 6 * u + 3 * sin(u * 6 + v * 3)]; });
  on.tube(hemp, 14, 5, (t) => [mix(-22, -60, t), mix(60, 12, t) - 8 * sin(PI * t), 0], () => 1.3);
  body.rock(fade(rockDark, rock, -60, -20), 40, -48, 20, 28, 20, 20, 12, 0.24, 1);
  body.rock(fade(rockDark, rock, -60, -20), -46, -52, 10, 22, 14, 18, 21, 0.24, 1);
};

/** A question, blown in glass, up to its foot in the water. */
const dark: Build = (kit) => {
  const { body } = kit, on = kit.joint(body, 0, 0, 0), ink = fade(glassyDark, glassy, -30, 70);
  on.tube(ink, 60, 14, (t) => {
    if (t < 0.7) { const a = PI * (0.93 - (t / 0.7) * 1.42); return [30 * cos(a), 46 + 30 * sin(a), 0]; }
    const k = (t - 0.7) / 0.3, s = k * k * (3 - 2 * k);
    return [mix(30 * cos(-PI * 0.49), 0, s) + 6 * sin(PI * k), mix(46 + 30 * sin(-PI * 0.49), -14, k), 0];
  }, (t) => 11 * (0.7 + 0.3 * sin(PI * Math.min(1, t * 1.4 + 0.12))) * (t < 0.02 || t > 0.985 ? 0.6 : 1));
  on.oval(ink, 0, -42, 0, 12.5, 12.5, 12.5);
  kit.moves(({ time }) => { on.rotation.z = 0.05 * sin(time * 0.9); on.position.y = 2.5 * sin(time * 1.3); });
};

/** What waits just under the water, but for its brow and its eyes. */
const ambush: Build = (kit) => {
  const { body } = kit, skin = fade(["#1a1430", 0.2, 0.4, 0.02], ["#5b4a86", 0.25, 0.35, 0.06], -30, 22);
  body.shape(new THREE.SphereGeometry(1, 34, 14, 0, TAU, 0, PI / 2).scale(68, 34, 40).translate(0, -30, 0), skin);
  for (const side of sides) {
    const eye = kit.joint(body, side * 30, -4, 30);
    eye.oval(["#ffb03c", 0.05, 0.3, 1.5, FIRE], 0, 0, 0, 20, 13, 9, side * -0.36);
    eye.oval(["#1a0c12", 0, 0.9, 0], -side * 2, 0, 7, 4, 11.5, 4);
    body.plume(["#2c2350", 0.3, 0.35, 0.04], 0.8, [side * 6, 0, 34, 5], [side * 28, 14, 33, 8], [side * 56, 20, 20, 3]);
    times(3, (i) => body.plume(skin, 0.7, [side * (16 + i * 17), 2 - i * 4, 0, 7], [side * (18 + i * 20), 22 - i * 6, -8, 4], [side * (21 + i * 23), 36 - i * 9, -14, 0.5]));
    kit.moves(({ time }) => { eye.scale.y = max(0.08, 1 - max(0, sin(time * 0.9 + 1)) ** 90); });
  }
};

/** The lamp left burning on its float. */
const lamp: Build = (kit) => {
  const { body } = kit;
  body.vessel(fade(["#6b3f2a", 0.05, 0.7, 0.03], cork, -60, -34), 0, -60, 0, [[0, 0], [24, 0], [32, 12], [30, 24], [18, 28], [0, 28]], 24);
  body.vessel(brass, 0, -32, 0, [[0, 0], [22, 0], [22, 6], [17, 9], [0, 9]], 24);
  body.vessel(["#ffe6ac", 0.05, 0.2, 1.55, FIRE], 0, -24, 0, [[15, 0], [19, 16], [18, 34], [13, 44]], 24);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; body.plume(brass, 1, [17 * cos(a), -24, 17 * sin(a), 1.7], [21 * cos(a), -2, 21 * sin(a), 1.7], [14 * cos(a), 22, 14 * sin(a), 1.7]); }
  body.vessel(brass, 0, 20, 0, [[18, 0], [20, 3], [12, 12], [5, 17], [0, 18]], 24);
  body.ring(brass, 0, 46, 0, 9, 2.2);
};

const ORANGE = "#ff9a3c";
const THINGS: Readonly<Record<string, Thing>> = {
  fight: { build: fight, lean: -0.52, size: 1.18 },
  hard: { build: hard, lean: -0.42, size: 1.3, glow: { ink: "#ff3a1c", up: -0.42, reach: 54, power: 0.5 } },
  cove: { build: cove, lean: -0.2, size: 1.22, glow: { ink: ORANGE, up: 0.05, reach: 74, power: 1 } },
  shop: { build: shop, lean: -0.3, size: 1.26, glow: { ink: "#ffbe66", up: 0, reach: 54, power: 0.6 } },
  wreck: { build: wreck, lean: -0.24, size: 1.24 },
  dark: { build: dark, lean: -0.5, size: 1.16, glow: { ink: "#8fc8f4", up: 0.05, reach: 44, power: 0.34 } },
  ambush: { build: ambush, lean: -0.34, size: 0.8, glow: { ink: "#ff9430", up: 0.1, reach: 46, power: 0.4 } },
  lamp: { build: lamp, lean: -0.3, size: 0.95, glow: { ink: "#ffbe66", up: 0.1, reach: 60, power: 0.9 } },
};
export const thingOf = (kind: string): Thing => THINGS[kind === "unknown" ? "dark" : kind] ?? THINGS["fight"]!;
const keyOf = (kind: string): string => (THINGS[kind] !== undefined ? kind : kind === "unknown" ? "dark" : "fight");

const made = new Map<string, Model>();
/** The body of its kind that all its stops are drawn after, or the one of those nobody sails to any more (`off`), its lights out. One high, its foot at -0.5. */
export function modelOf(kind: string, off: boolean): Model {
  const key = `${keyOf(kind)}${off ? "-off" : ""}`, thing = thingOf(kind);
  let it = made.get(key);
  if (it === undefined) {
    made.set(key, (it = assemble(`stop_${key}`, 1, (kit) => {
      thing.build(kit);
      kit.wide = 1.5;
      kit.stance = ({ time }) => { kit.body.rotation.set(thing.lean + 0.03 * sin(time * 1.1), -0.12 + 0.04 * sin(time * 0.7), 0.045 * sin(time * 1.35)); };
      if (off) kit.moves(() => { for (let i = 0; i < kit.lamps.length; i++) kit.lamps[i] = 0.05; });
    }, { inside: true })));
    if (off) it.root.traverse((o) => { if (o instanceof THREE.Mesh) (o.material as THREE.MeshStandardMaterial).color.setScalar(0.11); });
  }
  return it;
}
