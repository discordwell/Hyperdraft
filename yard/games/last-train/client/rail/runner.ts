// The heeler is one bent body and four bent legs. The body owns the head,
// ears, boot and tag, while the far legs sit behind it and the near legs lie
// over it. Every rim is drawn before every painted piece so no seam gets a
// second pale loop.
import { Container, Mesh, MeshGeometry, Texture } from "pixi.js";
import { DRAW, INK } from "../skin.tsx";
import { RUNNERS, type Cut } from "./runner-cuts.ts";
import { allLegPoses, bendPoint, boundPose, HEELER_LEGS, periodFor, beatOf, type LegName, type LegPose, type Point } from "./gait.ts";

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const BLEND = 40;
const POINT = { x: 0, y: 0 };

type Move = (x: number, y: number, to: Point) => void;
type Part = { readonly name: string; readonly mesh: Sheet };
type Segment = { readonly a: Point; readonly b: Point; readonly length: number; readonly nx: number; readonly ny: number };

const smooth = (u: number): number => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const clamp = (n: number, a: number, b: number): number => Math.max(a, Math.min(b, n));

function rotate(to: Point, cx: number, cy: number, angle: number): void {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const dx = to.x - cx;
  const dy = to.y - cy;
  to.x = cx + dx * c - dy * s;
  to.y = cy + dx * s + dy * c;
}

function segment(a: Point, b: Point): Segment {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.max(0.001, Math.hypot(dx, dy));
  return { a, b, length, nx: -dy / length, ny: dx / length };
}

function segmentCapped(a: Point, b: Point, restLength: number): Segment {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.min(Math.max(0.001, Math.hypot(dx, dy)), restLength * 1.08);
  return segment(a, { x: a.x + (dx * length) / Math.max(0.001, Math.hypot(dx, dy)), y: a.y + (dy * length) / Math.max(0.001, Math.hypot(dx, dy)) });
}

function mapped(p: Point, rest: Segment, target: Segment): { readonly p: Point; readonly along: number } {
  const dx = p.x - rest.a.x;
  const dy = p.y - rest.a.y;
  const t = clamp((dx * (rest.b.x - rest.a.x) + dy * (rest.b.y - rest.a.y)) / (rest.length * rest.length), -0.45, 1.35);
  const along = t * rest.length;
  const px = rest.a.x + (rest.b.x - rest.a.x) * t;
  const py = rest.a.y + (rest.b.y - rest.a.y) * t;
  const lateral = (p.x - px) * rest.nx + (p.y - py) * rest.ny;
  return {
    p: { x: target.a.x + (target.b.x - target.a.x) * t + target.nx * lateral, y: target.a.y + (target.b.y - target.a.y) * t + target.ny * lateral },
    along,
  };
}

function bodyMove(u: number, pitch: number, rush: number): Move {
  const stretched = smooth((u - 0.32) / 0.14) * smooth((0.46 - u) / 0.14);
  const gathered = u < 0.80 ? 0 : Math.sin(Math.PI * (u - 0.80) / 0.20);
  const earAngle = (-10 * stretched + 8 * gathered + 2 * Math.sin(TAU * (u - 0.12))) * DEG;
  const bootAngle = 6 * Math.sin(TAU * (u - 0.12)) * DEG;
  const tagAngle = 8 * Math.sin(TAU * (u - 0.17)) * DEG;
  return (x, y, to) => {
    bendPoint(to, x, y, u, rush);
    // The root carries the measured pitch. The head counter-nods by half of it
    // so the eyes stay level while the shoulders take the weight.
    const head = smooth((520 - x) / 210) * smooth((390 - y) / 170);
    if (head > 0) rotate(to, 420, 300, -0.5 * pitch * head);
    const ears = smooth((x - 300) / 150) * smooth((520 - x) / 170) * smooth((350 - y) / 250);
    if (ears > 0) rotate(to, 430, 300, earAngle * ears);
    const boot = smooth((330 - x) / 105) * smooth((430 - y) / 180);
    if (boot > 0) rotate(to, 300, 300, bootAngle * boot);
    const tag = smooth((x - 420) / 80) * smooth((540 - x) / 120) * smooth((y - 380) / 80) * smooth((540 - y) / 160);
    if (tag > 0) rotate(to, 470, 450, tagAngle * tag);
  };
}

/** Map a whole painted limb by distance along its two segments, with a broad blend at the joint. */
function limbMove(name: LegName, pose: LegPose, u: number, rush: number): Move {
  const rest = HEELER_LEGS.find((leg) => leg.name === name)!;
  const a0 = { x: 0, y: 0 };
  const b0 = { x: 0, y: 0 };
  const c0 = { x: 0, y: 0 };
  bendPoint(a0, rest.hip[0], rest.hip[1], u, rush);
  bendPoint(b0, rest.knee[0], rest.knee[1], u, rush);
  bendPoint(c0, rest.foot[0], rest.foot[1], u, rush);
  const r1 = segment(a0, b0);
  const r2 = segment(b0, c0);
  if (name === "farFore" || name === "farHind") {
    // The far legs have very little paint above the belly. A single affine
    // limb keeps that hidden fur attached to the hip, then the lower bone
    // turns about the mapped knee. It preserves the paw's silhouette while
    // still giving the hock a real fold.
    const sourceLength = Math.max(0.001, Math.hypot(c0.x - a0.x, c0.y - a0.y));
    const targetLength = Math.max(0.001, Math.hypot(pose.foot.x - pose.hip.x, pose.foot.y - pose.hip.y));
    const sourceAngle = Math.atan2(c0.y - a0.y, c0.x - a0.x);
    const targetAngle = Math.atan2(pose.foot.y - pose.hip.y, pose.foot.x - pose.hip.x);
    const lowerRaw = Math.atan2(pose.foot.y - pose.knee.y, pose.foot.x - pose.knee.x) - Math.atan2(c0.y - b0.y, c0.x - b0.x);
    const lowerTurn = Math.atan2(Math.sin(lowerRaw), Math.cos(lowerRaw));
    const mappedKnee = (p: Point): Point => {
      const dx = p.x - a0.x;
      const dy = p.y - a0.y;
      const scale = targetLength / sourceLength;
      const c = Math.cos(targetAngle - sourceAngle);
      const s = Math.sin(targetAngle - sourceAngle);
      return { x: pose.hip.x + (dx * c - dy * s) * scale, y: pose.hip.y + (dx * s + dy * c) * scale };
    };
    const kneeOnWhole = mappedKnee(b0);
    return (x, y, to) => {
      bendPoint(to, x, y, u, rush);
      const sourcePoint = { x: to.x, y: to.y };
      const p = mappedKnee(sourcePoint);
      // Distance along the painted two-bone chain decides how much the hock
      // turn reaches the fur. The shoulder stays fixed at the hip.
      const one = mapped(sourcePoint, r1, r1);
      const two = mapped(sourcePoint, r2, r2);
      const along = one.along < r1.length * 0.72 ? one.along : r1.length + two.along;
      const weight = smooth((along - r1.length * 0.95) / Math.max(1, r2.length * 1.1));
      if (weight > 0) rotate(p, kneeOnWhole.x, kneeOnWhole.y, lowerTurn * weight * 0.35);
      to.x = p.x;
      to.y = p.y;
    };
  }
  // The painted shoulder is broader than the skeleton's measured bones. Cap
  // its stretch so the fur bends with the leg instead of shearing into a fan.
  const t1 = segmentCapped(pose.hip, pose.knee, r1.length);
  const t2 = segmentCapped(t1.b, pose.foot, r2.length);
  return (x, y, to) => {
    bendPoint(to, x, y, u, rush);
    const p = { x: to.x, y: to.y };
    const one = mapped(p, r1, t1);
    const two = mapped(p, r2, t2);
    const p1x = r1.a.x + (r1.b.x - r1.a.x) * clamp(one.along / r1.length, -0.45, 1.35);
    const p1y = r1.a.y + (r1.b.y - r1.a.y) * clamp(one.along / r1.length, -0.45, 1.35);
    const p2x = r2.a.x + (r2.b.x - r2.a.x) * clamp(two.along / r2.length, -0.45, 1.35);
    const p2y = r2.a.y + (r2.b.y - r2.a.y) * clamp(two.along / r2.length, -0.45, 1.35);
    const d1 = (p.x - p1x) ** 2 + (p.y - p1y) ** 2;
    const d2 = (p.x - p2x) ** 2 + (p.y - p2y) ** 2;
    const signed = d1 <= d2 ? one.along : rest.upper + two.along;
    const joint = smooth((signed - (rest.upper - BLEND)) / (2 * BLEND));
    to.x = one.p.x + (two.p.x - one.p.x) * joint;
    to.y = one.p.y + (two.p.y - one.p.y) * joint;
  };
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
    let i = 0;
    let j = 0;
    for (let r = 0; r <= rows; ++r) {
      for (let c = 0; c <= cols; ++c) {
        this.rest[i] = x + (sw * k * c) / cols;
        this.rest[i + 1] = y + (sh * k * r) / rows;
        this.now[i] = this.rest[i]!;
        this.now[i + 1] = this.rest[i + 1]!;
        uvs[i] = (sx + (sw * c) / cols) / texture.width;
        uvs[i + 1] = (sy + (sh * r) / rows) / texture.height;
        if (c < cols && r < rows) {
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
    for (let i = 0; i < this.rest.length; i += 2) {
      POINT.x = this.rest[i]!;
      POINT.y = this.rest[i + 1]!;
      move(POINT.x, POINT.y, POINT);
      this.now[i] = POINT.x;
      this.now[i + 1] = POINT.y;
    }
    this.mesh.geometry.getBuffer("aPosition").update();
  }
}

/** Lay the idle heeler in painting pixels and return its stride-driven rig. */
export function runner(texture: Texture, group: Container, salt: number): (stride: number, rush: number, visible: boolean) => void {
  const cuts = RUNNERS["heeler"]!;
  const order: readonly (LegName | "body")[] = ["farHind", "farFore", "body", "nearHind", "nearFore"];
  const parts: Part[] = [];
  for (const kind of ["rim", "paint"] as const) {
    for (const name of order) {
      const cut = cuts[name]!;
      const sheet = new Sheet(texture, cut[kind], name === "body" ? 34 : 14, name === "body" ? 18 : 18);
      sheet.mesh.tint = kind === "rim" ? INK.steel : DRAW.white;
      group.addChild(sheet.mesh);
      parts.push({ name: `${kind}:${name}`, mesh: sheet });
    }
  }
  const uPeriod = periodFor("heeler", salt);
  return (stride, rush, visible) => {
    group.visible = visible;
    if (!visible) return;
    const u = beatOf(stride, uPeriod, salt);
    const q = u - Math.floor(u);
    const pitch = boundPose(q, rush).pitch;
    const poses = allLegPoses(q, rush);
    const body = bodyMove(q, pitch, rush);
    for (const part of parts) {
      const name = part.name.slice(part.name.indexOf(":") + 1) as LegName | "body";
      part.mesh.lay(name === "body" ? body : limbMove(name, poses[name]!, q, rush));
    }
  };
}
