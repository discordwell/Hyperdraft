// The opening's first picture: the company barbecue. Daisy has just been eaten at it, stands in front of it, and chews.
// Nothing says so but her ear tag in a burger.
//
// Change a word here and run `node games/last-train/art/scenes/render.ts bbq` (from yard/).

import * as THREE from "three";
import { board } from "./kit/boards.ts";
import { cutOut } from "./kit/cutout.ts";
import { HANGS, person } from "./kit/people.ts";
import { block, ground, lamps, pipe, sky, smoke, stand, tufts } from "./kit/set.ts";
import { ball, limb, skin, slab } from "./kit/solids.ts";
import { Stage } from "./kit/stage.ts";
import { DAISY_NEAR } from "./kit/figures.ts";

export const WORDS = {
  // 2026-12-23, the owner's wording.
  banner: "UnitedHealth Company BBQ",
  stickers: ["Doug", "Ask me!", "Brenda"],
} as const;

export async function bbq(): Promise<HTMLCanvasElement> {
  const stage = new Stage(
    { at: [0, 1.55, 0], field: 30, horizon: 0.43 },
    {
      from: [-0.45, 0.8, 0.6],
      lit: "#fbf4ff",
      shade: "#8d7cb6",
      rim: { from: [0.5, 0.8], color: "#ffb7dd" },
      haze: { color: "#7a5ea6", near: 7, far: 40, most: 0.85 },
      lamps: [
        { at: [0.9, 1.0, -5.6], reach: 2.2, color: "#f4f08a", strength: 0.5 },
        { at: [1.5, 2.7, -7.6], reach: 3.4, color: "#f0ee90", strength: 0.35 },
        { at: [3.0, 2.7, -7.6], reach: 3.0, color: "#f0ee90", strength: 0.35 },
      ],
      ink: "#2a1231",
      shadows: { middle: [0.8, 0.8, -6], reach: 6 },
    },
  );
  sky(stage, { colors: [[0, "#33215f"], [0.2, "#4a2d7c"], [0.36, "#8a4a96"], [0.44, "#d0709f"]], cloud: "#7f559c", clouds: 0.8, stars: 40, seed: 5 });

  // The lawn, and the company's block behind it.
  ground(stage, "#5f7a63");
  tufts(stage, 260, (r) => { const z = -3.6 - r() ** 1.6 * 12; return { at: [(r() - 0.5) * -z * 1.1, 0, z], size: 0.1 + r() * 0.08 }; }, ["#6f8b6b", "#54705c"], 3);
  stage.thing();
  for (const [x, w, h] of [[8.4, 17, 9]] as const) {
    stage.put(block(w, h, 6, 0.1), "#4a4280", [x, h / 2, -29]);
    for (let j = 0; j < Math.floor(h / 1.2); j++)
      for (let i = 0; i < Math.floor(w / 1.25); i++) {
        const on = (i * 7 + j * 11) % 9 < 2;
        stage.put(block(0.95, 0.7, 0.1, 0.02), on ? "#f3f2a4" : "#5c5796", [x - w / 2 + 0.8 + i * 1.25, 0.9 + j * 1.2, -25.96], { glow: on ? 1 : 0, ink: 0.6 });
      }
  }
  stage.thing();
  stage.put(skin(Array.from({ length: 34 }, (_, i) => ball([-13 + i * 0.85, 0.35 + ((i * 13) % 7) * 0.05, -17 + ((i * 5) % 3) * 0.2], 0.72 + ((i * 7) % 5) * 0.07, 0.3)), 0.1), "#4c5f78");

  // The banner, on two poles, and lamps from pole to pole.
  const off = 8.6;
  const [left, top] = stage.spot(0.475, 0.12, off);
  const [right, foot] = stage.spot(0.985, 0.275, off);
  stage.thing();
  for (const x of [left - 0.09, right + 0.06]) stage.put(pipe([[x, 0, -off], [x, top + 0.18, -off]], 0.045), "#8f8db0", [0, 0, 0], { gloss: 1 });
  stage.thing();
  const [bw, bh] = [right - left, top - foot];
  const cloth = new THREE.PlaneGeometry(bw, bh, 40, 6);
  const at = cloth.attributes["position"] as THREE.BufferAttribute;
  for (let i = 0; i < at.count; i++) {
    const t = at.getX(i) / bw + 0.5;
    at.setY(i, at.getY(i) - 0.05 * 4 * t * (1 - t));
    at.setZ(i, 0.03 * Math.sin(t * 19));
  }
  cloth.computeVertexNormals();
  stage.put(cloth, "#ffffff", [(left + right) / 2, (top + foot) / 2, -off], { rim: 0, map: board({ words: [WORDS.banner], w: bw, h: bh, ground: "#f5eefb", letters: "#3b2a78", size: bh * 0.5, face: "words", border: { color: "#3b2a78", in: 0.05, wide: 0.022 } }, 400) });

  lamps(stage, [left - 0.09, 2.35, -off - 0.05], [-7.2, 2.7, -11], 0.22, 9, 0.5);
  lamps(stage, [left - 0.09, 2.35, -off - 0.05], [right + 0.06, 2.35, -off - 0.05], 0.12, 10, 0.4);

  // The smoker.
  stage.thing();
  const [sx] = stage.spot(0.43, 0, 8.2);
  stage.put(skin([limb([[-0.6, 1.0, 0, 0.4], [0.6, 1.0, 0, 0.4]])], 0.02), "#45415f", [sx, 0, -8.2], { gloss: 1 });
  for (const x of [-0.42, 0.42]) stage.put(new THREE.TorusGeometry(0.405, 0.022, 10, 48).rotateY(Math.PI / 2), "#8f8db0", [sx + x, 1.0, -8.2], { gloss: 1 });
  stage.put(pipe([[sx - 0.72, 1.3, -8.2], [sx - 0.72, 2.0, -8.2]], 0.085), "#56527a", [0, 0, 0], { gloss: 1 });
  stage.put(block(0.4, 0.05, 0.05, 0.02), "#a7a5c4", [sx, 0.98, -7.76], { gloss: 1 });
  for (const x of [-0.5, 0.5]) stage.put(pipe([[sx + x, 0.68, -8], [sx + x * 1.15, 0, -7.9]], 0.035), "#56527a");
  smoke(stage, [sx - 0.72, 2.05, -8.8], [sx + 1.2, 4.6, -10], 0.1, 0.5, "#8d79b4", 4, { ink: 0.3 });

  // The grill, and the man pleased with his tongs.
  const [gx] = stage.spot(0.55, 0, 5.9);
  stage.thing();
  stage.put(skin([ball([0, 0.86, 0], [0.36, 0.27, 0.36], 0.02)], 0.014, [slab([0, 1.36, 0], [0.6, 0.5, 0.6], 0.01)]), "#464160", [gx, 0, -5.9], { gloss: 1 });
  stage.put(new THREE.TorusGeometry(0.36, 0.02, 10, 44).rotateX(Math.PI / 2), "#a7a5c4", [gx, 0.86, -5.9], { gloss: 1 });
  stage.put(new THREE.CylinderGeometry(0.33, 0.33, 0.02, 36), "#f6f3a0", [gx, 0.85, -5.9], { glow: 1 });
  for (let i = 0; i < 4; i++) stage.put(skin([ball([0, 0, 0], [0.085, 0.028, 0.085])], 0.008), "#6b3b40", [gx - 0.18 + (i % 2) * 0.24 + i * 0.03, 0.885, -5.9 + (i < 2 ? 0.1 : -0.12)]);
  for (const a of [0.6, 2.7, 4.7]) stage.put(pipe([[gx + Math.cos(a) * 0.2, 0.65, -5.9 + Math.sin(a) * 0.2], [gx + Math.cos(a) * 0.36, 0, -5.9 + Math.sin(a) * 0.36]], 0.022), "#8f8db0", [0, 0, 0], { gloss: 1 });
  stage.glow([gx, 0.95, -5.9], 0.75, "#f0ee80", 0.5);

  const sticker = (name: string) => ({ words: [name], w: 0.12, h: 0.075, ground: "#fdfbff", letters: "#3a3550", size: 0.045, border: { color: "#5b62c8", in: 0.004, wide: 0.012 } });
  const spot = (x: number, d: number) => [stage.spot(x, 0, d)[0], 0, -d] as const;
  person(stage, {
    at: spot(0.615, 6.6), turn: -0.25, tall: 1.76, belly: 0.09, skin: "#eab9a2", hair: { color: "#7b5a4e", cut: "short" }, shirt: "#7fa6d8", trousers: "#b7a48f", apron: "#f3edf6",
    lanyard: "#8fd0c0", right: { elbow: [-0.36, 1.2, 0.1], hand: [-0.34, 1.5, 0.22] }, left: { elbow: [0.4, 1.14, -0.04], hand: [0.2, 0.97, 0.12] },
    head: [-0.15, -0.08, 0.08], face: { eyes: 0.75, brows: -0.2, mouth: "grin" },
    holds: (add) => {
      add(skin([limb([[-0.34, 1.5, 0.24, 0.011], [-0.31, 1.74, 0.31, 0.012], [-0.345, 1.92, 0.35, 0.015]]), limb([[-0.34, 1.5, 0.24, 0.011], [-0.39, 1.74, 0.31, 0.012], [-0.375, 1.92, 0.35, 0.015]])], 0.006), "#c9c8de", { gloss: 1 });
      add(skin([ball([-0.36, 1.945, 0.36], [0.085, 0.03, 0.08])], 0.007), "#7a4346");
    },
  });
  // Two who eat, and one who takes a call.
  person(stage, {
    at: spot(0.735, 7.1), turn: 0.2, tall: 1.58, skin: "#c98f77", hair: { color: "#4b3350", cut: "bob" }, shirt: "#e8b9cf", long: true, trousers: "#54507c", vest: "#6b74b8",
    lanyard: "#e9e06a", right: { elbow: [-0.3, 1.14, 0.06], hand: [-0.09, 1.36, 0.24] }, left: { elbow: [0.29, 1.12, 0.06], hand: [0.12, 1.14, 0.3] },
    head: [0.1, 0.12, 0], face: { eyes: 0.5, brows: -0.3, mouth: "chew" },
    holds: (add) => {
      add(skin([ball([-0.09, 1.4, 0.3], [0.07, 0.036, 0.065])], 0.006), "#d8a878");
      add(new THREE.CylinderGeometry(0.13, 0.09, 0.022, 30).translate(0.12, 1.2, 0.34), "#fbf8ff");
    },
  });
  person(stage, {
    at: spot(0.835, 6.7), turn: -0.45, tall: 1.7, belly: 0.05, skin: "#eec4ae", hair: { color: "#b6aebf", cut: "bald" }, shirt: "#e9e4f2", long: true, trousers: "#6f6a92", vest: "#4d5b8c", sticker: sticker(WORDS.stickers[1]),
    lanyard: "#e57fa5", right: { elbow: [-0.31, 1.13, 0.08], hand: [-0.16, 1.12, 0.32] }, left: { elbow: [0.33, 1.14, 0.0], hand: [0.36, 1.42, 0.2] },
    head: [-0.15, 0.05, -0.06], face: { eyes: 0.85, brows: -0.5, mouth: "open", glasses: true },
    holds: (add) => {
      add(new THREE.CylinderGeometry(0.13, 0.09, 0.022, 30).translate(-0.16, 1.18, 0.36), "#fbf8ff");
      add(skin([ball([-0.16, 1.215, 0.36], [0.07, 0.03, 0.065])], 0.006), "#d8a878");
    },
  });
  person(stage, {
    at: spot(0.94, 7.4), turn: 0.9, tall: 1.68, skin: "#b57c62", hair: { color: "#352640", cut: "visor", hat: "#d7e27a" }, shirt: "#a9d3c5", trousers: "#a99a8c",
    lanyard: "#6b74b8", right: { elbow: [-0.33, 1.2, 0.1], hand: [-0.17, 1.6, 0.08] }, left: { elbow: [0.36, 1.14, 0.12], hand: [0.3, 1.32, 0.4] },
    head: [0.1, 0.05, 0.12], face: { eyes: 0.6, brows: 0.9, mouth: "open" }, holds: (add) => void add(block(0.035, 0.17, 0.08).translate(-0.19, 1.65, 0.07), "#3a3550"),
  });
  person(stage, { at: spot(0.695, 10.5), turn: -0.7, tall: 1.6, skin: "#e5b49c", hair: { color: "#a0714f", cut: "bun" }, shirt: "#c7a9da", trousers: "#5c5784", vest: "#5f6aa8", right: HANGS(-1), left: { elbow: [0.3, 1.13, 0.05], hand: [0.14, 1.2, 0.3] }, face: { eyes: 0.6, brows: 0, mouth: "line" } });
  person(stage, { at: spot(0.9, 11), turn: -0.2, tall: 1.66, skin: "#8d5c4c", hair: { color: "#2f2438", cut: "short" }, shirt: "#e2d38c", trousers: "#6a658e", vest: "#56609b", right: HANGS(-1), left: { elbow: [0.3, 1.13, 0.05], hand: [0.14, 1.2, 0.3] }, face: { eyes: 0.6, brows: 0, mouth: "line" } });

  // The table nearest to us, and what is left of her on it.
  stage.thing();
  const [tl] = stage.spot(0.41, 0, 3.6);
  stage.put(block(3.4, 0.045, 0.8, 0.02), "#cfc8e2", [tl + 1.7, 0.72, -3.75]);
  for (const x of [0.15, 1.6]) stage.put(pipe([[tl + x, 0.7, -3.5], [tl + x, 0, -3.5]], 0.02), "#8f8db0", [0, 0, 0], { gloss: 1 });
  const plate = (x: number, d: number, s: number): void => {
    stage.thing();
    stage.put(new THREE.CylinderGeometry(0.17 * s, 0.115 * s, 0.025, 40), "#fbf8ff", [x, 0.757, -d]);
    stage.put(new THREE.CylinderGeometry(0.115 * s, 0.115 * s, 0.004, 40), "#e4ddf0", [x, 0.772, -d], { ink: 0.6 });
  };
  const [ux] = stage.spot(0.5, 0, 3.5);
  plate(ux, 3.6, 1.25);
  burger(stage, [ux, 0.775, -3.6], 1.5);
  plate(ux + 0.75, 3.8, 1);
  stage.put(skin([limb([[-0.1, 0, 0, 0.026], [0, 0.012, 0.02, 0.03], [0.1, 0, 0, 0.026]])], 0.007), "#a8584f", [ux + 0.75, 0.8, -3.8]);
  stage.thing();
  for (const [x, c] of [[0.42, "#c8385f"], [0.52, "#e5dc62"]] as const) {
    stage.put(skin([limb([[0, 0.04, 0, 0.04], [0, 0.15, 0, 0.036]], 0.02), limb([[0, 0.17, 0, 0.022], [0, 0.23, 0, 0.007]], 0.01)], 0.006), c, [ux + x, 0.74, -3.95]);
  }

  // Daisy, nearer than all of it.
  const daisy = await cutOut({ ...DAISY_NEAR, flip: true }, 4.2);
  const near = 2.5;
  const wide = stage.width(near) * 0.385;
  const [dx, dy, dz] = stage.spot(0, 1.0, near);
  stand(stage, daisy, [dx - 0.012, dy - 0.02, dz], (wide * daisy.h) / daisy.w, [0, 1]);
  return stage.draw();
}

/** A burger with her ear tag in it, as a flag is stuck in one. */
function burger(stage: Stage, at: readonly [number, number, number], s: number): void {
  stage.thing();
  const put = (g: THREE.BufferGeometry, c: string, y: number, paint = {}) => stage.put(g.scale(s, s, s), c, [at[0], at[1] + y * s, at[2]], paint);
  put(skin([ball([0, 0.018, 0], [0.1, 0.024, 0.1])], 0.005), "#d9a877", 0);
  put(skin(Array.from({ length: 11 }, (_, i) => ball([Math.cos(i * 0.571) * 0.09, 0.04 + (i % 2) * 0.008, Math.sin(i * 0.571) * 0.09], [0.034, 0.01, 0.03], 0.012)), 0.004), "#a9cf62", 0);
  put(skin([ball([0, 0.062, 0], [0.105, 0.022, 0.105])], 0.005), "#6f3f3f", 0);
  put(skin([slab([0, 0.082, 0], [0.09, 0.005, 0.09], 0.004, [0, 0.6, 0]), limb([[0.0, 0.08, 0.1, 0.01], [0.0, 0.055, 0.108, 0.007]], 0.02)], 0.004), "#ece27a", 0);
  put(skin([ball([0, 0.09, 0], [0.105, 0.072, 0.105])], 0.005, [slab([0, 0.038, 0], [0.2, 0.05, 0.2], 0.003)]), "#dfae7c", 0);
  for (let i = 0; i < 12; i++) {
    const [a, r] = [i * 2.4, 0.02 + (i % 4) * 0.018];
    put(skin([ball([Math.cos(a) * r, 0.09 + 0.072 * Math.sqrt(1 - (r / 0.105) ** 2), Math.sin(a) * r], [0.0065, 0.003, 0.0045])], 0.002), "#f7ecd2", 0, { ink: 0.3 });
  }
  put(pipe([[0.01, 0.13, 0], [0.016, 0.2, 0]], 0.004), "#c9b7a0", 0, { ink: 0.5 });
  const tag = new THREE.Shape();
  tag.moveTo(-0.042, -0.052), tag.lineTo(0.042, -0.052), tag.lineTo(0.042, 0.02), tag.lineTo(0.014, 0.038), tag.lineTo(0.012, 0.062), tag.lineTo(-0.012, 0.062), tag.lineTo(-0.014, 0.038), tag.lineTo(-0.042, 0.02);
  const plastic = new THREE.ExtrudeGeometry(tag, { depth: 0.006, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.003, bevelSegments: 3 }).rotateZ(-0.16).rotateY(-0.12).translate(0.018, 0.24, 0);
  put(plastic, "#dcd843", 0);
  put(new THREE.CylinderGeometry(0.0055, 0.0055, 0.02, 14).rotateX(Math.PI / 2).translate(0.0245, 0.287, 0.006), "#3a2440", 0, { ink: 0 });
}
