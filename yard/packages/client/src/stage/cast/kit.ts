// The kit a person of Harrow is sculpted with. One file a person; index.ts lists them.
//
// Everything is said in the pixels of the person's painting (art `char.<id>.idle.webp`): x to the right, y DOWN from the
// painting's top, z toward the viewer. So a place is read straight off the painting, and the body stands where the
// painting stood. The body is modelled as it stands in the idle painting; a pose says where the hands, feet and hips are
// in the attack's or the hit's painting (all of one person's paintings share one canvas).
//
// The whole person is one skinned mesh, one draw. Its shapes are lofts (`loft`, `limb`), sheets of cloth (`sheet`,
// `cut`), clay (`clay`: lumps that melt into each other, for heads and hands) and small solids. What shades what (a brim
// on a face, an arm on a chest) is worked out once, as the body is built, and kept in the mesh.

import * as THREE from "three";
import { lining } from "./lining.ts";

/** A place in the painting: right, down, toward the viewer. */
export type At = readonly [x: number, y: number, z: number];
type Three = readonly [number, number, number];
type Spot = [number, number, number];

export interface Frame {
  /** Where the feet stand on the painting's canvas (the finals' manifest: `anchor`, `baseline`), and its highest paint. */
  readonly anchor: number;
  readonly baseline: number;
  readonly top: number;
  /** The painting's canvas, wide and high. */
  readonly canvas: readonly [width: number, height: number];
}

export interface Person {
  readonly frame: Frame;
  build(body: Body): void;
}

/** What a shape is made of. */
export interface Look {
  readonly color: number;
  /** 0 is dull wool, .35 satin or leather, .8 polished metal. */
  readonly gloss?: number;
  /** Light of its own, 0 to 1. */
  readonly glow?: number;
  /** Another colour for some places: a stripe, a stain, a blush. `u` runs round or across, `v` along, both 0 to 1. */
  readonly tint?: (x: number, y: number, z: number, u: number, v: number) => number | undefined;
  /** Darker (under 1) or lighter (over 1) in some places. */
  readonly shade?: (x: number, y: number, z: number, u: number, v: number) => number;
  /** How rough the brush is: 0 none, 1 the kit's own. */
  readonly grain?: number;
  /**
   * How much of the painting itself lies on what faces the viewer, 0 to 1 (1 unless said). The painting of the pose the
   * body stands in is thrown on it from the front, onto whatever stood foremost there, and only where the painting's
   * colour is near this shape's own (so a sleeve never wears the hand painted across it): give each shape its true colour.
   */
  readonly paint?: number;
  /** How far the painting's colour may be from the shape's own and still lie on it: .2 unless said; 9 for a face, a plaid, whatever is of many colours. */
  readonly near?: number;
}

type Share = readonly [bone: string, share: number];
/**
 * What a shape hangs from: one bone; a chain of them it bends along (soft: how far, in pixels, each side of a joint the
 * bend is spread); or for each place, how much of each bone.
 */
export type Skin = string | { readonly chain: readonly string[]; readonly soft?: number } | ((x: number, y: number, z: number) => readonly Share[]);

/** A slice of a loft: an ellipse lying flat (`rx` across, `rz` toward the viewer) about `at`, tipped by `pitch` and `roll`. */
export interface Ring {
  readonly at: At;
  readonly rx: number;
  readonly rz: number;
  /** Degrees. Pitch tips its front down, roll tips its right side up. */
  readonly pitch?: number;
  readonly roll?: number;
  /** 2 an ellipse, 3 and up boxier. */
  readonly square?: number;
}

export interface LoftOptions {
  /** Points round. */
  readonly around?: number;
  /** Slices between two rings. */
  readonly steps?: number;
  /** Folds: how much further out (over 0) or in (under 0) the skin lies, as a share of the radius. Valleys are painted darker. */
  readonly fold?: (angle: number, v: number) => number;
  /** Part of the way round only, in degrees: 0 screen right, 90 toward the viewer, 180 screen left, 270 behind. */
  readonly arc?: readonly [from: number, to: number] | ((v: number) => readonly [from: number, to: number]);
  readonly cap?: "both" | "start" | "end" | "none";
  /** Cloth this thick, open at its ends: for a sleeve, a coat, a skirt one sees into. */
  readonly thick?: number;
  /** Moves a point of the skin (change `p` in place): an uneven hem, a lapel turned back. */
  readonly warp?: (p: Spot, angle: number, v: number) => void;
}

export interface Lump {
  readonly at: At;
  /** A ball or an egg's three radii; with `to`, a finger from `at` to `to`, `r` thick at first and `r2` at last. */
  readonly r: number | Three;
  readonly to?: At;
  readonly r2?: number;
  /** An egg's turn in degrees: pitch, yaw, roll. */
  readonly turn?: Three;
  readonly color?: number;
  /** How softly it melts into the lumps before it, in pixels. */
  readonly soft?: number;
  /** Takes away instead of adding. */
  readonly dig?: boolean;
}

export interface HandOptions {
  /** The wrist. */
  readonly at: At;
  /** Where the knuckles point: a place on the painting beyond the wrist. */
  readonly toward: At;
  /** Which way the palm looks: right, down, toward the viewer. */
  readonly palm: Three;
  /** Which way the thumb is from the palm's middle. */
  readonly thumb: Three;
  /** Wrist to fingertips when open. */
  readonly size: number;
  /** 0 open to 1 a fist; one for all or index to little. */
  readonly curl?: number | readonly [number, number, number, number];
  /** Degrees between fingers. */
  readonly spread?: number;
  /** The thumb: 0 along the hand to 1 stuck out; and its own curl. */
  readonly thumbOut?: number;
  readonly thumbCurl?: number;
  /** Fatter (over 1) or finer (under 1) fingers and palm. */
  readonly stout?: number;
}

/** What a pose asks of a bone. What it leaves out stays as the pose before it had it. */
export interface Ask {
  /** Where the bone stands in the pose, on the painting. For a limb's end the kit bends the limb to reach it. */
  readonly to?: At;
  /** For a limb's end: about where its elbow or knee is. */
  readonly elbow?: At;
  /** Moved from where it would be. */
  readonly move?: At;
  /** Degrees from how it was modelled: pitch (top toward the viewer), yaw (front toward screen right), roll (anticlockwise). */
  readonly turn?: Three;
  readonly size?: number | Three;
}
export type Pose = Readonly<Record<string, Ask>>;

export interface BoneOptions {
  /** Keeps its own turn whatever carries it: a staff, a baton, a planted foot. Its `turn` is then in the painting's space. */
  readonly free?: boolean;
  /** Hangs loose, a coat's tail, a chain: it lags, swings past and settles. */
  readonly loose?: boolean;
}

interface Bone {
  readonly name: string;
  readonly node: THREE.Bone;
  readonly parent: Bone | null;
  readonly rest: THREE.Vector3;
  readonly free: boolean;
  readonly loose: boolean;
  readonly now: THREE.Matrix4;
  readonly spin: THREE.Quaternion;
  readonly local: THREE.Vector3;
  limb: Limb | null;
}
interface Limb {
  readonly upper: Bone;
  readonly lower: Bone;
  readonly end: Bone;
  readonly follow: Bone | null;
}
interface Layer {
  readonly level: number;
  readonly pose: Pose;
  /** The painting the pose is taken from (`char.<id>.<painting>.webp`), thrown on the body as it comes into it. */
  readonly painting: string | null;
}

/** What building a person leaves: the mesh, the paintings to throw on it (the idle one first), and what stood foremost in each. */
export interface Cast {
  readonly geometry: THREE.BufferGeometry;
  readonly paintings: readonly string[];
  readonly foremost: THREE.DataTexture;
  /** How much of the mesh's index is the body itself; the rest is its lining. */
  readonly body: number;
}
/** The canvas the depths of `foremost` are laid out on: the painting's, this many times smaller each way. */
export const COARSE = 3;

const RAD = Math.PI / 180;
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
export const smooth = (a: number, b: number, v: number): number => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

/** Folds evenly round: `count` of them, `deep` as a share of the radius, sharper than a wave as `sharp` grows past 1, coming in between `from` and `to` along the cloth. */
export const pleats = (count: number, deep: number, from = 0, to = 1, sharp = 1.6, phase = 0) => (angle: number, v: number): number => {
  const wave = Math.cos(angle * count + phase + Math.sin(angle * 2.3 + phase) * 0.7);
  return deep * smooth(from, Math.max(from + 0.001, to), v) * (Math.pow((wave + 1) / 2, sharp) * 2 - 1);
};

/** Mixes two colours. */
export const blend = (a: number, b: number, t: number): number => new THREE.Color(a).lerp(new THREE.Color(b), clamp(t)).getHex();

const catmull = (a: number, b: number, c: number, d: number, t: number): number =>
  0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);

/** Points along rows of numbers, smoothly through every row. */
function along(rows: readonly (readonly number[])[], steps: number): number[][] {
  const out: number[][] = [];
  for (let i = 0; i < rows.length - 1; i++) {
    const a = rows[Math.max(0, i - 1)]!, b = rows[i]!, c = rows[i + 1]!, d = rows[Math.min(rows.length - 1, i + 2)]!;
    for (let s = 0; s < steps; s++) out.push(b.map((_, k) => catmull(a[k]!, b[k]!, c[k]!, d[k]!, s / steps)));
  }
  out.push([...rows[rows.length - 1]!]);
  return out;
}

export class Body {
  readonly frame: Frame;
  private readonly bones: Bone[] = [];
  private readonly named = new Map<string, Bone>();
  private readonly limbs: Limb[] = [];
  private readonly strikes: Layer[][] = [];
  private readonly hurts: Layer[] = [];
  private idling: (time: number) => Pose = () => ({});
  private standing: Pose = {};
  // The mesh as it grows.
  private readonly position: number[] = [];
  private readonly normal: number[] = [];
  private readonly color: number[] = [];
  /** Gloss, glow, grain, and how much of the painting shows. */
  private readonly trait: number[] = [];
  /** How near the painting's colour must be. */
  private readonly near: number[] = [];
  private readonly skinIndex: number[] = [];
  private readonly skinWeight: number[] = [];
  private readonly index: number[] = [];

  constructor(frame: Frame) {
    this.frame = frame;
  }

  private place(p: At): THREE.Vector3 {
    return new THREE.Vector3(p[0] - this.frame.anchor, this.frame.baseline - p[1], p[2]);
  }

  // ---------------------------------------------------------------- bones

  /** A bone at a place, hung from another (null: the first, usually the hips). It turns about that place. */
  bone(name: string, parent: string | null, at: At, options: BoneOptions = {}): string {
    const up = parent === null ? null : this.of(parent);
    const rest = this.place(at);
    const node = new THREE.Bone();
    node.name = name;
    const local = up === null ? rest.clone() : rest.clone().sub(up.rest);
    node.position.copy(local);
    node.rotation.order = "YXZ";
    up?.node.add(node);
    const bone: Bone = { name, node, parent: up, rest, free: options.free === true, loose: options.loose === true, now: new THREE.Matrix4().makeTranslation(rest), spin: new THREE.Quaternion(), local, limb: null };
    this.bones.push(bone);
    this.named.set(name, bone);
    return name;
  }

  /**
   * Three bones that bend as an arm or a leg: `from` the shoulder, `bend` the elbow, `end` the wrist, on bone `parent`. A
   * pose then moves only `end` (its `to` and `elbow`). Left alone, `end` goes where `follow` carries it (hands on lapels
   * follow the chest), or stays where it is (feet). Bend it a little as you model it: never dead straight.
   */
  limb(names: readonly [upper: string, lower: string, end: string], parent: string, at: readonly [from: At, bend: At, end: At], options: { readonly follow?: string; readonly free?: boolean } = {}): void {
    this.bone(names[0], parent, at[0]);
    this.bone(names[1], names[0], at[1]);
    this.bone(names[2], names[1], at[2], { free: options.free === true });
    const upper = this.of(names[0]);
    const limb: Limb = { upper, lower: this.of(names[1]), end: this.of(names[2]), follow: options.follow === undefined ? null : this.of(options.follow) };
    upper.limb = limb;
    this.limbs.push(limb);
  }

  private of(name: string): Bone {
    const bone = this.named.get(name);
    if (bone === undefined) throw new Error(`no bone called ${name}`);
    return bone;
  }

  // ---------------------------------------------------------------- poses

  /**
   * An attack as one pose or several on the way, each with the painting it is taken from: `[.65, raised, "attack"], [1,
   * struck, "contact"]` is the raise, then the blow. Said more than once, the attacks take turns. A person has at most
   * three paintings beside the idle one.
   */
  attack(...way: readonly (readonly [level: number, pose: Pose, painting?: string])[]): void {
    this.strikes.push(way.map(([level, pose, painting]) => ({ level, pose, painting: painting ?? null })));
  }

  hit(pose: Pose, painting: string | null = "hit"): void {
    this.hurts.push({ level: 1, pose, painting });
  }

  /**
   * What is not in the idle painting as it was modelled: `{ openHand: { size: 0.01 } }` for a hand that only the attack
   * shows. The other poses are laid over this one, so the attack says `openHand: { size: 1 }, fist: { size: 0.01 }`.
   */
  stand(pose: Pose): void {
    this.standing = pose;
  }

  /** What it does standing there, added to how it stands: `move`, `turn` and `size` only. */
  idle(way: (time: number) => Pose): void {
    this.idling = way;
  }

  // ---------------------------------------------------------------- shapes

  private weigh(skin: Skin): (p: THREE.Vector3) => readonly Share[] {
    if (typeof skin === "string") {
      this.of(skin);
      const one: readonly Share[] = [[skin, 1]];
      return () => one;
    }
    if (typeof skin === "function") return (p) => skin(p.x + this.frame.anchor, this.frame.baseline - p.y, p.z);
    const chain = skin.chain.map((n) => this.of(n));
    const starts = [0];
    for (let i = 1; i < chain.length; i++) starts.push(starts[i - 1]! + chain[i]!.rest.distanceTo(chain[i - 1]!.rest));
    const soft = skin.soft ?? 24;
    const span = new THREE.Vector3(), off = new THREE.Vector3();
    return (p) => {
      let best = Infinity, reach = 0;
      for (let i = 0; i < chain.length; i++) {
        const a = chain[i]!.rest, b = chain[i + 1]?.rest;
        if (b === undefined) {
          if (chain.length === 1) break;
          span.copy(a).sub(chain[i - 1]!.rest);
        } else span.copy(b).sub(a);
        const long = span.length() || 1;
        let t = off.copy(p).sub(a).dot(span) / (long * long);
        t = b === undefined ? Math.max(0, t) : i === 0 ? Math.min(1, t) : clamp(t);
        const d = off.copy(a).addScaledVector(span, t).distanceTo(p);
        if (d < best - 0.01) {
          best = d;
          reach = starts[i]! + t * long;
        }
      }
      const shares: Share[] = [];
      let left = 1;
      for (let i = chain.length - 1; i > 0; i--) {
        const w = smooth(starts[i]! - soft, starts[i]! + soft, reach) * left;
        if (w > 0.001) shares.push([chain[i]!.name, w]);
        left -= w;
      }
      if (left > 0.001) shares.push([chain[0]!.name, left]);
      return shares;
    };
  }

  /** Adds a finished mesh of points (in the body's own space, up is up). */
  private add(look: Look, skin: Skin, points: readonly THREE.Vector3[], faces: readonly number[], uv: readonly number[], extra: { readonly shades?: readonly number[]; readonly colors?: readonly THREE.Color[]; readonly normals?: readonly THREE.Vector3[]; readonly open?: boolean } = {}): void {
    const start = this.position.length / 3;
    const normals = extra.normals ?? shadeNormals(points, faces);
    // Outward: by its volume when it is closed; a sheet's face is the side the viewer sees.
    let sign = 0;
    if (extra.normals === undefined) {
      if (extra.open === true) for (let i = 0; i < faces.length; i += 3) sign += faceNormal(points, faces, i).z;
      else {
        const middle = new THREE.Vector3();
        for (const p of points) middle.add(p);
        middle.divideScalar(points.length);
        for (let i = 0; i < faces.length; i += 3) sign += faceNormal(points, faces, i).dot(TMP.copy(points[faces[i]!]!).sub(middle));
      }
    }
    const flip = sign < 0;
    const weigh = this.weigh(skin);
    const base = new THREE.Color(look.color), tone = new THREE.Color();
    const { anchor, baseline } = this.frame;
    for (let i = 0; i < points.length; i++) {
      const p = points[i]!, n = normals[i]!;
      const x = p.x + anchor, y = baseline - p.y, u = uv[i * 2]!, v = uv[i * 2 + 1]!;
      this.position.push(p.x, p.y, p.z);
      if (flip) this.normal.push(-n.x, -n.y, -n.z);
      else this.normal.push(n.x, n.y, n.z);
      const tint = look.tint?.(x, y, p.z, u, v);
      tone.copy(extra.colors?.[i] ?? base);
      if (tint !== undefined) tone.setHex(tint);
      tone.multiplyScalar((look.shade?.(x, y, p.z, u, v) ?? 1) * (extra.shades?.[i] ?? 1));
      this.color.push(tone.r, tone.g, tone.b);
      this.trait.push(look.gloss ?? 0.05, look.glow ?? 0, look.grain ?? 1, look.paint ?? 1);
      this.near.push(look.near ?? 0.2);
      const shares = [...weigh(p)].sort((a, b) => b[1] - a[1]).slice(0, 4);
      const sum = shares.reduce((s, w) => s + w[1], 0) || 1;
      for (let k = 0; k < 4; k++) {
        const share = shares[k];
        this.skinIndex.push(share === undefined ? 0 : this.bones.indexOf(this.of(share[0])));
        this.skinWeight.push(share === undefined ? 0 : share[1] / sum);
      }
    }
    for (let i = 0; i < faces.length; i += 3) {
      const a = faces[i]! + start, b = faces[i + 1]! + start, c = faces[i + 2]! + start;
      if (flip) this.index.push(a, c, b);
      else this.index.push(a, b, c);
    }
  }

  /** A grid of points as a surface: `nu` round by `nv` along. */
  private grid(look: Look, skin: Skin, rows: readonly (readonly THREE.Vector3[])[], wrap: boolean, thick: number, cap: { readonly start: boolean; readonly end: boolean }, shadeOf?: (u: number, v: number) => number): void {
    const nu = rows[0]!.length, nv = rows.length;
    const points: THREE.Vector3[] = [], faces: number[] = [], uv: number[] = [], shades: number[] = [];
    rows.forEach((row, j) => row.forEach((p, i) => {
      points.push(p);
      const u = i / (wrap ? nu : nu - 1), v = j / (nv - 1);
      uv.push(u, v);
      shades.push(shadeOf?.(u, v) ?? 1);
    }));
    const across = wrap ? nu : nu - 1;
    for (let j = 0; j < nv - 1; j++) for (let i = 0; i < across; i++) {
      const a = j * nu + i, b = j * nu + (i + 1) % nu, c = a + nu, d = b + nu;
      faces.push(a, b, c, b, d, c);
    }
    if (thick > 0) {
      const normals = shadeNormals(points, faces);
      const middle = new THREE.Vector3();
      for (const p of points) middle.add(p);
      middle.divideScalar(points.length);
      let sign = 0;
      points.forEach((p, i) => (sign += wrap ? normals[i]!.dot(TMP.copy(p).sub(middle)) : normals[i]!.z));
      const inward = sign > 0 ? -thick : thick, count = points.length;
      for (let i = 0; i < count; i++) {
        points.push(points[i]!.clone().addScaledVector(normals[i]!, inward));
        uv.push(uv[i * 2]!, uv[i * 2 + 1]!);
        shades.push(shades[i]! * 0.55);
      }
      const front = faces.length;
      for (let i = 0; i < front; i += 3) faces.push(faces[i]! + count, faces[i + 2]! + count, faces[i + 1]! + count);
      const edge = (a: number, b: number): void => void faces.push(a, a + count, b, b, a + count, b + count);
      for (let i = 0; i < across; i++) {
        edge(i, (i + 1) % nu);
        edge((nv - 1) * nu + (i + 1) % nu, (nv - 1) * nu + i);
      }
      if (!wrap) for (let j = 0; j < nv - 1; j++) {
        edge((j + 1) * nu, j * nu);
        edge(j * nu + nu - 1, (j + 1) * nu + nu - 1);
      }
      this.add(look, skin, points, faces, uv, { shades });
      return;
    }
    for (const [on, j] of [[cap.start, 0], [cap.end, nv - 1]] as const) {
      if (!on) continue;
      const middle = new THREE.Vector3();
      for (let i = 0; i < nu; i++) middle.add(points[j * nu + i]!);
      const at = points.length;
      points.push(middle.divideScalar(nu));
      uv.push(0.5, j === 0 ? 0 : 1);
      shades.push(1);
      for (let i = 0; i < nu; i++) {
        const a = j * nu + i, b = j * nu + (i + 1) % nu;
        if (j === 0) faces.push(b, a, at);
        else faces.push(a, b, at);
      }
    }
    this.add(look, skin, points, faces, uv, { shades, open: !wrap });
  }

  /** A body or a garment through slices, top to bottom or along any way: `Ring`s lying flat. */
  loft(look: Look, skin: Skin, rings: readonly Ring[], options: LoftOptions = {}): void {
    const nu = options.around ?? 28;
    const rows = along(rings.map((r) => [r.at[0], r.at[1], r.at[2], r.rx, r.rz, r.pitch ?? 0, r.roll ?? 0, r.square ?? 2]), options.steps ?? 3);
    const turn = new THREE.Quaternion(), tip = new THREE.Euler();
    const arcOf = options.arc;
    const skins = rows.map((row, j) => {
      const v = j / (rows.length - 1);
      const [x, y, z, rx, rz, pitch, roll, square] = row as [number, number, number, number, number, number, number, number];
      turn.setFromEuler(tip.set(pitch * RAD, 0, roll * RAD, "ZXY"));
      const arc = typeof arcOf === "function" ? arcOf(v) : arcOf;
      const out: THREE.Vector3[] = [];
      for (let i = 0; i < nu; i++) {
        const angle = arc === undefined ? (i / nu) * Math.PI * 2 : mix(arc[0], arc[1], i / (nu - 1)) * RAD;
        const c = Math.cos(angle), s = Math.sin(angle), e = 2 / square;
        const k = 1 + (options.fold?.(angle, v) ?? 0);
        const p = new THREE.Vector3(Math.sign(c) * Math.pow(Math.abs(c), e) * Math.max(0.01, rx) * k, 0, Math.sign(s) * Math.pow(Math.abs(s), e) * Math.max(0.01, rz) * k).applyQuaternion(turn);
        const spot: Spot = [x + p.x, y - p.y, z + p.z];
        options.warp?.(spot, angle, v);
        out.push(this.place(spot));
      }
      return out;
    });
    const cap = options.cap ?? "both";
    const closed = arcOf === undefined;
    const shade = options.fold === undefined ? undefined : (u: number, v: number): number => {
      const arc = typeof arcOf === "function" ? arcOf(v) : arcOf;
      const angle = arc === undefined ? u * Math.PI * 2 : mix(arc[0], arc[1], u) * RAD;
      return clamp(1 + options.fold!(angle, v) * 2.6, 0.5, 1.16);
    };
    this.grid(look, skin, skins, closed, options.thick ?? 0, { start: closed && cap !== "none" && cap !== "end", end: closed && cap !== "none" && cap !== "start" }, shade);
  }

  /** A tube along a way, square to it at every point: `[x, y, z, radius, flat?]`; `flat` under 1 thins it toward the viewer. */
  limbShape(look: Look, skin: Skin, way: readonly (readonly [x: number, y: number, z: number, radius: number, flat?: number])[], options: Omit<LoftOptions, "arc"> = {}): void {
    const nu = options.around ?? 18;
    const rows = along(way.map((w) => [w[0], w[1], w[2], w[3], w[4] ?? 1]), options.steps ?? 4);
    const spine = rows.map((r) => this.place([r[0]!, r[1]!, r[2]!]));
    const side = new THREE.Vector3(0, 0, 1), ahead = new THREE.Vector3(), across = new THREE.Vector3();
    const skins = spine.map((c, j) => {
      ahead.copy(spine[Math.min(spine.length - 1, j + 1)]!).sub(spine[Math.max(0, j - 1)]!).normalize();
      side.addScaledVector(ahead, -side.dot(ahead));
      if (side.lengthSq() < 1e-6) side.set(1, 0, 0).addScaledVector(ahead, -ahead.x);
      side.normalize();
      across.crossVectors(ahead, side);
      const v = j / (spine.length - 1), radius = rows[j]![3]!, flat = rows[j]![4]!;
      return Array.from({ length: nu }, (_, i) => {
        const angle = (i / nu) * Math.PI * 2;
        const r = Math.max(0.01, radius) * (1 + (options.fold?.(angle, v) ?? 0));
        const p = c.clone().addScaledVector(across, Math.cos(angle) * r).addScaledVector(side, Math.sin(angle) * r * flat);
        if (options.warp === undefined) return p;
        const spot: Spot = [p.x + this.frame.anchor, this.frame.baseline - p.y, p.z];
        options.warp(spot, angle, v);
        return this.place(spot);
      });
    });
    const cap = options.cap ?? "both";
    this.grid(look, skin, skins, true, options.thick ?? 0, { start: cap === "both" || cap === "start", end: cap === "both" || cap === "end" }, options.fold === undefined ? undefined : (u, v) => clamp(1 + options.fold!(u * Math.PI * 2, v) * 2.6, 0.5, 1.16));
  }

  /** A thin round thing along a way: a chain's line, a seam, a brow, a strand of hair. The radius may change along it. */
  cord(look: Look, skin: Skin, radius: number | ((v: number) => number), ...way: readonly At[]): void {
    const r = (i: number): number => (typeof radius === "number" ? radius : radius(i / (way.length - 1)));
    this.limbShape(look, skin, way.map((p, i) => [p[0], p[1], p[2], r(i)] as const), { around: 8, steps: way.length === 2 ? 1 : 4 });
  }

  /** Links along a way, each turned a quarter from the last. */
  links(look: Look, skin: Skin, count: number, size: number, wire: number, ...way: readonly At[]): void {
    const spine = new THREE.CatmullRomCurve3(way.map((p) => this.place(p)));
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count, p = spine.getPointAt(t), ahead = spine.getTangentAt(t);
      const ring = new THREE.TorusGeometry(size, wire, 6, 12).scale(1.35, 0.85, 1).rotateX(i % 2 === 0 ? 0.35 : Math.PI / 2 - 0.35);
      ring.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), ahead)).translate(p.x, p.y, p.z);
      this.solid(look, skin, ring);
    }
  }

  /** A surface by its own rule: `at(u, v)` for u and v from 0 to 1. `thick` makes it cloth with an edge. */
  sheet(look: Look, skin: Skin, at: (u: number, v: number) => At, nu = 16, nv = 16, thick = 0): void {
    const rows = Array.from({ length: nv }, (_, j) => Array.from({ length: nu }, (_, i) => this.place(at(i / (nu - 1), j / (nv - 1)))));
    this.grid(look, skin, rows, false, thick, { start: false, end: false });
  }

  /** A flat piece cut by its outline, each corner with its own depth: a lapel, a patch, a collar's wing. */
  cut(look: Look, skin: Skin, outline: readonly At[], thick = 3): void {
    const flat = outline.map((p) => new THREE.Vector2(p[0], -p[1]));
    const inside = THREE.ShapeUtils.triangulateShape(flat, []);
    const count = outline.length, points: THREE.Vector3[] = [], uv: number[] = [], faces: number[] = [];
    const xs = outline.map((p) => p[0]), ys = outline.map((p) => p[1]);
    const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0 || 1, h = Math.max(...ys) - y0 || 1;
    const lay = (dz: number): void => outline.forEach((p) => {
      points.push(this.place([p[0], p[1], p[2] + dz]));
      uv.push((p[0] - x0) / w, (p[1] - y0) / h);
    });
    lay(0);
    lay(0);
    lay(-thick);
    const ccw = !THREE.ShapeUtils.isClockWise(flat);
    for (const f of inside) {
      const [a, b, c] = ccw ? [f[0]!, f[1]!, f[2]!] : [f[0]!, f[2]!, f[1]!];
      faces.push(a, b, c, a + 2 * count, c + 2 * count, b + 2 * count);
    }
    for (let i = 0; i < count; i++) {
      const j = (i + 1) % count, a = i + count, b = j + count, c = i + 2 * count, d = j + 2 * count;
      if (ccw) faces.push(a, c, b, b, c, d);
      else faces.push(a, b, c, b, d, c);
    }
    this.add(look, skin, points, faces, uv, { normals: shadeNormals(points, faces) });
  }

  ball(look: Look, skin: Skin, at: At, r: number | Three, turn: Three = [0, 0, 0]): void {
    const [rx, ry, rz] = typeof r === "number" ? [r, r, r] : r;
    const big = Math.max(rx, ry, rz), n = big > 60 ? 28 : big > 18 ? 20 : big > 6 ? 14 : 8;
    const p = this.place(at);
    this.solid(look, skin, new THREE.SphereGeometry(1, n, Math.ceil(n * 0.7)).scale(rx, ry, rz).applyQuaternion(quat(turn)).translate(p.x, p.y, p.z));
  }

  /** A box with its edges rounded by `round`. */
  box(look: Look, skin: Skin, at: At, size: Three, turn: Three = [0, 0, 0], round = Math.min(...size) * 0.2): void {
    const geometry = new THREE.BoxGeometry(size[0], size[1], size[2], 5, 5, 5);
    const limit = new THREE.Vector3(size[0] / 2 - round, size[1] / 2 - round, size[2] / 2 - round), low = limit.clone().negate();
    const position = geometry.getAttribute("position"), normal = geometry.getAttribute("normal");
    const point = new THREE.Vector3(), core = new THREE.Vector3();
    for (let i = 0; i < position.count; i++) {
      point.fromBufferAttribute(position, i);
      core.copy(point).clamp(low, limit);
      point.sub(core).normalize();
      normal.setXYZ(i, point.x, point.y, point.z);
      core.addScaledVector(point, round);
      position.setXYZ(i, core.x, core.y, core.z);
    }
    const p = this.place(at);
    this.solid(look, skin, geometry.applyQuaternion(quat(turn)).translate(p.x, p.y, p.z));
  }

  /** A round of wire: a ring, a buckle, a cuff. `turn` 0 faces the viewer. */
  hoop(look: Look, skin: Skin, at: At, radius: number, wire: number, turn: Three = [0, 0, 0]): void {
    const p = this.place(at);
    this.solid(look, skin, new THREE.TorusGeometry(radius, wire, 8, 22).applyQuaternion(quat(turn)).translate(p.x, p.y, p.z));
  }

  /** Any geometry of three's, already in the body's space (up is up, the feet at 0). */
  solid(look: Look, skin: Skin, geometry: THREE.BufferGeometry): void {
    const position = geometry.getAttribute("position"), normal = geometry.getAttribute("normal"), uv = geometry.getAttribute("uv");
    const points: THREE.Vector3[] = [], normals: THREE.Vector3[] = [], flat: number[] = [];
    for (let i = 0; i < position.count; i++) {
      points.push(new THREE.Vector3().fromBufferAttribute(position, i));
      normals.push(new THREE.Vector3().fromBufferAttribute(normal, i));
      flat.push(uv === undefined ? 0 : uv.getX(i), uv === undefined ? 0 : uv.getY(i));
    }
    const faces = geometry.index === null ? points.map((_, i) => i) : [...geometry.index.array];
    this.add(look, skin, points, faces, flat, { normals });
    geometry.dispose();
  }

  /**
   * Lumps that melt into one another, as if thumbed out of clay: a face, a hand, a boot. Later lumps are laid on (or dug
   * out of) the ones before. `cell` is the fineness in pixels: about a fortieth of the thing's height is plenty.
   */
  clay(look: Look, skin: Skin, lumps: readonly Lump[], options: { readonly cell?: number; readonly soft?: number } = {}): void {
    const cell = options.cell ?? 3, soft = options.soft ?? 6;
    const parts = lumps.map((l) => {
      const at = this.place(l.at), to = l.to === undefined ? null : this.place(l.to);
      const r: Three = typeof l.r === "number" ? [l.r, l.r, l.r] : l.r;
      const back = quat(l.turn ?? [0, 0, 0]).invert();
      const big = Math.max(...r, l.r2 ?? 0);
      return { at, to, axis: to === null ? null : to.clone().sub(at), r, r2: l.r2 ?? r[0], back, turned: l.turn !== undefined, k: Math.max(0.01, l.soft ?? soft), dig: l.dig === true, color: new THREE.Color(l.color ?? look.color), big };
    });
    const low = new THREE.Vector3(Infinity, Infinity, Infinity), high = low.clone().negate();
    for (const p of parts) if (!p.dig) for (const c of p.to === null ? [p.at] : [p.at, p.to]) {
      low.min(TMP.copy(c).subScalar(p.big + cell * 2));
      high.max(TMP.copy(c).addScalar(p.big + cell * 2));
    }
    const q = new THREE.Vector3();
    const one = (p: (typeof parts)[number], x: number, y: number, z: number): number => {
      q.set(x - p.at.x, y - p.at.y, z - p.at.z);
      if (p.axis !== null) {
        const t = clamp(q.dot(p.axis) / p.axis.lengthSq());
        return q.addScaledVector(p.axis, -t).length() - mix(p.r[0], p.r2, t);
      }
      if (p.turned) q.applyQuaternion(p.back);
      const [a, b, c] = p.r;
      const k0 = Math.hypot(q.x / a, q.y / b, q.z / c), k1 = Math.hypot(q.x / (a * a), q.y / (b * b), q.z / (c * c));
      return k1 < 1e-9 ? -Math.min(a, b, c) : (k0 * (k0 - 1)) / k1;
    };
    const field = (x: number, y: number, z: number): number => {
      let d = 1e5;
      for (const p of parts) {
        const e = one(p, x, y, z);
        if (p.dig) {
          const h = clamp(0.5 - (0.5 * (d + e)) / p.k);
          d = mix(d, -e, h) + p.k * h * (1 - h);
        } else {
          const h = clamp(0.5 + (0.5 * (e - d)) / p.k);
          d = mix(e, d, h) - p.k * h * (1 - h);
        }
      }
      return d;
    };
    const nx = Math.ceil((high.x - low.x) / cell) + 1, ny = Math.ceil((high.y - low.y) / cell) + 1, nz = Math.ceil((high.z - low.z) / cell) + 1;
    const values = new Float32Array(nx * ny * nz);
    // Blocks far from the skin are filled with their middle's reading and never looked at closely.
    const B = 4, far = B * cell * 1.25;
    for (let bz = 0; bz < nz; bz += B) for (let by = 0; by < ny; by += B) for (let bx = 0; bx < nx; bx += B) {
      const middle = field(low.x + (bx + B / 2) * cell, low.y + (by + B / 2) * cell, low.z + (bz + B / 2) * cell);
      const fill = Math.abs(middle) > far;
      for (let z = bz; z < Math.min(nz, bz + B); z++) for (let y = by; y < Math.min(ny, by + B); y++) for (let x = bx; x < Math.min(nx, bx + B); x++)
        values[(z * ny + y) * nx + x] = fill ? middle : field(low.x + x * cell, low.y + y * cell, low.z + z * cell);
    }
    // Surface nets: a point in every cell the skin passes through, a face across every edge it crosses.
    const points: THREE.Vector3[] = [], faces: number[] = [], at = new Int32Array(nx * ny * nz).fill(-1);
    const read = (x: number, y: number, z: number): number => values[(z * ny + y) * nx + x]!;
    for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
      let n = 0, sx = 0, sy = 0, sz = 0;
      const cross = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): void => {
        const a = read(x + x0, y + y0, z + z0), b = read(x + x1, y + y1, z + z1);
        if (a < 0 === b < 0) return;
        const t = a / (a - b);
        n++;
        sx += mix(x0, x1, t);
        sy += mix(y0, y1, t);
        sz += mix(z0, z1, t);
      };
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
        cross(0, i, j, 1, i, j);
        cross(i, 0, j, i, 1, j);
        cross(i, j, 0, i, j, 1);
      }
      if (n === 0) continue;
      at[(z * ny + y) * nx + x] = points.length;
      points.push(new THREE.Vector3(low.x + (x + sx / n) * cell, low.y + (y + sy / n) * cell, low.z + (z + sz / n) * cell));
    }
    const face = (a: number, b: number, c: number, d: number, out: boolean): void => {
      if (a < 0 || b < 0 || c < 0 || d < 0) return;
      if (out) faces.push(a, b, c, a, c, d);
      else faces.push(a, c, b, a, d, c);
    };
    const net = (x: number, y: number, z: number): number => at[(z * ny + y) * nx + x]!;
    for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
      const here = read(x, y, z) < 0;
      if (here !== read(x + 1, y, z) < 0) face(net(x, y - 1, z - 1), net(x, y, z - 1), net(x, y, z), net(x, y - 1, z), here);
      if (here !== read(x, y + 1, z) < 0) face(net(x - 1, y, z - 1), net(x - 1, y, z), net(x, y, z), net(x, y, z - 1), here);
      if (here !== read(x, y, z + 1) < 0) face(net(x - 1, y - 1, z), net(x, y - 1, z), net(x, y, z), net(x - 1, y, z), here);
    }
    const uv: number[] = [], e = cell * 0.5;
    const colors: THREE.Color[] = [], normals: THREE.Vector3[] = [];
    for (const p of points) {
      normals.push(new THREE.Vector3(field(p.x + e, p.y, p.z) - field(p.x - e, p.y, p.z), field(p.x, p.y + e, p.z) - field(p.x, p.y - e, p.z), field(p.x, p.y, p.z + e) - field(p.x, p.y, p.z - e)).normalize());
      const tone = new THREE.Color(0, 0, 0);
      let sum = 0;
      for (const part of parts) {
        const w = Math.exp(-Math.abs(one(part, p.x, p.y, p.z)) / (part.k * 0.35 + cell * 0.4)) + 1e-9;
        tone.add(new THREE.Color(part.color.r * w, part.color.g * w, part.color.b * w));
        sum += w;
      }
      colors.push(tone.multiplyScalar(1 / sum));
      uv.push((p.x - low.x) / (high.x - low.x), (high.y - p.y) / (high.y - low.y));
    }
    this.add(look, skin, points, faces, uv, { colors, normals });
  }

  /** A hand with four jointed fingers and a thumb, modelled as `options` says. Hang it from the limb's end bone. */
  hand(look: Look, skin: Skin, o: HandOptions): void {
    const at = new THREE.Vector3(...o.at), F = new THREE.Vector3(...o.toward).sub(at).normalize();
    const N = new THREE.Vector3(...o.palm);
    N.addScaledVector(F, -N.dot(F)).normalize();
    const S = new THREE.Vector3(...o.thumb);
    S.addScaledVector(F, -S.dot(F)).addScaledVector(N, -S.dot(N)).normalize();
    const L = o.size, k = o.stout ?? 1;
    const spot = (f: number, s: number, n: number): At => {
      const p = at.clone().addScaledVector(F, f * L).addScaledVector(S, s * L).addScaledVector(N, n * L);
      return [p.x, p.y, p.z];
    };
    const lumps: Lump[] = [
      { at: spot(-0.06, 0, 0), to: spot(0.12, 0, 0), r: 0.105 * L * k, r2: 0.13 * L * k },
      ...[0.13, 0.045, -0.04, -0.12].map((s): Lump => ({ at: spot(0.12, s * 0.7, 0), to: spot(0.47 - Math.abs(s - 0.04) * 0.25, s * k, 0), r: 0.085 * L * k, r2: 0.066 * L * k, soft: 0.1 * L })),
      { at: spot(0.12, 0.09, 0.03), to: spot(0.27, 0.2 * k, 0.04), r: 0.09 * L * k, r2: 0.062 * L * k, soft: 0.08 * L },
    ];
    const curls = typeof o.curl === "object" ? o.curl : ([0, 1, 2, 3] as const).map(() => (o.curl as number | undefined) ?? 0.2);
    const long = [0.44, 0.49, 0.45, 0.35];
    [0.13, 0.045, -0.04, -0.12].forEach((s, i) => {
      const c = clamp(curls[i]!, -0.2, 1.1), fan = (1.35 - i) * (o.spread ?? 5) * RAD;
      const ahead = F.clone().multiplyScalar(Math.cos(fan)).addScaledVector(S, Math.sin(fan));
      let bend = 0, p = new THREE.Vector3(...spot(0.47 - Math.abs(s - 0.04) * 0.25, s * k, 0));
      [0.46, 0.3, 0.24].forEach((share, j) => {
        bend += c * [78, 98, 62][j]! * RAD;
        const next = p.clone().addScaledVector(ahead, Math.cos(bend) * share * long[i]! * L).addScaledVector(N, Math.sin(bend) * share * long[i]! * L);
        const thick = (0.062 - j * 0.007 - (i === 3 ? 0.008 : 0)) * L * k;
        lumps.push({ at: [p.x, p.y, p.z], to: [next.x, next.y, next.z], r: thick, r2: thick * 0.9, soft: j === 0 ? 0.035 * L : 0.012 * L });
        p = next;
      });
    });
    const out = o.thumbOut ?? 0.5, tc = o.thumbCurl ?? 0.2;
    let bend = 0, p = new THREE.Vector3(...spot(0.27, 0.2 * k, 0.04));
    const lead = F.clone().multiplyScalar(mix(1, 0.35, out)).addScaledVector(S, mix(0.15, 1, out)).normalize();
    const fold = N.clone().multiplyScalar(0.8).addScaledVector(S, -0.55).normalize();
    [0.21, 0.17].forEach((share, j) => {
      bend += tc * [55, 75][j]! * RAD;
      const next = p.clone().addScaledVector(lead, Math.cos(bend) * share * L).addScaledVector(fold, Math.sin(bend) * share * L);
      lumps.push({ at: [p.x, p.y, p.z], to: [next.x, next.y, next.z], r: (0.066 - j * 0.008) * L * k, r2: 0.055 * L * k, soft: j === 0 ? 0.05 * L : 0.012 * L });
      p = next;
    });
    this.clay(look, skin, lumps, { cell: L / 27, soft: 0.05 * L });
  }

  // ---------------------------------------------------------------- the finished person

  /** The mesh's data, shaded: what one build of a person leaves, kept for everyone drawn from it. `size` is the painting's canvas. */
  cast(size: readonly [width: number, height: number]): Cast {
    const rig = this.rig(), still = { attack: 0, hit: 0, turn: 0 }, count = this.position.length / 3;
    const width = Math.ceil(size[0] / COARSE), height = Math.ceil(size[1] / COARSE), depths = new Float32Array(width * height * 4).fill(-1e4);
    const { anchor, baseline } = this.frame;
    // Where each point stands in each painting's pose: the painting is thrown on it there and stays with it as it moves.
    const stood: number[][] = [], linings: ReturnType<typeof lining>[] = [];
    [still, ...rig.painted].forEach((moment, channel) => {
      const { at, carries } = rig.standing(moment.attack, moment.hit, moment.turn, this.position, this.skinIndex, this.skinWeight);
      const foremost = this.foremost(at, depths, channel, width, height);
      stood.push([...at]);
      linings.push(lining({ at, carries, depths, channel, foremost, width, height, normal: this.normal, index: this.index, skinIndex: this.skinIndex, skinWeight: this.skinWeight, place: (x, y) => [(x + 0.5) * COARSE - anchor, baseline - (y + 0.5) * COARSE] }));
    });
    const lit = shadow(stood[0]!, this.normal, this.index, this.near);
    // What is folded away as it stands is lit as if it stood free.
    const away = this.bones.map((b) => {
      const size = this.standing[b.name]?.size ?? 1;
      return (typeof size === "number" ? size : Math.min(...size)) < 0.1;
    });
    for (let i = 0; i < count; i++) if (away[this.skinIndex[i * 4]!]!) lit.splice(i * 3, 2, 0.85, 0.85);

    const geometry = new THREE.BufferGeometry(), like = linings.flatMap((l) => l.like), total = count + like.length;
    /** The body's own numbers, and for the lining those of the body's point it goes by, or its own. */
    const put = (name: string, body: ArrayLike<number>, n: number, own?: readonly number[]): void => {
      const all = name === "skinIndex" ? new Uint16Array(total * n) : new Float32Array(total * n);
      all.set(body);
      if (own !== undefined) all.set(own, count * n);
      else like.forEach((v, i) => {
        for (let k = 0; k < n; k++) all[(count + i) * n + k] = body[v * n + k]!;
      });
      geometry.setAttribute(name, new THREE.BufferAttribute(all, n));
    };
    put("position", this.position, 3, linings.flatMap((l) => l.rest));
    put("normal", this.normal, 3, linings.flatMap((l) => l.normal));
    put("color", this.color, 3);
    put("trait", this.trait, 4);
    put("lit", lit, 3);
    put("skinIndex", this.skinIndex, 4);
    put("skinWeight", this.skinWeight, 4);
    put("lines", new Float32Array(count), 1, linings.flatMap((l, k) => l.like.map(() => k + 1)));
    for (let k = 0; k < 4; k++) put(k === 0 ? "stood" : `stood${k}`, stood[k] ?? new Float32Array(count * 3), 3, linings.flatMap((l) => l.stood));
    let from = count;
    geometry.setIndex([...this.index, ...linings.flatMap((l) => {
      const index = l.index.map((i) => i + from);
      from += l.like.length;
      return index;
    })]);
    const foremost = new THREE.DataTexture(depths, width, height, THREE.RGBAFormat, THREE.FloatType);
    foremost.needsUpdate = true;
    return { geometry, paintings: ["idle", ...rig.painted.map((p) => p.painting)], foremost, body: this.index.length };
  }

  /** Lays the depth of what stands foremost at each place of the canvas into channel `k`; gives which triangle it is of (where it begins in the index; -1: none). */
  private foremost(at: ArrayLike<number>, into: Float32Array, k: number, width: number, height: number): Int32Array {
    const { anchor, baseline } = this.frame, { index } = this, which = new Int32Array(width * height).fill(-1);
    const x = (i: number): number => (at[i * 3]! + anchor) / COARSE - 0.5, y = (i: number): number => (baseline - at[i * 3 + 1]!) / COARSE - 0.5;
    for (let i = 0; i < index.length; i += 3) {
      const a = index[i]!, b = index[i + 1]!, c = index[i + 2]!;
      raster(x(a), y(a), at[a * 3 + 2]!, x(b), y(b), at[b * 3 + 2]!, x(c), y(c), at[c * 3 + 2]!, width, height, (cell, z) => {
        if (z <= into[cell * 4 + k]!) return;
        into[cell * 4 + k] = z;
        which[cell] = i;
      });
    }
    return which;
  }

  /** A set of bones of its own for one of them on the stage. */
  rig(): Rig {
    const own = new Map<Bone, Bone>();
    for (const b of this.bones) {
      const node = new THREE.Bone(), parent = b.parent === null ? null : own.get(b.parent)!;
      node.name = b.name;
      node.position.copy(b.local);
      node.rotation.order = "YXZ";
      parent?.node.add(node);
      own.set(b, { ...b, node, parent, now: b.now.clone(), spin: new THREE.Quaternion(), limb: null });
    }
    for (const l of this.limbs) own.get(l.upper)!.limb = { upper: own.get(l.upper)!, lower: own.get(l.lower)!, end: own.get(l.end)!, follow: l.follow === null ? null : own.get(l.follow)! };
    return new Rig([...own.values()], this.standing, this.strikes, this.hurts, this.idling, (p) => this.place(p));
  }
}

const TMP = new THREE.Vector3();
const E1 = new THREE.Vector3(), E2 = new THREE.Vector3();
const quat = (turn: Three): THREE.Quaternion => new THREE.Quaternion().setFromEuler(new THREE.Euler(turn[0] * RAD, turn[1] * RAD, turn[2] * RAD, "YXZ"));

function faceNormal(points: readonly THREE.Vector3[], faces: readonly number[], i: number): THREE.Vector3 {
  const a = points[faces[i]!]!;
  return E1.copy(points[faces[i + 1]!]!).sub(a).cross(E2.copy(points[faces[i + 2]!]!).sub(a));
}

function shadeNormals(points: readonly THREE.Vector3[], faces: readonly number[]): THREE.Vector3[] {
  const normals = points.map(() => new THREE.Vector3());
  for (let i = 0; i < faces.length; i += 3) {
    const n = faceNormal(points, faces, i);
    for (let k = 0; k < 3; k++) normals[faces[i + k]!]!.add(n);
  }
  for (const n of normals) n.normalize();
  return normals;
}

/** Every cell of a grid whose middle a triangle covers, with the triangle's depth there. */
function raster(ax: number, ay: number, az: number, bx: number, by: number, bz: number, cx: number, cy: number, cz: number, width: number, height: number, cell: (at: number, z: number) => void): void {
  const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  if (Math.abs(area) < 1e-6) return;
  const x1 = Math.min(width - 1, Math.floor(Math.max(ax, bx, cx))), y1 = Math.min(height - 1, Math.floor(Math.max(ay, by, cy)));
  for (let y = Math.max(0, Math.ceil(Math.min(ay, by, cy))); y <= y1; y++) for (let x = Math.max(0, Math.ceil(Math.min(ax, bx, cx))); x <= x1; x++) {
    const s = ((bx - x) * (cy - y) - (by - y) * (cx - x)) / area, t = ((cx - x) * (ay - y) - (cy - y) * (ax - x)) / area;
    if (s >= 0 && t >= 0 && s + t <= 1) cell(y * width + x, s * az + t * bz + (1 - s - t) * cz);
  }
}

/** The stage's key light (shell cinema/scene.tsx `light`), as the body's own shadows are laid by. */
const KEY = new THREE.Vector3(-3, 5, 4).normalize();

/**
 * How much of the sky and of the key light reaches each point, past the rest of the body: for each of a few directions the
 * body is drawn as a picture of depths from there, and a point behind what the picture shows is in the dark from there.
 */
function shadow(position: ArrayLike<number>, normal: readonly number[], index: readonly number[], near: readonly number[]): number[] {
  const count = position.length / 3;
  const sky = new Float32Array(count), most = new Float32Array(count), sun = new Float32Array(count);
  const views: { readonly d: THREE.Vector3; readonly n: number; readonly key: boolean }[] = [{ d: KEY, n: 360, key: true }];
  for (let i = 0; i < 16; i++) {
    const h = 1 - ((i + 0.5) / 16) * 1.55, a = i * 2.39996, r = Math.sqrt(Math.max(0, 1 - h * h));
    views.push({ d: new THREE.Vector3(r * Math.cos(a), h * 0.8, Math.abs(r * Math.sin(a)) + 0.15).normalize(), n: 110, key: false });
  }
  const px = new Float32Array(count), py = new Float32Array(count), pz = new Float32Array(count);
  const u = new THREE.Vector3(), v = new THREE.Vector3();
  for (const { d, n, key } of views) {
    u.set(0, 1, 0).cross(d).normalize();
    v.crossVectors(d, u);
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (let i = 0; i < count; i++) {
      const x = position[i * 3]!, y = position[i * 3 + 1]!, z = position[i * 3 + 2]!;
      const a = x * u.x + y * u.y + z * u.z, b = x * v.x + y * v.y + z * v.z;
      px[i] = a; py[i] = b; pz[i] = x * d.x + y * d.y + z * d.z;
      if (a < x0) x0 = a;
      if (a > x1) x1 = a;
      if (b < y0) y0 = b;
      if (b > y1) y1 = b;
    }
    const step = Math.max(x1 - x0, y1 - y0) / (n - 3), deep = new Float32Array(n * n).fill(-1e9);
    for (let i = 0; i < count; i++) {
      px[i] = (px[i]! - x0) / step + 1;
      py[i] = (py[i]! - y0) / step + 1;
    }
    for (let i = 0; i < index.length; i += 3) {
      const a = index[i]!, b = index[i + 1]!, c = index[i + 2]!;
      raster(px[a]!, py[a]!, pz[a]!, px[b]!, py[b]!, pz[b]!, px[c]!, py[c]!, pz[c]!, n, n, (cell, z) => {
        if (z > deep[cell]!) deep[cell] = z;
      });
    }
    const slack = step * (key ? 1.9 : 1.4);
    for (let i = 0; i < count; i++) {
      const face = normal[i * 3]! * d.x + normal[i * 3 + 1]! * d.y + normal[i * 3 + 2]! * d.z;
      if (!key && face <= 0.02) continue;
      const x = Math.round(px[i]!), y = Math.round(py[i]!), z = pz[i]! + slack;
      let open = 0, seen = 0;
      const wide = key ? 2 : 1;
      for (let j = -wide; j <= wide; j++) for (let k = -wide; k <= wide; k++) {
        const at = (clamp(y + j, 0, n - 1) * n + clamp(x + k, 0, n - 1)) | 0;
        seen++;
        if (deep[at]! <= z + (Math.abs(j) + Math.abs(k)) * step * 0.8) open++;
      }
      if (key) sun[i] = open / seen;
      else {
        sky[i] = sky[i]! + (open / seen) * face;
        most[i] = most[i]! + face;
      }
    }
  }
  const out: number[] = [];
  for (let i = 0; i < count; i++) out.push(most[i]! > 0 ? sky[i]! / most[i]! : 0.6, sun[i]!, near[i]!);
  return out;
}

// -------------------------------------------------------------------- how it moves

/** The way from one painting's pose to the next lingers at both ends and is quick through the middle, as an animator cuts it. */
const snap = (v: number): number => smooth(0.1, 0.9, v);

const FRESH = { turn: [0, 0, 0] as Spot, move: [0, 0, 0] as Spot, size: [1, 1, 1] as Spot };

/** A person's bones on the stage, moved by the time, the attack and the hit. */
export class Rig {
  readonly skeleton: THREE.Skeleton;
  readonly root: THREE.Bone[];
  /** The moments that have a painting beside the idle one, and how much of each painting shows now (the idle one first). */
  readonly painted: readonly { readonly painting: string; readonly attack: number; readonly hit: number; readonly turn: number; readonly layer: Layer }[];
  readonly shown = new THREE.Vector4(1, 0, 0, 0);
  /** How nearly it stands in each painting's pose now, 0 to 1 (the idle one first). */
  readonly held = new THREE.Vector4(1, 0, 0, 0);
  private readonly bones: readonly Bone[];
  private readonly stand: Pose;
  private readonly strikes: readonly (readonly Layer[])[];
  private readonly hurts: readonly Layer[];
  private readonly idling: (time: number) => Pose;
  private readonly place: (p: At) => THREE.Vector3;
  private at = -1;
  private turnOf = -1;
  /** The attack and the hit as they are felt: eased, and as a loose thing feels them, swinging past. */
  private readonly felt = { attack: 0, hit: 0 };
  private readonly swung = { attack: 0, hit: 0, attackSpeed: 0, hitSpeed: 0 };

  constructor(bones: readonly Bone[], stand: Pose, strikes: readonly (readonly Layer[])[], hurts: readonly Layer[], idling: (time: number) => Pose, place: (p: At) => THREE.Vector3) {
    this.bones = bones;
    this.stand = stand;
    this.strikes = strikes;
    this.hurts = hurts;
    this.idling = idling;
    this.place = place;
    this.painted = [
      ...strikes.flatMap((way, turn) => way.map((layer) => ({ layer, attack: layer.level, hit: 0, turn }))),
      ...hurts.map((layer) => ({ layer, attack: 0, hit: 1, turn: 0 })),
    ].flatMap((m) => (m.layer.painting === null ? [] : [{ ...m, painting: m.layer.painting }]));
    if (this.painted.length > 3) throw new Error("a person has at most three paintings beside the idle one");
    this.root = bones.filter((b) => b.parent === null).map((b) => b.node);
    for (const r of this.root) r.updateMatrixWorld(true);
    this.skeleton = new THREE.Skeleton(bones.map((b) => b.node));
  }

  /** Where the points of a mesh hung on these bones stand at a moment, and where each bone has carried what hangs from it. */
  standing(attack: number, hit: number, turn: number, points: readonly number[], indices: readonly number[], weights: readonly number[]): { readonly at: Float32Array; readonly carries: readonly THREE.Matrix4[] } {
    this.turnOf = turn - (attack > 0.02 ? 1 : 0);
    this.at = -1;
    this.felt.attack = 0;
    this.animate(0, attack, hit);
    const carries = this.bones.map((b) => b.now.clone().multiply(new THREE.Matrix4().makeTranslation(-b.rest.x, -b.rest.y, -b.rest.z)));
    const out = new Float32Array(points.length), p = new THREE.Vector3(), q = new THREE.Vector3();
    for (let i = 0; i < points.length / 3; i++) {
      q.set(0, 0, 0);
      for (let k = 0; k < 4; k++) {
        const w = weights[i * 4 + k]!;
        if (w > 0) q.addScaledVector(p.set(points[i * 3]!, points[i * 3 + 1]!, points[i * 3 + 2]!).applyMatrix4(carries[indices[i * 4 + k]!]!), w);
      }
      out.set([q.x, q.y, q.z], i * 3);
    }
    return { at: out, carries };
  }

  /** The hit as it is felt now, for the flush of the skin. */
  get hurt(): number {
    return this.felt.hit;
  }

  animate(time: number, attack: number, hit: number, pose?: string): void {
    // The painting the stage names is struck whole, however far the lunge has carried the figure by then.
    const asked = pose === undefined ? -1 : this.strikes.findIndex((way) => way.some((l) => l.painting === pose));
    if (asked >= 0) attack = this.strikes[asked]!.find((l) => l.painting === pose)!.level;
    else if (pose === "idle") attack = 0;
    if (attack > 0.02) {
      if (asked >= 0) this.turnOf = asked;
      else if (this.felt.attack <= 0.02) this.turnOf++;
    }
    const dt = time - this.at;
    const f = this.felt, s = this.swung;
    // A still, a page held at rest, a first frame: straight to where it is going.
    if (this.at < 0 || dt <= 0 || dt > 0.4) {
      f.attack = s.attack = attack;
      f.hit = s.hit = hit;
      s.attackSpeed = s.hitSpeed = 0;
    } else {
      const ease = (now: number, want: number): number => now + (want - now) * (1 - Math.exp(-dt * (want > now ? 26 : 13)));
      f.attack = ease(f.attack, attack);
      f.hit = ease(f.hit, hit);
      const steps = Math.ceil(dt / 0.012), h = dt / steps;
      for (let i = 0; i < steps; i++) {
        s.attackSpeed += ((f.attack - s.attack) * 130 - s.attackSpeed * 9) * h;
        s.attack += s.attackSpeed * h;
        s.hitSpeed += ((f.hit - s.hit) * 130 - s.hitSpeed * 9) * h;
        s.hit += s.hitSpeed * h;
      }
    }
    this.at = time;
    this.pose(time);
  }

  private pose(time: number): void {
    const { felt, swung } = this;
    const strike = this.strikes.length === 0 ? [] : this.strikes[Math.max(0, this.turnOf) % this.strikes.length]!;
    const still = this.idling(time), calm = 1 - Math.max(felt.attack, felt.hit) * 0.75;
    const layers: { readonly pose: Pose; readonly tight: number; readonly slack: number }[] = [{ pose: this.stand, tight: 1, slack: 1 }];
    // One painting gives way to the next quickly, half way into the pose, so no face is two faces for long.
    const show = (layer: Layer, tight: number): void => {
      const k = layer.painting === null ? 0 : this.painted.findIndex((m) => m.layer === layer) + 1, w = smooth(0.4, 0.6, tight);
      this.shown.multiplyScalar(1 - w);
      this.shown.setComponent(k, this.shown.getComponent(k) + w);
      this.held.multiplyScalar(1 - tight);
      this.held.setComponent(k, this.held.getComponent(k) + tight);
    };
    this.shown.set(1, 0, 0, 0);
    this.held.set(1, 0, 0, 0);
    let from = 0;
    for (const l of strike) {
      const share = (v: number, over: boolean): number => (over ? (v - from) / (l.level - from) : clamp((v - from) / (l.level - from)));
      const last = l === strike[strike.length - 1];
      const tight = snap(share(felt.attack, false));
      show(l, tight);
      layers.push({ pose: l.pose, tight, slack: last && from === 0 ? clamp(share(swung.attack, true), -0.4, 1.5) : clamp(share(swung.attack, true), from === 0 ? -0.4 : 0, last ? 1.5 : 1) });
      from = l.level;
    }
    for (const l of this.hurts) show(l, snap(clamp(felt.hit)));
    for (const l of this.hurts) layers.push({ pose: l.pose, tight: snap(clamp(felt.hit)), slack: clamp(swung.hit, -0.4, 1.5) });
    const done = new Set<Bone>();
    const up = new THREE.Matrix4(), carried = new THREE.Quaternion(), q = new THREE.Quaternion(), scale = new THREE.Vector3();
    for (const bone of this.bones) {
      if (done.has(bone)) continue;
      if (bone.limb !== null) {
        this.reach(bone.limb, layers, still, calm);
        done.add(bone.limb.lower).add(bone.limb.end);
        continue;
      }
      const c = this.channels(bone, layers, still, calm);
      if (bone.parent === null) {
        up.identity();
        carried.identity();
      } else {
        up.copy(bone.parent.now);
        carried.copy(bone.parent.spin);
      }
      const at = bone.local.clone().add(TMP.set(c.move[0], -c.move[1], c.move[2]));
      for (const l of layers) {
        const to = l.pose[bone.name]?.to;
        if (to === undefined || l.tight === 0) continue;
        at.lerp(this.place(to).applyMatrix4(up.clone().invert()), l.tight);
      }
      q.copy(quat(c.turn));
      if (bone.free) q.premultiply(carried.clone().invert());
      bone.node.position.copy(at);
      bone.node.quaternion.copy(q);
      bone.node.scale.copy(scale.set(...c.size));
      bone.spin.copy(carried).multiply(q);
      bone.now.multiplyMatrices(up, new THREE.Matrix4().compose(at, q, bone.node.scale));
    }
  }

  private channels(bone: Bone, layers: readonly { readonly pose: Pose; readonly tight: number; readonly slack: number }[], still: Pose, calm: number): { turn: Spot; move: Spot; size: Spot } {
    const turn: Spot = [...FRESH.turn], move: Spot = [...FRESH.move], size: Spot = [...FRESH.size];
    for (const l of layers) {
      const ask = l.pose[bone.name], w = bone.loose ? l.slack : l.tight;
      if (ask === undefined || w === 0) continue;
      for (let i = 0; i < 3; i++) {
        if (ask.turn !== undefined) turn[i] = mix(turn[i]!, ask.turn[i]!, w);
        if (ask.move !== undefined) move[i] = mix(move[i]!, ask.move[i]!, w);
        if (ask.size !== undefined) size[i] = mix(size[i]!, typeof ask.size === "number" ? ask.size : ask.size[i]!, w);
      }
    }
    const rest = still[bone.name];
    if (rest !== undefined) for (let i = 0; i < 3; i++) {
      turn[i]! += (rest.turn?.[i] ?? 0) * calm;
      move[i]! += (rest.move?.[i] ?? 0) * calm;
      if (rest.size !== undefined) size[i]! *= 1 + ((typeof rest.size === "number" ? rest.size : rest.size[i]!) - 1) * calm;
    }
    return { turn, move, size };
  }

  /** Bends a limb so its end is where the pose has it, its elbow on the side the pose's elbow is. */
  private reach(limb: Limb, layers: readonly { readonly pose: Pose; readonly tight: number; readonly slack: number }[], still: Pose, calm: number): void {
    const { upper, lower, end, follow } = limb, parent = upper.parent;
    const body = parent?.now ?? new THREE.Matrix4();
    const from = upper.local.clone().applyMatrix4(body);
    const carry = (b: Bone | null, rest: THREE.Vector3): THREE.Vector3 => (b === null ? rest.clone() : rest.clone().sub(b.rest).applyMatrix4(b.now));
    const to = carry(follow, end.rest), hint = carry(parent, lower.rest);
    const c = this.channels(end, layers, still, calm);
    for (const l of layers) {
      const ask = l.pose[end.name];
      if (ask === undefined || l.tight === 0) continue;
      if (ask.to !== undefined) to.lerp(this.place(ask.to), l.tight);
      if (ask.elbow !== undefined) hint.lerp(this.place(ask.elbow), l.tight);
    }
    to.add(TMP.set(c.move[0], -c.move[1], c.move[2]));
    const a = lower.rest.distanceTo(upper.rest), b = end.rest.distanceTo(lower.rest);
    const span = to.clone().sub(from);
    let d = span.length() || 1;
    const stretch = Math.max(1, d / ((a + b) * 0.998));
    d = Math.max(d, Math.abs(a - b) * 1.02);
    const along = span.normalize(), A = a * stretch, B = b * stretch;
    const cos = clamp((A * A + d * d - B * B) / (2 * A * d), -1, 1), sin = Math.sqrt(1 - cos * cos);
    const out = hint.sub(from);
    out.addScaledVector(along, -out.dot(along));
    if (out.lengthSq() < 1e-4) out.set(0, 0, 1).addScaledVector(along, -along.z);
    out.normalize();
    const joint = from.clone().addScaledVector(along, cos * A).addScaledVector(out, sin * A);
    const wrist = from.clone().addScaledVector(along, d);
    const u0 = lower.rest.clone().sub(upper.rest).normalize(), v0 = end.rest.clone().sub(lower.rest).normalize();
    const n0 = u0.clone().cross(v0);
    if (n0.lengthSq() < 1e-5) n0.set(0, 0, 1).cross(u0);
    n0.normalize();
    const u1 = joint.clone().sub(from).normalize(), v1 = wrist.clone().sub(joint).normalize();
    const n1 = along.clone().cross(out).negate().normalize();
    const face = (x: THREE.Vector3, n: THREE.Vector3): THREE.Matrix4 => new THREE.Matrix4().makeBasis(x, n, x.clone().cross(n));
    const spin = (x0: THREE.Vector3, x1: THREE.Vector3): THREE.Quaternion => new THREE.Quaternion().setFromRotationMatrix(face(x1, n1).multiply(face(x0, n0).transpose()));
    const set = (bone: Bone, above: Bone | null, at: THREE.Vector3, turn: THREE.Quaternion, size: Spot | null): void => {
      const m = above?.now ?? new THREE.Matrix4(), s = above?.spin ?? new THREE.Quaternion();
      bone.node.position.copy(at).applyMatrix4(m.clone().invert());
      bone.node.quaternion.copy(s).invert().multiply(turn);
      bone.node.scale.set(...(size ?? ([1, 1, 1] as Spot)));
      bone.spin.copy(turn);
      bone.now.multiplyMatrices(m, new THREE.Matrix4().compose(bone.node.position, bone.node.quaternion, bone.node.scale));
    };
    const high = spin(u0, u1), low = spin(v0, v1);
    set(upper, parent, from, high, null);
    set(lower, upper, joint, low, null);
    set(end, lower, wrist, end.free ? quat(c.turn) : low.clone().multiply(quat(c.turn)), c.size);
  }
}
