// A built style's look and its scenes: data in the game's art folder, `yard/games/<id>/art/built/<style>/`.
//
// look.json, the style's one look, which every figure is rendered in:
//
//   { "hero": "<figure id>",                       the figure whose idle sets the scale (the finals' hero)
//     "camera": { "turn": 34, "pitch": 14, "ss": 2 },
//     "light": { "sky": [r, g, b], "ground": [r, g, b], "ao": 0.42,
//                "lights": [{ "dir": [x, y, z], "rgb": [r, g, b] }, ...] },
//     "keyline": { "rgb": [r, g, b], "outer": 0.3, "inner": 0.15, "crease": 1.4 } }
//
// Colours are 0..1 a channel. A figure's keyline widths are in voxels, so every figure of the cast carries the same line
// at its own size. A figure faces +x in its model; one shown facing left is rendered mirrored with its light, so its
// face stays lit.
//
// A scene (`scenes/<picture file>.scene`, a place, a card, a relic, a bust, a panel), one line a step:
//
//   size plate | card | square | <w> <h>         the catalog's sizes (tools/art/jobs.ts SIZE), or pixels
//   camera px <n> [turn <a>] [pitch <a>] [ss <n>]    final pixels a world unit; the look's turn, pitch and ss by default
//   origin <x> <y>                               where the world's origin lands, as shares of the width and the height
//   keyline [outer <px>] [inner <px>] [crease <voxels>]   in final pixels; the look's, at this scene's px, by default
//   sky <top> <low> [horizon <share>] [moon <x> <y> <r> [<colour>]] [stars]   a backdrop drawn under the picture
//   point <x> <y> <z> <colour> <radius> [strength <s>]   a point light, beside the look's
//   object <model file> [pose <p>] [at <x> <y> <z>] [scale <s>] [keyline] [creases] [ground] [face left]
//          [fog <colour> <near> <far> <max>]
//
// Without `sky` the picture keeps its alpha (a relic or a bust is a cut-out). Model files are named from the scene's
// folder: `../figures/miner.vox` stands a figure in a scene.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { SIZE } from "../jobs.ts";
import type { Model, Vec3 } from "./model.ts";
import { ModelError, uncomment } from "./model.ts";
import type { Image } from "./png.ts";
import type { Fog, Frame, KeylineStyle, Lighting, PointLight, Scene, SceneObject } from "./render.ts";
import { render } from "./render.ts";
import { underlay } from "./image.ts";

export type Look = {
  readonly hero: string;
  readonly camera: { readonly turn: number; readonly pitch: number; readonly ss: number };
  readonly light: Lighting;
  /** outer and inner in voxels. */
  readonly keyline: KeylineStyle;
};

export const LOOK = "look.json";

const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
function vec(v: unknown, where: string): Vec3 {
  if (!Array.isArray(v) || v.length !== 3 || !v.every(isNum)) throw new ModelError(`${where}: three numbers, [r, g, b] or [x, y, z]`);
  const [a, b, c] = v as [number, number, number];
  return [a, b, c];
}
function num(o: Record<string, unknown>, k: string, where: string): number {
  const v = o[k];
  if (!isNum(v)) throw new ModelError(`${where}: "${k}" is not a number`);
  return v;
}
function obj(v: unknown, where: string): Record<string, unknown> {
  if (v === null || typeof v !== "object" || Array.isArray(v)) throw new ModelError(`${where}: not an object`);
  return v as Record<string, unknown>;
}

/** Reads a style's look.json. */
export function parseLook(text: string, file: string): Look {
  const o = obj(JSON.parse(text) as unknown, file);
  if (typeof o["hero"] !== "string" || o["hero"] === "") throw new ModelError(`${file}: "hero" names the figure whose idle sets the scale`);
  const cam = obj(o["camera"], `${file} camera`);
  const light = obj(o["light"], `${file} light`);
  const key = obj(o["keyline"], `${file} keyline`);
  const lights = light["lights"];
  if (!Array.isArray(lights)) throw new ModelError(`${file} light: "lights" is a list of { dir, rgb }`);
  return {
    hero: o["hero"],
    camera: { turn: num(cam, "turn", `${file} camera`), pitch: num(cam, "pitch", `${file} camera`), ss: Math.max(1, Math.round(num(cam, "ss", `${file} camera`))) },
    light: {
      sky: vec(light["sky"], `${file} light.sky`),
      ground: vec(light["ground"], `${file} light.ground`),
      ao: num(light, "ao", `${file} light`),
      lights: lights.map((l: unknown, i) => {
        const x = obj(l, `${file} light.lights[${i}]`);
        return { dir: vec(x["dir"], `${file} light.lights[${i}].dir`), rgb: vec(x["rgb"], `${file} light.lights[${i}].rgb`) };
      }),
    },
    keyline: { rgb: vec(key["rgb"], `${file} keyline.rgb`), outer: num(key, "outer", `${file} keyline`), inner: num(key, "inner", `${file} keyline`), crease: num(key, "crease", `${file} keyline`) },
  };
}

export const readLook = (dir: string): Look => parseLook(readFileSync(join(dir, LOOK), "utf8"), join(dir, LOOK));

/** The look's light for a figure facing left: the scene is mirrored, so its lights are too. */
export const mirrorLight = (l: Lighting): Lighting => ({ ...l, lights: l.lights.map((x) => ({ ...x, dir: [-x.dir[0], x.dir[1], x.dir[2]] as Vec3 })) });

// ---------------------------------------------------------------------------
// Scenes

export type Sky = { readonly top: Vec3; readonly low: Vec3; readonly horizon: number; readonly moon: { readonly x: number; readonly y: number; readonly r: number; readonly rgb: Vec3 } | null; readonly stars: boolean };

export type SceneObjectSpec = Omit<SceneObject, "model"> & { readonly file: string };

/** A scene file read: what it renders, before its models are loaded. */
export type SceneSpec = {
  readonly file: string;
  readonly size: readonly [number, number];
  readonly camera: { readonly px: number; readonly turn: number | null; readonly pitch: number | null; readonly ss: number | null };
  readonly origin: readonly [number, number];
  readonly keyline: { readonly outer: number | null; readonly inner: number | null; readonly crease: number | null };
  readonly sky: Sky | null;
  readonly points: readonly PointLight[];
  readonly objects: readonly SceneObjectSpec[];
};

export const colourOf = (s: string | undefined, where: string): Vec3 => {
  const m = /^#([0-9a-fA-F]{6})$/.exec(s ?? "");
  if (m === null) throw new ModelError(`${where}: colour must be #rrggbb, got "${s ?? ""}"`);
  const n = parseInt(m[1]!, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

export function parseScene(text: string, file: string): SceneSpec {
  let size: readonly [number, number] | null = null;
  let camera: SceneSpec["camera"] | null = null;
  let origin: readonly [number, number] = [0.5, 0.5];
  let keyline: SceneSpec["keyline"] = { outer: null, inner: null, crease: null };
  let sky: Sky | null = null;
  const points: PointLight[] = [];
  const objects: SceneObjectSpec[] = [];
  text.split("\n").forEach((raw, i) => {
    const where = `${file}:${i + 1}`;
    const line = uncomment(raw);
    if (line === "") return;
    const w = line.split(/\s+/);
    const n = (j: number): number => {
      const v = Number(w[j]);
      if (!Number.isFinite(v)) throw new ModelError(`${where}: "${w[j] ?? ""}" is not a number`);
      return v;
    };
    /** The number after a named option, or null when the line lacks it. */
    const opt = (name: string): number | null => {
      const at = w.indexOf(name);
      return at < 0 ? null : n(at + 1);
    };
    switch (w[0]) {
      case "size": {
        const named = w[1] === "plate" || w[1] === "card" || w[1] === "square" ? SIZE[w[1]] : null;
        size = named ?? [n(1), n(2)];
        break;
      }
      case "camera": {
        const px = opt("px");
        if (px === null) throw new ModelError(`${where}: camera needs px <final pixels a world unit>`);
        camera = { px, turn: opt("turn"), pitch: opt("pitch"), ss: opt("ss") };
        break;
      }
      case "origin":
        origin = [n(1), n(2)];
        break;
      case "keyline":
        keyline = { outer: opt("outer"), inner: opt("inner"), crease: opt("crease") };
        break;
      case "sky": {
        const m = w.indexOf("moon");
        const moonColour = m >= 0 && w[m + 4]?.startsWith("#") === true ? colourOf(w[m + 4], where) : ([0.86, 0.93, 0.96] as Vec3);
        sky = { top: colourOf(w[1], where), low: colourOf(w[2], where), horizon: opt("horizon") ?? 0.4, moon: m < 0 ? null : { x: n(m + 1), y: n(m + 2), r: n(m + 3), rgb: moonColour }, stars: w.includes("stars") };
        break;
      }
      case "point": {
        const s = opt("strength") ?? 1;
        const rgb = colourOf(w[4], where);
        points.push({ pos: [n(1), n(2), n(3)], rgb: [rgb[0] * s, rgb[1] * s, rgb[2] * s], radius: n(5) });
        break;
      }
      case "object": {
        const f = w[1];
        if (f === undefined) throw new ModelError(`${where}: object needs a model file`);
        const at = w.indexOf("at");
        const fogAt = w.indexOf("fog");
        const fog: Fog | undefined = fogAt < 0 ? undefined : { rgb: colourOf(w[fogAt + 1], where), near: n(fogAt + 2), far: n(fogAt + 3), max: n(fogAt + 4) };
        const pose = w.indexOf("pose");
        objects.push({
          file: f,
          pose: pose < 0 ? "rest" : (w[pose + 1] ?? "rest"),
          at: at < 0 ? [0, 0, 0] : [n(at + 1), n(at + 2), n(at + 3)],
          scale: opt("scale") ?? 1,
          keyline: w.includes("keyline"),
          creases: w.includes("creases"),
          ground: w.includes("ground"),
          flipX: w.includes("face") && w[w.indexOf("face") + 1] === "left",
          ...(fog === undefined ? {} : { fog }),
        });
        break;
      }
      default:
        throw new ModelError(`${where}: unknown line "${w[0] ?? ""}"`);
    }
  });
  if (size === null) throw new ModelError(`${file}: no size line`);
  if (camera === null) throw new ModelError(`${file}: no camera line`);
  if (objects.length === 0) throw new ModelError(`${file}: no object`);
  return { file, size, camera, origin, keyline, sky, points, objects };
}

export const readScene = (file: string): SceneSpec => parseScene(readFileSync(file, "utf8"), file);

/** The model files a scene names, as paths. */
export const sceneModels = (s: SceneSpec): string[] => [...new Set(s.objects.map((o) => join(dirname(s.file), o.file)))];

const mix = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

function hash2(x: number, y: number): number {
  let h = Math.imul(x * 374761393 + y * 668265263, 1274126177);
  h ^= h >>> 13;
  return ((Math.imul(h, 1103515245) >>> 0) % 100000) / 100000;
}

/** A sky: a gradient to the horizon, a sparse field of stars fading toward it, a round moon with a halo. */
export function skyAt(sky: Sky, w: number, h: number): (x: number, y: number) => Vec3 {
  const horizon = sky.horizon * h;
  const moon = sky.moon === null ? null : { x: sky.moon.x * w, y: sky.moon.y * h, r: sky.moon.r, rgb: sky.moon.rgb };
  return (x, y) => {
    const t = Math.min(1, Math.max(0, y / horizon));
    let c = mix(sky.top, sky.low, t * t);
    if (moon !== null) {
      const d = Math.hypot(x - moon.x, y - moon.y);
      if (d < moon.r) return mix(moon.rgb, mix(moon.rgb, sky.low, 0.25), Math.max(0, (x - moon.x + y - moon.y) / (2 * moon.r)) * 0.6);
      if (d < moon.r * 3.2) c = mix(c, mix(moon.rgb, sky.low, 0.6), 0.22 * (1 - (d - moon.r) / (moon.r * 2.2)) ** 2);
    }
    if (sky.stars) {
      const gx = Math.floor(x / 9);
      const gy = Math.floor(y / 9);
      if (hash2(gx, gy) > 0.985 && x % 9 === Math.floor(hash2(gy, gx) * 8) && y % 9 === Math.floor(hash2(gx + 7, gy) * 8)) c = mix(c, [0.9, 0.95, 1], 0.9 * (1 - t));
    }
    return c;
  };
}

/** Renders a scene with its models loaded, in the style's look. */
export function renderScene(spec: SceneSpec, look: Look, load: (file: string) => Model): Image {
  const [w, h] = spec.size;
  const px = spec.camera.px;
  const keyline: KeylineStyle = {
    rgb: look.keyline.rgb,
    outer: spec.keyline.outer ?? look.keyline.outer * px,
    inner: spec.keyline.inner ?? look.keyline.inner * px,
    crease: spec.keyline.crease ?? look.keyline.crease,
  };
  const scene: Scene = {
    camera: { px, turn: spec.camera.turn ?? look.camera.turn, pitch: spec.camera.pitch ?? look.camera.pitch, ss: spec.camera.ss ?? look.camera.ss },
    light: { ...look.light, points: spec.points },
    keyline,
    objects: spec.objects.map(({ file, ...o }) => ({ ...o, model: load(join(dirname(spec.file), file)) })),
  };
  const frame: Frame = { w, h, ox: Math.round(spec.origin[0] * w), oy: Math.round(spec.origin[1] * h) };
  const img = render(scene, frame);
  return spec.sky === null ? img : underlay(img, skyAt(spec.sky, w, h));
}
