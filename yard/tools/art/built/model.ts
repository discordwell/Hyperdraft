// The model format of the built art route (DESIGN 7.1): a figure, a ground or a small scene's props, written by hand as
// text, one line a step. A model is data in the game's art folder, `yard/games/<id>/art/built/<style>/`.
//
//   model <name>
//   use palette                                  the style's colours, `palette.vox` beside the model
//   colour <key> #rrggbb [glow g] [jitter j]     glow 0..1: shows its own colour unlit; jitter: brightness spread a box
//   part <name> [parent <p>] [pivot x y z] [rx a] [ry a] [rz a] [hidden] [loose]
//   part <name> like <other> [mirror] [parent <p>]
//     box  x y z  w h d  <colour> [cell n]       fills x..x+w-1 and so on; cell n: jitter in n-voxel cells
//     ball cx cy cz  rx ry rz  <colour>          an ellipsoid of voxels
//     paint x y z  w h d  <colour>               recolours voxels already filled
//     hill x y z  depth  <body> <top>  <heights> terrain: a column a character, heights in base 36
//     -box x y z w h d   /   -ball cx cy cz rx ry rz   carve
//   pose <name> [from <pose>] [float]
//     <part> [rx a] [ry a] [rz a] [dx d] [dy d] [dz d] [hide] [show]
//
// Axes: x forward (a figure faces +x, screen right), y up, z toward the camera (the figure's near side). Coordinates are
// voxels in one frame for the whole model, written as it stands at rest; a part's pivot is in that frame. rz swings a
// part in the side plane (positive lifts a hanging arm forward). A `loose` part (a tool, a tail) does not set where the
// figure stands: the lowest cube of the rest is put on the ground. A figure's poses are named as the game's pose plan
// names them (idle, attack, hit, ...); `rest` is the model as written.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";

export type Vec3 = [number, number, number];

export type Colour = {
  readonly key: string;
  /** 0..1 a channel. */
  readonly rgb: Vec3;
  /** 0 is lit normally; 1 shows its own colour unlit. */
  glow: number;
  /** Brightness spread between boxes (or cells of a box). */
  jitter: number;
};

export type Cell = { c: number; readonly box: number };

export type Part = {
  readonly name: string;
  parent: string | null;
  pivot: Vec3;
  readonly cells: Map<number, Cell>;
  hidden: boolean;
  /** Does not count when the figure is set on the ground (a tool, a tail). */
  loose: boolean;
  /** The rx ry rz the part is turned by before any pose (a shard that leans). */
  rest: Vec3;
};

export type Joint = { rx: number; ry: number; rz: number; dx: number; dy: number; dz: number; hide: boolean; show: boolean };

export type Pose = { readonly name: string; readonly joints: Map<string, Joint>; float: boolean };

export type Model = {
  name: string;
  readonly file: string;
  readonly colours: Colour[];
  readonly parts: Part[];
  readonly poses: Map<string, Pose>;
  /** Lines that are not blank or a comment. */
  lines: number;
};

export const PALETTE = "palette.vox";

const OFF = 512;
export const key = (x: number, y: number, z: number): number => ((x + OFF) * 1024 + (y + OFF)) * 1024 + (z + OFF);
export const unkey = (k: number): Vec3 => [Math.floor(k / 1048576) - OFF, (Math.floor(k / 1024) % 1024) - OFF, (k % 1024) - OFF];

export const zeroJoint = (): Joint => ({ rx: 0, ry: 0, rz: 0, dx: 0, dy: 0, dz: 0, hide: false, show: false });

export class ModelError extends Error {}

function hex(s: string | undefined, where: string): Vec3 {
  const m = /^#([0-9a-fA-F]{6})$/.exec(s ?? "");
  if (m === null) throw new ModelError(`${where}: colour must be #rrggbb, got "${s ?? ""}"`);
  const n = parseInt(m[1]!, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/** A line without its comment: `#` starts one, unless it is a colour (`#rrggbb`). */
export const uncomment = (raw: string): string => raw.replace(/#(?![0-9a-fA-F]{6}\b).*$/, "").trim();

/** Parses a model's text. `readPalette` gives the style's palette for `use palette`. */
export function parseModel(text: string, file: string, readPalette: () => string = () => readFileSync(join(dirname(file), PALETTE), "utf8")): Model {
  const model: Model = { name: file, file, colours: [], parts: [], poses: new Map(), lines: 0 };
  const colourIndex = new Map<string, number>();
  let part: Part | null = null;
  let pose: Pose | null = null;
  let boxId = 1;

  const defineColour = (words: readonly string[], where: string): void => {
    const [, k, h, ...rest] = words;
    if (k === undefined || h === undefined) throw new ModelError(`${where}: colour <key> #rrggbb`);
    const c: Colour = { key: k, rgb: hex(h, where), glow: 0, jitter: 0 };
    for (let i = 0; i < rest.length; i += 2) {
      const v = Number(rest[i + 1]);
      if (!Number.isFinite(v)) throw new ModelError(`${where}: ${rest[i]} needs a number`);
      if (rest[i] === "glow") c.glow = v;
      else if (rest[i] === "jitter") c.jitter = v;
      else throw new ModelError(`${where}: unknown colour option "${rest[i]}"`);
    }
    colourIndex.set(k, model.colours.length);
    model.colours.push(c);
  };
  const nums = (words: readonly string[], from: number, n: number, where: string): number[] => {
    const out = words.slice(from, from + n).map(Number);
    if (out.length !== n || out.some((v) => !Number.isFinite(v))) throw new ModelError(`${where}: expected ${n} numbers after "${words[0]}"`);
    return out;
  };
  const colourOf = (k: string | undefined, where: string): number => {
    const i = k === undefined ? undefined : colourIndex.get(k);
    if (i === undefined) throw new ModelError(`${where}: unknown colour "${k ?? ""}" (define it with colour, or use palette)`);
    return i;
  };
  const needPart = (where: string): Part => {
    if (part === null) throw new ModelError(`${where}: voxels before any part`);
    return part;
  };
  const findPart = (name: string | undefined, where: string): Part => {
    const p = model.parts.find((q) => q.name === name);
    if (p === undefined) throw new ModelError(`${where}: no part named "${name ?? ""}"`);
    return p;
  };

  text.split("\n").forEach((raw, i) => {
    const where = `${file}:${i + 1}`;
    const line = uncomment(raw);
    if (line === "") return;
    model.lines++;
    const w = line.split(/\s+/);
    const op = w[0]!;
    if (op === "model") model.name = w[1] ?? file;
    else if (op === "use") {
      if (w[1] !== "palette") throw new ModelError(`${where}: only "use palette" is known`);
      readPalette()
        .split("\n")
        .forEach((pl, j) => {
          const l = uncomment(pl);
          if (l !== "") defineColour(l.split(/\s+/), `${PALETTE}:${j + 1}`);
        });
    } else if (op === "colour") defineColour(w, where);
    else if (op === "part") {
      pose = null;
      const name = w[1];
      if (name === undefined) throw new ModelError(`${where}: part needs a name`);
      if (model.parts.some((p) => p.name === name)) throw new ModelError(`${where}: part "${name}" defined twice`);
      const p: Part = { name, parent: null, pivot: [0, 0, 0], cells: new Map(), hidden: false, loose: false, rest: [0, 0, 0] };
      let mirror = false;
      let like: Part | null = null;
      for (let j = 2; j < w.length; j++) {
        const o = w[j]!;
        if (o === "parent") p.parent = w[++j] ?? null;
        else if (o === "pivot") {
          p.pivot = nums(w, j + 1, 3, where) as Vec3;
          j += 3;
        } else if (o === "hidden") p.hidden = true;
        else if (o === "loose") p.loose = true;
        else if (o === "rx" || o === "ry" || o === "rz") {
          p.rest["xyz".indexOf(o[1]!)] = nums(w, j + 1, 1, where)[0]!;
          j++;
        } else if (o === "like") like = findPart(w[++j], where);
        else if (o === "mirror") mirror = true;
        else throw new ModelError(`${where}: unknown part option "${o}"`);
      }
      if (like !== null) {
        if (!w.includes("parent")) p.parent = like.parent;
        p.pivot = mirror ? [like.pivot[0], like.pivot[1], -like.pivot[2]] : [...like.pivot];
        p.hidden = p.hidden || like.hidden;
        p.loose = p.loose || like.loose;
        p.rest = mirror ? [-like.rest[0], -like.rest[1], like.rest[2]] : [...like.rest];
        for (const [k, c] of like.cells) {
          const [x, y, z] = unkey(k);
          p.cells.set(mirror ? key(x, y, -1 - z) : k, { ...c });
        }
      }
      const parent = model.parts.find((q) => q.name === p.parent);
      if (p.parent !== null && parent === undefined) throw new ModelError(`${where}: parent "${p.parent}" not defined above`);
      if (parent?.loose === true) p.loose = true;
      model.parts.push(p);
      part = p;
    } else if (op === "box" || op === "-box" || op === "paint") {
      const p = needPart(where);
      const [x, y, z, bw, bh, bd] = nums(w, 1, 6, where) as [number, number, number, number, number, number];
      const c = op === "-box" ? -1 : colourOf(w[7], where);
      const cellAt = w.indexOf("cell");
      const cell = cellAt > 0 ? Number(w[cellAt + 1]) : 0;
      const base = boxId;
      const cellIds = new Map<number, number>();
      for (let i2 = x; i2 < x + bw; i2++)
        for (let j = y; j < y + bh; j++)
          for (let k = z; k < z + bd; k++) {
            const kk = key(i2, j, k);
            if (op === "-box") p.cells.delete(kk);
            else if (op === "paint") {
              const cur = p.cells.get(kk);
              if (cur !== undefined) cur.c = c;
            } else {
              let id = base;
              if (cell > 0) {
                const ck = key(Math.floor((i2 - x) / cell), Math.floor((j - y) / cell), Math.floor((k - z) / cell));
                if (!cellIds.has(ck)) cellIds.set(ck, boxId++);
                id = cellIds.get(ck)!;
              }
              p.cells.set(kk, { c, box: id });
            }
          }
      if (cell <= 0) boxId++;
    } else if (op === "hill") {
      const p = needPart(where);
      const [x, y, z, d] = nums(w, 1, 4, where) as [number, number, number, number];
      const body = colourOf(w[5], where);
      const top = colourOf(w[6], where);
      const hs = w[7] ?? "";
      if (!/^[0-9a-z]+$/.test(hs)) throw new ModelError(`${where}: hill heights are a run of 0-9 and a-z`);
      for (let i2 = 0; i2 < hs.length; i2++) {
        const h = parseInt(hs[i2]!, 36);
        for (let j = 0; j < h; j++) for (let k = z; k < z + d; k++) p.cells.set(key(x + i2, y + j, k), { c: j === h - 1 ? top : body, box: boxId++ });
      }
    } else if (op === "ball" || op === "-ball") {
      const p = needPart(where);
      const [cx, cy, cz, rx, ry, rz] = nums(w, 1, 6, where) as [number, number, number, number, number, number];
      const c = op === "-ball" ? -1 : colourOf(w[7], where);
      const id = boxId++;
      for (let i2 = Math.floor(cx - rx); i2 <= Math.ceil(cx + rx); i2++)
        for (let j = Math.floor(cy - ry); j <= Math.ceil(cy + ry); j++)
          for (let k = Math.floor(cz - rz); k <= Math.ceil(cz + rz); k++) {
            const d = ((i2 + 0.5 - cx) / rx) ** 2 + ((j + 0.5 - cy) / ry) ** 2 + ((k + 0.5 - cz) / rz) ** 2;
            if (d > 1) continue;
            const kk = key(i2, j, k);
            if (c < 0) p.cells.delete(kk);
            else p.cells.set(kk, { c, box: id });
          }
    } else if (op === "pose") {
      part = null;
      const name = w[1];
      if (name === undefined) throw new ModelError(`${where}: pose needs a name`);
      const ps: Pose = { name, joints: new Map(), float: false };
      for (let j = 2; j < w.length; j++) {
        if (w[j] === "from") {
          const base = model.poses.get(w[++j] ?? "");
          if (base === undefined) throw new ModelError(`${where}: pose "${w[j] ?? ""}" not defined above`);
          for (const [k, v] of base.joints) ps.joints.set(k, { ...v });
          ps.float = base.float;
        } else if (w[j] === "float") ps.float = true;
        else throw new ModelError(`${where}: unknown pose option "${w[j]}"`);
      }
      model.poses.set(name, ps);
      pose = ps;
    } else if (pose !== null) {
      const ps: Pose = pose;
      findPart(op, where);
      const j = ps.joints.get(op) ?? zeroJoint();
      for (let k = 1; k < w.length; k++) {
        const f = w[k]!;
        if (f === "hide") (j.hide = true), (j.show = false);
        else if (f === "show") (j.show = true), (j.hide = false);
        else if (f === "rx" || f === "ry" || f === "rz" || f === "dx" || f === "dy" || f === "dz") {
          const v = Number(w[++k]);
          if (!Number.isFinite(v)) throw new ModelError(`${where}: ${f} needs a number`);
          j[f] = v;
        } else throw new ModelError(`${where}: unknown joint field "${f}"`);
      }
      ps.joints.set(op, j);
    } else throw new ModelError(`${where}: unknown line "${op}"`);
  });
  if (!model.poses.has("rest")) model.poses.set("rest", { name: "rest", joints: new Map(), float: false });
  return model;
}

/** Reads a model file; `use palette` reads the style's palette (`palette.vox` beside the model unless given). */
export function loadModel(file: string, readPalette?: () => string): Model {
  return parseModel(readFileSync(file, "utf8"), file, readPalette);
}

/** A model's poses, `rest` left out: the pictures a figure is rendered in. */
export const posesOf = (m: Model): string[] => [...m.poses.keys()].filter((p) => p !== "rest");
