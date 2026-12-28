// The opening's second picture: Human Hell. The Devil at his desk before his own motel, which is called Losertown;
// behind each door somebody is punished. Daisy is the only one there who does not care.
//
// Change a word here and run `node games/last-train/art/scenes/render.ts losertown` (from yard/).

import * as THREE from "three";
import type { Board } from "./kit/boards.ts";
import { board, letter } from "./kit/boards.ts";
import { cutOut } from "./kit/cutout.ts";
import { daisyDeadpan, DEVIL_AT_HIS_BOOK } from "./kit/figures.ts";
import { hangs, person } from "./kit/people.ts";
import { block, ground, lantern, pipe, sky, smoke, stand } from "./kit/set.ts";
import { ball, limb, skin } from "./kit/solids.ts";
import { Stage } from "./kit/stage.ts";

type Behind = "lockers" | "box" | "table" | "screen" | "blackboard" | "bed" | "heads";
type Door = { readonly words: readonly string[]; readonly behind: Behind };
export const WORDS = {
  // 2026-12-23, the owner's wording.
  sign: "LOSERTOWN",
  /** On her ear: the number the Devil calls her by once the run has begun ("Back in line, nine hundred and four."). No line of the opening says it. */
  tag: "904",
  /** The upper floor, from the left. The first three: 2026-12-23, the owner's wording. */
  above: [
    { words: ["return to", "middle school"], behind: "lockers" },
    { words: ["fired on the", "first day"], behind: "box" },
    { words: ["40 and", "single"], behind: "table" },
    { words: ["parallel parking,", "with an audience"], behind: "heads" },
    { words: ["back in your", "old bedroom"], behind: "bed" },
  ],
  below: [
    { words: ["called the", "teacher mom"], behind: "blackboard" },
    { words: ["reply all"], behind: "screen" },
  ],
} as const satisfies { readonly sign: string; readonly tag: string; readonly above: readonly Door[]; readonly below: readonly Door[] };

/** How far off the motel stands, and how high its floors are. */
const OFF = 20;
const FLOOR = 2.75;

export async function losertown(): Promise<HTMLCanvasElement> {
  const stage = new Stage(
    { at: [0, 1.95, 0], field: 30, horizon: 0.59 },
    {
      from: [-0.4, 0.75, 0.7],
      lit: "#f6efff",
      shade: "#8574b0",
      rim: { from: [0.3, 0.9], color: "#ffb4dc" },
      haze: { color: "#7d5fb4", near: 9, far: 60, most: 0.9 },
      lamps: [
        { at: [0.75, 1.42, -4.72], reach: 2.7, color: "#ff7fb4", strength: 0.6 },
        { at: [3.6, 7.6, -18.2], reach: 6.5, color: "#f3e98c", strength: 0.5 },
        { at: [-0.5, 7.4, -18.2], reach: 5, color: "#f3e98c", strength: 0.35 },
      ],
      ink: "#2a1231",
      shadows: { middle: [0.5, 0.8, -7], reach: 7 },
    },
  );
  sky(stage, { colors: [[0, "#2a1c5a"], [0.28, "#472d82"], [0.48, "#8a4a9c"], [0.62, "#de7fa6"]], cloud: "#6d4aa0", clouds: 0.9, stars: 46, seed: 12 });

  // Bare ground, and the works of the place far off in their haze: low, so that the sky over them is free for the line
  // the page sets there.
  ground(stage, "#9a8ba6", 0.16);
  stage.thing();
  stage.put(skin(Array.from({ length: 16 }, (_, i) => ball([-28 + i * 1.9, 0.6 + ((i * 5) % 4) * 0.7, -48 + (i % 3)], [2.6, 2.4 + ((i * 7) % 5) * 0.6, 2], 1)), 0.4), "#5a4590", [0, 0, 0], { ink: 0.7 });
  for (const [x, h] of [[-15, 6.5], [-12.6, 7.8], [-10.4, 5.8]] as const) {
    stage.thing();
    stage.put(new THREE.CylinderGeometry(0.55, 0.8, h, 20), "#51427f", [x, h / 2, -42]);
    stage.put(new THREE.CylinderGeometry(0.72, 0.72, 0.5, 20), "#51427f", [x, h, -42], { ink: 0.7 });
    smoke(stage, [x, h + 0.7, -43], [x + 7, h + 4, -44], 0.5, 1.5, "#8f75bb", 20 + h, { ink: 0.25 });
  }

  // The motel: two floors, a stair of doors, its sign on the roof.
  const [x0] = stage.spot(0.315, 0, OFF);
  const [x1] = stage.spot(1.06, 0, OFF);
  const wide = x1 - x0;
  const mid = (x0 + x1) / 2;
  const step = stage.width(OFF) * 0.13;
  const first = stage.spot(0.395, 0, OFF)[0];
  stage.thing();
  stage.put(block(wide, FLOOR * 2, 3, 0.05), "#5d6aa2", [mid, FLOOR, -OFF - 1.5]);
  // Behind him no lamp is lit.
  const dark = first + 2.5 * step;
  stage.put(block(x1 - dark, FLOOR * 2 - 0.02, 0.06, 0.01), "#3b4179", [(x1 + dark) / 2, FLOOR, -OFF + 0.02], { ink: 0.4 });
  stage.put(block(wide + 0.8, 0.2, 4, 0.06), "#3f3868", [mid, FLOOR * 2 + 0.1, -OFF - 1.2], { gloss: 0.4 });
  stage.put(block(wide + 0.8, 0.08, 0.1, 0.02), "#e0457f", [mid, FLOOR * 2 + 0.1, -OFF + 0.82], { glow: 0.5 });
  stage.put(block(wide + 0.4, 0.14, 0.8, 0.04), "#4b4478", [mid, FLOOR - 0.07, -OFF + 0.4], { gloss: 0.3 });
  WORDS.above.forEach((d, i) => door(stage, d, first + i * step, FLOOR, i));
  WORDS.below.forEach((d, i) => door(stage, d, first + i * step, 0, i + 5));
  door(stage, null, first + 2 * step, 0, 7);
  // The rail of the upper floor, low, so that it hides no door.
  stage.thing();
  stage.put(block(wide + 0.4, 0.05, 0.05, 0.02), "#a5a1c8", [mid, FLOOR + 0.5, -OFF + 0.75], { gloss: 1 });
  for (let x = x0; x < x1; x += 0.42) stage.put(block(0.028, 0.5, 0.028, 0.01), "#8a86b2", [x, FLOOR + 0.25, -OFF + 0.75], { ink: 0.6 }, [0, 0, 0], true);
  // The posts stand before the wall: drawn in, so that from here each is between two signs.
  for (let i = 0; first + (i - 0.5) * step < x1; i++) stage.put(pipe([[(first + (i - 0.5) * step) * (1 - 0.75 / OFF), 0, -OFF + 0.75], [(first + (i - 0.5) * step) * (1 - 0.75 / OFF), FLOOR * 2, -OFF + 0.75]], 0.045), "#8a86b2", [0, 0, 0], { gloss: 0.8, ink: 0.8 }, [0, 0, 0], true);

  losertownSign(stage);

  // Those who wait.
  const spot = (x: number, d: number) => [stage.spot(x, 0, d)[0], 0, -d] as const;
  person(stage, {
    at: spot(0.392, 8.0), turn: 0.72, tall: 1.62, belly: 0.045, shoulders: 0.95, leans: 0.02, stoop: 0.095, skin: "#e2b7a4", hair: { color: "#8a6a5e", cut: "bald" }, shirt: "#9fb4d6", trousers: "#8a7f98", right: hangs(-1), left: hangs(1),
    head: [-0.22, 0.3, 0.05], face: { eyes: 0.3, look: [0.3, -0.7], brows: [0.2, 0.2, -1], mouth: "down", worn: true, long: 1.2, nose: 1.3 },
  });
  person(stage, {
    at: spot(0.468, 8.5), turn: 0.5, tall: 1.54, hips: 1.05, shoulders: 0.86, leans: -0.02, stoop: 0.07, skin: "#b98069", hair: { color: "#3c2947", cut: "bob" }, shirt: "#d6c2de", long: true, vest: "#6f8f9a", trousers: "#5f5a85",
    right: { elbow: [-0.27, 1.08, 0.1], wrist: [-0.2, 0.99, 0.26], thumb: [-0.3, 1, 0], bent: 0.3 }, left: { elbow: [0.27, 1.08, 0.1], wrist: [0.2, 0.99, 0.26], thumb: [0.3, 1, 0], bent: 0.3 }, head: [-0.15, 0.26, 0.1], face: { eyes: 0.35, look: [0, -0.7], brows: [0.3, 0.3, -1], mouth: "down", worn: true, nose: 0.9, jaw: 0.94 },
    holds: (add) => {
      add(block(0.38, 0.22, 0.26, 0.01).translate(0, 1.07, 0.36), "#c49a78");
      add(skin([limb([[0.06, 1.17, 0.37, 0.012], [0.07, 1.3, 0.37, 0.01]]), limb([[0.07, 1.26, 0.37, 0.008], [0.03, 1.32, 0.38, 0.02], [-0.04, 1.31, 0.4, 0.006]], 0.004), limb([[0.07, 1.27, 0.37, 0.008], [0.11, 1.34, 0.38, 0.022], [0.18, 1.31, 0.4, 0.006]], 0.004), limb([[0.07, 1.28, 0.37, 0.008], [0.07, 1.38, 0.37, 0.022], [0.05, 1.44, 0.38, 0.006]], 0.004)], 0.006), "#7ba36a");
    },
  });
  person(stage, {
    at: spot(0.545, 9.0), turn: 0.78, tall: 1.72, belly: 0.05, leans: 0.02, stoop: 0.09, skin: "#eac3b0", hair: { color: "#a5764f", cut: "parted" }, shirt: "#efe3c2", trousers: "#54507c", right: hangs(-1), left: hangs(1), lanyard: "#e57fa5",
    head: [-0.2, 0.22, -0.06], face: { eyes: 0.35, look: [0.5, -0.6], brows: [0.2, 0.3, -1], mouth: "flat", glasses: true, worn: true },
  });

  // His desk, his lamp and himself.
  const at = 5.2;
  const [dl, dt] = stage.spot(0.588, 0.815, at);
  const [dr] = stage.spot(1.2, 0, at);
  const dw = dr - dl;
  stage.thing();
  stage.put(block(dw, 0.075, 1.0, 0.02), "#96809a", [dl + dw / 2, dt, -at - 0.1]);
  stage.put(block(dw - 0.16, dt - 0.04, 0.8, 0.02), "#75628a", [dl + dw / 2, dt / 2 - 0.02, -at - 0.1]);
  for (const x of [0.06, dw * 0.266, dw * 0.502, dw * 0.738]) stage.put(block(0.1, dt, 0.1, 0.02), "#85708f", [dl + x + 0.03, dt / 2, -at + 0.34]);
  const devil = await cutOut(DEVIL_AT_HIS_BOOK, 2.8);
  const [mx] = stage.spot(0.805, 0, at);
  stand(stage, devil, [mx, dt + 0.02, -at], stage.width(at) * 0.337 * (devil.h / devil.w), [0.5, 0.985]);
  const [lx] = stage.spot(0.612, 0, at);
  lantern(stage, [lx, dt + 0.04, -at + 0.1], 0.62, 0.7, { glass: "#ffc4da", light: "#ff86b8" });

  const daisy = await cutOut(daisyDeadpan(WORDS.tag), 4.6);
  const near = 2.4;
  const w = stage.width(near) * 0.365;
  const [ex, ey, ez] = stage.spot(0, 1, near);
  stand(stage, daisy, [ex - 0.02, ey - 0.02, ez], (w * daisy.h) / daisy.w, [0, 1]);
  return stage.draw();
}

/** A door on a floor: its sign over it, and through the gap a little of what waits behind. Without words its light is out and it is shut. */
function door(stage: Stage, d: Door | null, x: number, y: number, n: number): void {
  const [w, h] = [0.84, 1.44];
  const wall = -OFF;
  stage.thing();
  stage.put(block(w + 0.2, h + 0.1, 0.08, 0.02), "#3f3868", [x, y + h / 2 + 0.05, wall + 0.02]);
  if (d !== null) {
    stage.put(block(w, h, 0.02, 0.01), "#f2ef9c", [x, y + h / 2, wall + 0.055], { glow: 0.85, ink: 0.5 });
    behind(stage, d.behind, x, y, wall + 0.08);
  }
  // The door itself, ajar.
  const leaf = new THREE.Group();
  leaf.position.set(x + w / 2, y, wall + 0.1);
  leaf.rotation.y = d === null ? 0 : 0.95;
  const color = d === null ? "#4c4f86" : ["#7fb0b8", "#c06a92", "#8f86c8", "#8fb58a", "#c9a56e", "#7fa0cc"][n % 6]!;
  const panel = stage.mesh(block(w, h, 0.05, 0.012), color, { gloss: 0.15 });
  panel.position.set(-w / 2, h / 2, 0);
  const knob = stage.mesh(new THREE.SphereGeometry(0.05, 14, 10), d === null ? "#77749c" : "#e9e4a0", { gloss: 1 });
  knob.position.set(-w + 0.1, h * 0.55, 0.06);
  leaf.add(panel, knob);
  stage.scene.add(leaf);

  const words = d?.words ?? [];
  // As tall as the floor leaves it, so that no letter of two lines runs over the border.
  const sign: Board = { words, w: 2.16, h: 1.06, ground: d === null ? "#57538a" : "#f6f0e2", letters: "#38205c", size: words.length === 1 ? 0.56 : 0.46, wide: words.some((line) => line.length > 14) ? 0.86 : 1, border: { color: d === null ? "#6b5590" : "#c23a72", in: 0.035, wide: 0.022 } };
  stage.thing();
  stage.put(block(sign.w + 0.07, sign.h + 0.07, 0.06, 0.02), "#4b4478", [x, y + h + 0.64, wall + 0.2]);
  stage.put(new THREE.PlaneGeometry(sign.w, sign.h), "#ffffff", [x, y + h + 0.64, wall + 0.24], { map: board(sign, 520), glow: d === null ? 0 : 0.35, ink: 0.7, rim: 0 });
}

function behind(stage: Stage, what: Behind, x: number, y: number, z: number): void {
  const put = (g: THREE.BufferGeometry, c: string, px: number, py: number): void => void stage.put(g, c, [x + px, y + py, z], { ink: 0.7 });
  if (what === "lockers") for (const i of [0, 1]) (put(block(0.25, 1.35, 0.04), "#6f9fc0", -0.27 + i * 0.27, 0.7), put(block(0.13, 0.03, 0.06), "#3a3560", -0.27 + i * 0.27, 1.2), put(block(0.13, 0.03, 0.06), "#3a3560", -0.27 + i * 0.27, 1.12));
  else if (what === "box") (put(block(0.44, 0.32, 0.06), "#c08f68", -0.17, 0.2), put(skin([limb([[0, 0, 0, 0.02], [0.02, 0.2, 0, 0.02]]), ball([-0.03, 0.24, 0], [0.09, 0.05, 0.03]), ball([0.09, 0.26, 0], [0.08, 0.05, 0.03])], 0.012), "#6fa06a", -0.22, 0.36));
  else if (what === "table") (put(block(0.5, 0.04, 0.05), "#8a5c6c", -0.15, 0.72), put(block(0.05, 0.7, 0.05), "#8a5c6c", -0.13, 0.36), put(new THREE.CylinderGeometry(0.02, 0.02, 0.16, 10), "#f8f4ff", -0.2, 0.82), put(new THREE.SphereGeometry(0.032, 10, 8).scale(1, 1.6, 1), "#d95080", -0.2, 0.93));
  else if (what === "heads") for (const [x, y] of [[-0.3, 0.95], [-0.08, 1.06], [-0.22, 0.62], [0.06, 0.7]] as const) put(skin([ball([0, 0, 0], [0.1, 0.12, 0.03]), ball([0, -0.26, 0], [0.17, 0.15, 0.03])], 0.014), "#6b4a86", x, y);
  else if (what === "screen") (put(block(0.5, 0.36, 0.05), "#3a3560", -0.14, 0.95), put(block(0.43, 0.29, 0.07), "#a9d8ee", -0.14, 0.95), put(block(0.5, 0.04, 0.05), "#8a5c6c", -0.14, 0.7));
  else if (what === "blackboard") (put(block(0.6, 0.5, 0.05), "#8a5c6c", -0.12, 1.12), put(block(0.53, 0.43, 0.07), "#4b7468", -0.12, 1.12));
  else (put(block(0.6, 0.24, 0.05), "#c98fb4", -0.12, 0.35), put(block(0.2, 0.14, 0.07), "#f6f0fa", -0.3, 0.5), put(block(0.24, 0.32, 0.05), "#e0d867", -0.12, 1.15));
}

/** The sign: each letter stands by itself on the roof, lit along its strokes; the last-but-one has given up. */
function losertownSign(stage: Stage): void {
  const off = OFF - 0.7;
  const [left, foot] = stage.spot(0.5, 0.236, off);
  const [right, top] = stage.spot(0.965, 0.115, off);
  const tall = top - foot;
  const made = [...WORDS.sign].map((c) => letter(c, tall, "words", 0.2, 0.84));
  const gap = (right - left - made.reduce((n, l) => n + l.wide, 0)) / (made.length - 1);
  stage.thing();
  for (const y of [0.25, 0.8]) stage.put(block(right - left + 0.3, 0.06, 0.06, 0.02), "#5a5288", [(left + right) / 2, foot + tall * y, -off - 0.25], { ink: 0.8 });
  for (let x = left; x <= right; x += (right - left) / 6) stage.put(pipe([[x, foot - 0.1, -off - 0.3], [x, foot + tall * 0.9, -off - 0.3]], 0.04), "#5a5288", [0, 0, 0], { ink: 0.8 });
  let x = left;
  made.forEach((l, i) => {
    const at = x + l.wide / 2;
    x += l.wide + gap;
    const dead = i === made.length - 2;
    stage.thing();
    stage.put(skin([l.body(0.22, 0.045)], 0.022), "#a8285e", [at, foot, -off]);
    stage.put(skin([l.body(0.08, -0.02)], 0.022), dead ? "#8b6f9e" : "#ff7fae", [at, foot, -off + 0.12], { glow: dead ? 0.2 : 0.9, ink: 0.7 });
    stage.put(new THREE.SphereGeometry(0.052, 14, 10), "#fffbd0", [0, -50, 0]);
    for (const [bx, by] of l.bulbs) stage.put(new THREE.SphereGeometry(0.055, 14, 10), dead ? "#a99bb8" : "#fffbd0", [at + bx, foot + by, -off + 0.18], { glow: dead ? 0.3 : 1, ink: 0.45 }, [0, 0, 0], true);
    if (!dead) stage.glow([at, foot + tall / 2, -off + 0.2], tall * 1.5, "#ff9fd0", 0.3);
  });
}
