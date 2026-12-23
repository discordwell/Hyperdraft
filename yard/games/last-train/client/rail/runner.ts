// The heeler's idle picture is one body mesh and four leg meshes. The body owns
// the head, ears, boot and tag, so no seams can appear between those pieces.
import { Container, Mesh, MeshGeometry, Texture } from "pixi.js";
import { DRAW, INK } from "../skin.tsx";
import { RUNNERS, type Cut } from "./runner-cuts.ts";
import { allLegPoses, boundPose, HEELER_LEGS, periodFor, beatOf, type LegName, type LegPose } from "./gait.ts";

const TAU = Math.PI * 2;
const smooth = (u: number): number => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const POINT = { x: 0, y: 0 };
const PIVOT = { x: 620, y: 500 };

type Move = (x: number, y: number, to: { x: number; y: number }) => void;

type Part = { readonly name: string; readonly mesh: Sheet };

class Sheet {
  readonly mesh: Mesh<MeshGeometry>;
  private readonly rest: Float32Array;
  private readonly now: Float32Array;

  constructor(texture: Texture, cut: Cut, cols: number, rows: number) {
    const sx = cut[0]!;
    const sy = cut[1]!;
    const sw = cut[2]!;
    const sh = cut[3]!;
    const x = cut[4]!;
    const y = cut[5]!;
    const k = cut[6]!;
    const n = (cols + 1) * (rows + 1);
    this.rest = new Float32Array(n * 2);
    this.now = new Float32Array(n * 2);
    const uvs = new Float32Array(n * 2);
    const indices = new Uint32Array(cols * rows * 6);
    let i = 0;
    let j = 0;
    for (let r = 0; r <= rows; ++r) {
      for (let c = 0; c <= cols; ++c) {
        this.rest[i] = x + sw * k * c / cols;
        this.rest[i + 1] = y + sh * k * r / rows;
        this.now[i] = this.rest[i]!;
        this.now[i + 1] = this.rest[i + 1]!;
        uvs[i] = (sx + sw * c / cols) / texture.width;
        uvs[i + 1] = (sy + sh * r / rows) / texture.height;
        if (c !== cols && r !== rows) {
          const a = i / 2;
          indices.set([a, a + 1, a + cols + 1, a + 1, a + cols + 2, a + cols + 1], j);
          j += 6;
        }
        i += 2;
      }
    }
    this.mesh = new Mesh({ geometry: new MeshGeometry({ positions: this.now, uvs, indices }), texture });
  }

  lay(move: Move): void {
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

function rotate(to: { x: number; y: number }, cx: number, cy: number, angle: number): void {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const dx = to.x - cx;
  const dy = to.y - cy;
  to.x = cx + dx * c - dy * s;
  to.y = cy + dx * s + dy * c;
}

function globalPitch(to: { x: number; y: number }, pitch: number): void {
  // A small internal bend lets the spine arch while Ride applies the same
  // measured pitch to the figure's layer. The head is allowed to counter-nod.
  const torso = smooth((to.x - 270) / 700) * smooth((900 - to.x) / 250);
  rotate(to, PIVOT.x, PIVOT.y, pitch * (0.28 + 0.22 * torso));
}

function bodyMove(u: number, pitch: number): Move {
  const phase = Math.sin(TAU * u);
  const lag = Math.sin(TAU * (u - 0.12)) - Math.sin(-TAU * 0.12);
  return (x, y, to) => {
    to.x = x;
    to.y = y;
    // A curved spine follows the push and stretch. The ends move less than the
    // middle, and every weight is smooth so the mesh has no hard fold.
    const spine = smooth((x - 380) / 280) * smooth((1030 - x) / 260);
    to.y += spine * phase * 5.5 * (0.55 + 0.45 * smooth((y - 250) / 330));
    // Ears counter-nod and lag. The boot swings from its jaw, and the collar tag
    // follows a smaller, slower pendulum. All are in this one fine body mesh.
    const ear = smooth((x - 320) / 230) * smooth((300 - y) / 120);
    if (ear > 0) rotate(to, 430, 300, -lag * 0.045 * ear);
    const boot = smooth((330 - x) / 90) * smooth((390 - y) / 150);
    if (boot > 0) rotate(to, 300, 300, lag * 0.085 * boot);
    const tag = smooth((x - 430) / 100) * smooth((560 - x) / 90) * smooth((y - 380) / 90) * smooth((530 - y) / 130);
    if (tag > 0) rotate(to, 470, 450, -lag * 0.07 * tag);
    globalPitch(to, pitch);
  };
}

function limbMove(leg: LegName, pose: LegPose, pitch: number): Move {
  const rest = HEELER_LEGS.find((x) => x.name === leg)!;
  const hx = rest.hip[0];
  const hy = rest.hip[1];
  const oldFootX = rest.foot[0];
  const oldFootY = rest.foot[1];
  const upperTurn = pose.hipTurn;
  const lowerTurn = pose.stifleTurn;
  const ox = oldFootX - hx;
  const oy = oldFootY - hy;
  const od = Math.max(1, ox * ox + oy * oy);
  return (x, y, to) => {
    to.x = x;
    to.y = y;
    const along = ((x - hx) * ox + (y - hy) * oy) / od;
    const weight = smooth((along - 0.28) / 0.28);
    const upperX = x;
    const upperY = y;
    rotate(to, hx, hy, upperTurn);
    const upperOnlyX = to.x;
    const upperOnlyY = to.y;
    rotate(to, pose.knee.x, pose.knee.y, lowerTurn);
    to.x = upperOnlyX + (to.x - upperOnlyX) * weight;
    to.y = upperOnlyY + (to.y - upperOnlyY) * weight;
    // The upper root is never blended away. It is fixed to the body, even when
    // the target is clamped to the short painted leg's reachable range.
    if (along < 0.05) {
      to.x = upperX;
      to.y = upperY;
    }
    globalPitch(to, pitch);
  };
}

/** Lay the heeler's idle rig in its painting pixels. */
export function runner(texture: Texture, group: Container, salt: number): (stride: number, rush: number, visible: boolean) => void {
  const cuts = RUNNERS["heeler"]!;
  const order: readonly LegName[] = ["farHind", "farFore", "nearHind", "nearFore"];
  const parts: Part[] = [];
  for (const kind of ["rim", "paint"] as const) {
    const body = new Sheet(texture, cuts["body"]![kind], 34, 18);
    body.mesh.tint = kind === "rim" ? INK.steel : DRAW.white;
    group.addChild(body.mesh);
    parts.push({ name: `${kind}:body`, mesh: body });
    for (const name of order) {
      const sheet = new Sheet(texture, cuts[name]![kind], 10, 16);
      sheet.mesh.tint = kind === "rim" ? INK.steel : DRAW.white;
      group.addChild(sheet.mesh);
      parts.push({ name: `${kind}:${name}`, mesh: sheet });
    }
  }
  const uPeriod = periodFor("heeler", salt);
  return (stride, rush, visible) => {
    group.visible = visible;
    if (!visible) return;
    const u = beatOf(stride, uPeriod, rush, salt);
    const pose = boundPose(u, rush);
    const poses = allLegPoses(u, rush);
    const moves: Record<string, Move> = {
      "rim:body": bodyMove(u, pose.pitch),
      "paint:body": bodyMove(u, pose.pitch),
      "rim:farFore": limbMove("farFore", poses.farFore!, pose.pitch),
      "paint:farFore": limbMove("farFore", poses.farFore!, pose.pitch),
      "rim:nearFore": limbMove("nearFore", poses.nearFore!, pose.pitch),
      "paint:nearFore": limbMove("nearFore", poses.nearFore!, pose.pitch),
      "rim:farHind": limbMove("farHind", poses.farHind!, pose.pitch),
      "paint:farHind": limbMove("farHind", poses.farHind!, pose.pitch),
      "rim:nearHind": limbMove("nearHind", poses.nearHind!, pose.pitch),
      "paint:nearHind": limbMove("nearHind", poses.nearHind!, pose.pitch),
    };
    for (const part of parts) part.mesh.lay(moves[part.name]!);
  };
}
