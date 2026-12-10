// Scenes built from several models: the fight ground and the card picture.
import { join } from "node:path";
import type { Model, Vec3 } from "./model.ts";
import type { Image } from "./png.ts";
import { render, type Frame, type Lighting, type Scene } from "./render.ts";
import { underlay } from "./image.ts";
import { LIGHT, KEYLINE } from "./look.ts";

type Load = (file: string) => Model;

const mix = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const rgb = (h: string): Vec3 => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];

const SKY_TOP = rgb("#0d1830");
const SKY_LOW = rgb("#2b5068");
const WARM: Vec3 = [1.0, 0.68, 0.34];

function hash2(x: number, y: number): number {
  let h = Math.imul(x * 374761393 + y * 668265263, 1274126177);
  h ^= h >>> 13;
  return ((Math.imul(h, 1103515245) >>> 0) % 100000) / 100000;
}

/** A night sky: a gradient, stars, a round moon. Drawn under the picture. */
function nightSky(horizon: number, moon: [number, number, number]): (x: number, y: number) => Vec3 {
  const [mx, my, mr] = moon;
  return (x, y) => {
    const t = Math.min(1, Math.max(0, y / horizon));
    let c = mix(SKY_TOP, SKY_LOW, t * t);
    const d = Math.hypot(x - mx, y - my);
    if (d < mr) return mix(rgb("#dcecf6"), rgb("#b9d3e4"), Math.max(0, (x - mx + y - my) / (2 * mr)) * 0.6);
    if (d < mr * 3.2) c = mix(c, rgb("#5b86a0"), 0.22 * (1 - (d - mr) / (mr * 2.2)) ** 2);
    // Stars: a sparse grid of points, brighter higher up.
    const gx = Math.floor(x / 9);
    const gy = Math.floor(y / 9);
    if (hash2(gx, gy) > 0.985 && x % 9 === Math.floor(hash2(gy, gx) * 8) && y % 9 === Math.floor(hash2(gx + 7, gy) * 8)) {
      c = mix(c, [0.9, 0.95, 1], 0.9 * (1 - t));
    }
    return c;
  };
}

/** The ground's terrain as a scene and a frame; the sky goes under it afterwards. */
export function groundScene(load: Load, dir: string): { scene: Scene; frame: Frame } {
  const BLOCK = 32; // final px per block
  const W = 56 * BLOCK;
  const H = 640;
  const post: Vec3 = [51.5, 3, -6];
  const lamp: Vec3 = [post[0] - 1.0, post[1] + 3.1, post[2] + 0.25];
  const light: Lighting = { ...LIGHT, points: [{ pos: lamp, rgb: [WARM[0] * 1.6, WARM[1] * 1.6, WARM[2] * 1.6], radius: 9 }] };
  const fogNear = { rgb: SKY_LOW, near: 8, far: 26, max: 0.5 };
  const scene: Scene = {
    camera: { turn: 0, pitch: 12, px: BLOCK, ss: 3 },
    light,
    keyline: { ...KEYLINE, inner: 0.8 },
    objects: [
      { model: load(join(dir, "ground.vox")), pose: "rest", at: [0, 0, 0], scale: 1, keyline: false, creases: true, ground: false, fog: fogNear },
      { model: load(join(dir, "lantern.vox")), pose: "rest", at: post, scale: 0.25, keyline: true, creases: true, ground: false, fog: fogNear },
      { model: load(join(dir, "hills.vox")), pose: "rest", at: [-1, -2, -34], scale: 0.5, keyline: false, creases: false, ground: false, fog: { rgb: SKY_LOW, near: 28, far: 46, max: 0.75 } },
    ],
  };
  return { scene, frame: { w: W, h: H, ox: 0, oy: H + 8 } };
}

export function groundPicture(load: Load, dir: string): Image {
  const { scene, frame } = groundScene(load, dir);
  return underlay(render(scene, frame), nightSky(frame.h * 0.4, [frame.w * 0.78, 52, 22]));
}

export function cardPicture(load: Load, dir: string): Image {
  const W = 900;
  const H = 300;
  const bite: Vec3 = [4, 4, 4];
  const light: Lighting = { ...LIGHT, points: [{ pos: bite, rgb: [WARM[0] * 0.8, WARM[1] * 0.8, WARM[2] * 0.8], radius: 30 }] };
  const scene: Scene = {
    camera: { turn: 20, pitch: 24, px: 8, ss: 3 },
    light,
    keyline: KEYLINE,
    objects: [
      { model: load(join(dir, "card.vox")), pose: "rest", at: [0, 0, 0], scale: 1, keyline: true, creases: true, ground: false, fog: { rgb: rgb("#16223a"), near: 10, far: 90, max: 0.7 } },
    ],
  };
  return render(scene, { w: W, h: H, ox: Math.round(W * 0.36), oy: Math.round(H * 0.74) });
}
