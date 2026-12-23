// Painted runners use the same mesh treatment as the Devil's horse.  The
// source is cut into a body and limbs by art/runners.py, then every limb is a
// bent sheet of its own paint.  Rims are all laid first so a joint never gets a
// dark seam or a second pale edge.

import { Container, Mesh, MeshGeometry, Texture } from "pixi.js";
import { DRAW, INK } from "../skin.tsx";
import { heelerMotion, outriderMotion, type LegMotion, runnerPhase } from "./gait.ts";
import { RUNNERS } from "./runner-cuts.ts";

type Cut = readonly [number, number, number, number, number, number, number];
type Piece = { readonly paint: Cut; readonly rim: Cut };
type Runner = { readonly painting: readonly [number, number]; readonly pieces: Readonly<Record<string, Piece>> };

const TURN = Math.PI * 2;
const DEG = Math.PI / 180;
const smooth = (u: number): number => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const POINT = { x: 0, y: 0 };

function spin(p: { x: number; y: number }, x: number, y: number, a: number): void {
  const c = Math.cos(a);
  const s = Math.sin(a);
  const dx = p.x - x;
  const dy = p.y - y;
  p.x = x + dx * c - dy * s;
  p.y = y + dx * s + dy * c;
}

class Sheet {
  readonly mesh: Mesh<MeshGeometry>;
  private readonly rest: Float32Array;
  private readonly now: Float32Array;

  constructor(texture: Texture, cut: Cut, cols: number, rows: number) {
    const [sx, sy, sw, sh, x, y, k] = cut;
    const n = (cols + 1) * (rows + 1);
    this.rest = new Float32Array(n * 2);
    this.now = new Float32Array(n * 2);
    const uvs = new Float32Array(n * 2);
    const indices = new Uint32Array(cols * rows * 6);
    let j = 0;
    for (let r = 0, i = 0; r <= rows; r++) {
      for (let col = 0; col <= cols; col++, i += 2) {
        this.rest[i] = x + (sw * k * col) / cols;
        this.rest[i + 1] = y + (sh * k * r) / rows;
        uvs[i] = (sx + (sw * col) / cols) / texture.width;
        uvs[i + 1] = (sy + (sh * r) / rows) / texture.height;
        if (col === cols || r === rows) continue;
        const a = i / 2;
        indices.set([a, a + 1, a + cols + 1, a + 1, a + cols + 2, a + cols + 1], j);
        j += 6;
      }
    }
    this.mesh = new Mesh({ geometry: new MeshGeometry({ positions: this.now, uvs, indices }), texture });
  }

  lay(move: (x: number, y: number, to: { x: number; y: number }) => void): void {
    const { rest, now } = this;
    for (let i = 0; i < rest.length; i += 2) {
      POINT.x = rest[i]!;
      POINT.y = rest[i + 1]!;
      move(POINT.x, POINT.y, POINT);
      now[i] = POINT.x;
      now[i + 1] = POINT.y;
    }
    this.mesh.geometry.getBuffer("aPosition").update();
  }
}

const HEELER_JOINTS: readonly (readonly (readonly [number, number])[])[] = [
  [[420, 450], [385, 517], [350, 555]],
  [[620, 430], [590, 500], [570, 555]],
  [[800, 440], [760, 520], [730, 580]],
  [[890, 410], [850, 480], [985, 480]],
];
const HORSE_JOINTS: readonly (readonly (readonly [number, number])[])[] = [
  [[1030, 570], [1215, 650], [1328, 708]],
  [[1085, 525], [1245, 602], [1388, 672]],
  [[600, 585], [425, 642], [318, 702]],
  [[528, 585], [425, 642], [262, 643]],
];
const HEELER_FEET: readonly (readonly [number, number])[] = [[330, 545], [550, 600], [730, 580], [975, 555]];
const HORSE_FEET: readonly (readonly [number, number])[] = [[1406, 744], [1482, 703], [234, 746], [188, 672]];

function bendPoint(b: readonly [number, number, number], joints: readonly (readonly [number, number])[], sourceFoot: readonly [number, number], to: { x: number; y: number }, scale = 1): void {
  for (let j = 2; j >= 0; --j) {
    const [cx, cy] = joints[j]!;
    const next = j === 2 ? sourceFoot : joints[j + 1]!;
    const reach = Math.max(24, Math.hypot(next[0] - cx, next[1] - cy));
    const along = ((to.x - cx) * (next[0] - cx) + (to.y - cy) * (next[1] - cy)) / (reach * reach);
    const w = smooth(Math.max(0, Math.min(1, (along - 0.25) / 0.75)));
    if (w > 0) spin(to, cx, cy, b[j]! * Math.min(1, w) * scale);
  }
}

function legMove(m: LegMotion, joints: readonly (readonly [number, number])[], sourceFoot: readonly [number, number], offset: readonly [number, number], to: { x: number; y: number }, x: number, y: number): void {
  const hip = joints[0]!;
  const dx = sourceFoot[0] - hip[0];
  const dy = sourceFoot[1] - hip[1];
  const along = ((x - hip[0]) * dx + (y - hip[1]) * dy) / Math.max(1, dx * dx + dy * dy);
  // The shoulder and thigh stay on the body.  Translation begins only after
  // the upper third of a cut, which is the soft top painted by runners.py.
  const q = smooth(Math.max(0, Math.min(1, (along - 0.28) / 0.72)));
  bendPoint(m.bend, joints, sourceFoot, to, q);
  to.x += offset[0] * q;
  to.y += offset[1] * q;
}

function rotateAt(to: { x: number; y: number }, at: readonly [number, number], angle: number): void {
  spin(to, at[0], at[1], angle);
}

function bodyMove(id: "heeler" | "outrider", u: number, rush: number, salt: number, x: number, y: number, to: { x: number; y: number }): void {
  const horse = id === "outrider";
  const motion = horse ? outriderMotion(u, rush, salt) : heelerMotion(u, rush, salt);
  const height = horse ? 759 : 616;
  to.y += motion.bodyLift * height;
  rotateAt(to, horse ? [810, 520] : [700, 450], motion.pitch);
  const start = horse ? 780 : 540;
  const end = horse ? 1450 : 1020;
  const t = smooth((x - start) / (end - start));
  to.y -= motion.arch * Math.sin(Math.PI * t);
  if (horse && x > 1080) to.y += 12 * rush * Math.sin(TURN * (u - (x - 1080) / 900));
}

function headMove(u: number, rush: number, salt: number, x: number, y: number, to: { x: number; y: number }): void {
  const lag = heelerMotion(u - 0.08, rush, salt);
  const angle = -lag.pitch * 0.7 + Math.sin(TURN * (u - 0.08)) * 1.8 * DEG;
  const w = smooth((520 - x) / 260) * smooth((430 - y) / 180);
  if (w > 0) rotateAt(to, [520, 370], angle * w);
}

/** A heeler or the new Outrider on its own painting, in painting pixels. */
export function runner(id: "heeler" | "outrider", texture: Texture, group: Container): (u: number, rush: number, salt?: number) => void {
  const data = RUNNERS[id] as unknown as Runner;
  const order = id === "heeler"
    ? ["farFore", "farHind", "body", "nearHind", "nearFore", "head", "ears", "boot", "tag"]
    : ["farFore", "farHind", "body", "nearHind", "nearFore", "front", "scarf", "lasso"];
  const legNames = id === "heeler" ? ["farFore", "nearFore", "farHind", "nearHind"] : ["farHind", "nearHind", "nearFore", "farFore"];
  const joints = id === "heeler" ? HEELER_JOINTS : HORSE_JOINTS;
  const feet = id === "heeler" ? HEELER_FEET : HORSE_FEET;
  const laid: { readonly name: string; readonly paint: Sheet; readonly rim: Sheet }[] = [];
  for (const name of order) {
    const piece = data.pieces[name]!;
    const isBody = name === "body";
    const isLeg = legNames.includes(name);
    const paint = new Sheet(texture, piece.paint, isBody ? 26 : isLeg ? 10 : 16, isBody ? 16 : isLeg ? 8 : 10);
    const rim = new Sheet(texture, piece.rim, isBody ? 26 : isLeg ? 10 : 16, isBody ? 16 : isLeg ? 8 : 10);
    rim.mesh.tint = INK.steel;
    paint.mesh.tint = DRAW.white;
    laid.push({ name, paint, rim });
  }
  // The pale border is one underlay for the complete figure, never a border
  // between two adjacent painted pieces.
  for (const item of laid) group.addChild(item.rim.mesh);
  for (const item of laid) group.addChild(item.paint.mesh);
  return (u, rush, salt = 0) => {
    const motion = id === "heeler" ? heelerMotion(u, rush, salt) : outriderMotion(u, rush, salt);
    const offsets: [number, number][] = [];
    for (let i = 0; i < motion.legs.length; i++) {
      const at = { x: feet[i]![0], y: feet[i]![1] };
      bendPoint(motion.legs[i]!.bend, joints[i]!, feet[i]!, at);
      offsets.push([motion.legs[i]!.foot.x - at.x, motion.legs[i]!.foot.y - at.y]);
    }
    for (const item of laid) {
      const { name, paint, rim } = item;
      const move = (x: number, y: number, to: { x: number; y: number }): void => {
        to.x = x;
        to.y = y;
        if (legNames.includes(name)) {
          const index = legNames.indexOf(name);
          legMove(motion.legs[index]!, joints[index]!, feet[index]!, offsets[index]!, to, x, y);
        } else if (name === "body") bodyMove(id, u, rush, salt, x, y, to);
        else if (id === "heeler" && name === "head") headMove(u, rush, salt, x, y, to);
        else if (id === "heeler" && name === "ears") headMove(u - 0.04, rush, salt, x, y, to);
        else if (id === "heeler" && name === "boot") {
          headMove(u - 0.08, rush, salt, x, y, to);
          rotateAt(to, [250, 300], Math.sin(TURN * (u - 0.08)) * 5 * DEG);
        } else if (id === "heeler" && name === "tag") {
          rotateAt(to, [468, 425], Math.sin(TURN * (u * 2 - 0.12)) * 6 * DEG);
        } else if (id === "outrider" && name === "scarf") {
          to.y += 18 * rush * Math.sin(TURN * (u * 2 - x / 620));
          to.x -= 6 * rush * smooth((x - 700) / 500);
        } else if (id === "outrider" && name === "lasso") {
          rotateAt(to, [700, 150], Math.sin(TURN * (u + 0.12)) * (2 + 2 * rush) * DEG);
        }
      };
      paint.lay(move);
      rim.lay(move);
    }
  };
}

export const runnerPaintingSize = (id: "heeler" | "outrider"): readonly [number, number] => (RUNNERS[id] as unknown as Runner).painting;
