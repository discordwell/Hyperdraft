// The animals of the fight, the game's own 3D ones (skin/cast.ts), drawn on a clear canvas over the painted water: each
// at its place, turn, size and posture, one over another in the order the scene gives. Where a browser makes no WebGL2
// they are the same animals' flat drawings, in the same places.

import * as T from "three";
import type { Act } from "../../skin/palette.ts";
import { makeCast, subjectOf } from "../../skin/cast.ts";
import type { Aim } from "../../skin/cephalopods.ts";
import { ARMS } from "../../skin/cephalopods.ts";
import type { Motion } from "../../skin/poses.ts";
import { eyeOf, portrait, profile } from "../../skin/profile.ts";
import { Joint } from "../../skin/sculpt.ts";
import { svg } from "../../skin/sea.ts";
import { partAt } from "./end.ts";
import type { Glass } from "./glass.ts";
import type { Out } from "./limbs.ts";
import { limbLine } from "./limbs.ts";
import { discard, glass, isWhole, learn, learnt, putBy, sized, widen } from "./glass.ts";
import type { Fore, Measure, Pt, Step } from "./measure.ts";
import { FORE, ROOF, SHUT, lerp } from "./measure.ts";
import { topsOf } from "./size.ts";
import { WATER, armOf, tentacle } from "./skin-paint.ts";

/** One animal as it is drawn now: `h` its height in the stage's units, `f` which way it faces (1 right, -1 left), `roll` how far over it has rolled on its own length (1: belly up), `light` 0 to 1, `pale` 0 to 1; `glass` how clear it has gone, 0 to 1, and `dark` how dark it is inside that; `shape` how much of it is only its shape against the water, 0 to 1. */
export type Figure = { readonly id: string; readonly art: string; readonly x: number; readonly y: number; readonly h: number; readonly rot: number; readonly f: number; readonly roll: number; readonly motion: Motion; readonly light: number; readonly pale: number; readonly glass?: number; readonly dark?: number; readonly shape?: number } & Shown;
type Shown = {
  /** It is inside another, that is drawn before it: so far from the middle of what that one's drawing names `maw`. */
  readonly within?: { readonly of: string; readonly x: number; readonly y: number };
  /** Only the parts of its drawing marked so (skin/hunters.ts), once more, over whoever was drawn since. */
  readonly part?: string;
  /** It has come apart (end.ts `partAt`): how far, how long it was, whether what is loose of it floats up, and how far each of it turns to lie `flat`. */
  readonly apart?: { readonly k: number; readonly long: number; readonly up: boolean; readonly flat?: number };
  /** What blows have left on it (blows.ts `Mark`): seen on the bodies drawn so far, and nowhere beside them. */
  readonly sores?: readonly { readonly on: Spot; readonly look: readonly Dot[]; readonly alpha: number }[];
  /** What stands over it at the page's edge: past `x` across nothing of it, or not its `face`, is drawn over `y`. It dips as far as its posture would have it go there. */
  readonly under?: Pt & { readonly face: boolean };
  /** The page asks where its eye is (`marks`, `eye`). */
  readonly eye?: boolean;
  /** Whom its long arms reach for, and how much of the way there each has gone (skin/cephalopods.ts `Aim`). */
  readonly aims?: readonly (Pt & { readonly way: number })[];
  /** What it strikes with is out, and down which way (blows.ts `outOf`). */
  readonly limb?: Out;
};
/**
 * A place on an animal's own body, and which way the blow that found it went: it goes with that part of it, as it is drawn now.
 * `colour`: how much of its colour Maren's skin still has there, 0 to 1.
 */
export type Spot = () => Pt & { readonly rot: number; readonly colour?: number };
/** One round or long spot of a mark, in the stage's units. */
export type Dot = Pt & { readonly rx: number; readonly ry: number; readonly rot: number; readonly col: string };
export type Slice = Pt & { readonly foot: number };
/** Where the part of an animal its drawing names `tip` is, and how big, where that is a round thing (`userData.r`). */
export type Tip = Pt & { readonly r: number };

/** What one's eye is called among the marks of a cast. */
export const eyeMark = (who: string): string => `eye:${who}`;

export type Cast = {
  size(w: number, h: number, ratio: number): void;
  draw(list: readonly Figure[], m: Measure): void;
  /** Where the part of an animal that its drawing names `tip` was drawn last (the Thresher's tail, the Swallower's belly, the Seal's nose), or null. */
  tip(): Tip | null;
  /** Where the end of each of its long arms was drawn last (`arm0`, `arm1`, ...), and the middle of its mouth (`maw`). */
  marks(): ReadonlyMap<string, Pt>;
  /** What an animal strikes with, measured on its drawing; of a school, with so many `of` it drawn. */
  fore(art: string, of?: number): Fore;
  /** Where a blow at `p` that goes the way (`dx`, `dy`) is on an animal's body, as it was drawn last: the nearest of it there is room on for a mark so large, and clear of those it has. Null where there is no body to find. */
  spot(id: string, p: Pt & Pick<Step, "dx" | "dy">, r: number, taken: readonly Pt[]): Spot | null;
  /** The middle and the foot of what the water shows of an animal, as it was drawn last, a share `u` of that behind its front. Null where there is no body to find. */
  slice(id: string, u: number): Slice | null;
  /** What of the water a body takes up as it is drawn now, however it lies. */
  box(id: string): { readonly l: number; readonly t: number; readonly r: number; readonly b: number } | null;
  destroy(): void;
};

function release(root: T.Object3D): void {
  root.traverse((node) => {
    if (!(node instanceof T.Mesh)) return;
    node.geometry.dispose();
    for (const material of [node.material].flat()) material.dispose();
  });
  root.removeFromParent();
}

/** The view is five units high, as every stage of the skin's is: the ink round an animal is measured in it (skin/sculpt.ts `outlineHull`). */
const HIGH = 5;

/** A place on the part of it that has its near eye, so that it is found however it lies. */
function eyeIn(art: string, model: ReturnType<typeof makeCast>): T.Object3D | null {
  const subject = subjectOf(art);
  const e = subject === null ? null : eyeOf(subject.id);
  if (subject === null || e === null) return null;
  const { w, h } = profile(subject.id, "blue", true);
  const eye = new T.Object3D();
  // As its drawing has it: at rest, and not in the posture it was measured in last.
  model.hold({ t: 0, breath: 0, strike: 0, coil: 0, recoil: 0, sink: 0, leave: 0, held: 0 }, 1, 0);
  model.root.updateMatrixWorld(true);
  const at = new T.Vector3(((subject.flip ? -1 : 1) * e.x * w) / h, -e.y, 0);
  const seen = new T.Raycaster(new T.Vector3(at.x, at.y, 9), new T.Vector3(0, 0, -1)).intersectObject(model.root, true)[0];
  const part = seen?.object.parent ?? model.body;
  eye.position.copy(part.worldToLocal(seen?.point ?? at));
  part.add(eye);
  return eye;
}

const fores = new Map<string, Fore>();
/** Measured once: the middle of what lies in the first few parts of its length as it strikes, and in the last few; and in the first as its jaws have shut. */
function measured(art: string, of: number | undefined, { root, hold }: ReturnType<typeof makeCast>): Fore {
  const id = `${art} ${of ?? ""}`;
  const had = fores.get(id);
  if (had !== undefined) return had;
  const way = subjectOf(art)?.flip === false ? -1 : 1;
  const at = new T.Vector3();
  const ends = (strike: number): readonly [Pt, Pt] => {
    hold({ t: 1, breath: 0, strike, coil: 0, recoil: 0, sink: 0, leave: 0, held: 0, ...(of === undefined ? {} : { n: of }) }, 1, 0);
    root.updateMatrixWorld(true);
    const all: Pt[] = [];
    root.traverseVisible((node) => {
      if (!(node instanceof T.Mesh)) return;
      const pts = node.geometry.getAttribute("position");
      for (let i = 0; i < pts.count; i += 3) {
        at.fromBufferAttribute(pts, i).applyMatrix4(node.matrixWorld);
        all.push({ x: at.x * way, y: -at.y });
      }
    });
    const [from, to] = all.reduce(([a, b], q) => [Math.min(a, q.x), Math.max(b, q.x)], [Infinity, -Infinity]);
    const end = (x: number): Pt => {
      const near = all.filter((q) => Math.abs(q.x - x) < (to - from) * 0.05);
      return { x, y: near.reduce((y, q) => y + q.y, 0) / Math.max(1, near.length) };
    };
    return [end(from), end(to)];
  };
  const [front, tail] = ends(1);
  const fore = { at: front, tail, shut: ends(SHUT)[0] };
  fores.set(id, fore);
  return fore;
}
/** Known of every animal the fight has drawn, since it was made (`draw`); of any other, one is made to be measured. */
function foremost(art: string, of?: number): Fore {
  const had = fores.get(`${art} ${of ?? ""}`);
  if (had !== undefined) return had;
  const model = makeCast(art);
  const fore = measured(art, of, model);
  release(model.root);
  return fore;
}

/** An animal as the fight draws it, and what of it the page asks the place of. */
type Made = { readonly art: string; readonly group: T.Group; readonly model: ReturnType<typeof makeCast>; readonly flip: number; readonly tip: T.Object3D | null; readonly maw: T.Object3D | null; readonly eye: T.Object3D | null; /** How far over the middle of its eye its face goes, in its heights. */ readonly brow: number; readonly arms: readonly T.Object3D[]; /** What else of it the page asks the place of: Maren's wrists, the jelly in Mother Holdfast's lap, where her arms leave her. */ readonly named: readonly T.Object3D[]; /** Its meshes, and the part each is of. */ readonly parts: readonly (readonly [T.Mesh, string | null])[]; /** Those of them that are not the ink round it. */ readonly skin: readonly T.Mesh[]; /** What it strikes with from where it is, and whether that is out. */ readonly reaches: ReturnType<ReturnType<typeof makeCast>["reaches"]>; out: boolean };
const partOf = (node: T.Object3D | null): string | null => (node === null ? null : ((node.userData["part"] as string | undefined) ?? partOf(node.parent)));
function grown(art: string, act: Act, torn: boolean): Made {
  const model = makeCast(art, act, torn);
  // While it stands by itself, and not as it winds up for its first strike, where the frame has no time for it.
  for (const n of [undefined, 1]) measured(art, n, model);
  const subject = subjectOf(art);
  if (subject?.flip === true) topsOf(art, model);
  const parts: (readonly [T.Mesh, string | null])[] = [];
  model.root.traverse((node) => node instanceof T.Mesh && parts.push([node, partOf(node)]));
  const group = new T.Group();
  // It rolls on its own length first, then turns in the water.
  group.rotation.order = "ZYX";
  group.add(model.root);
  return { art, group, model, eye: eyeIn(art, model), brow: 2.2 * (subject === null ? 0 : (eyeOf(subject.id)?.r ?? 0)), flip: subject?.flip === false ? 1 : -1, tip: model.root.getObjectByName("tip") ?? null, maw: model.root.getObjectByName("maw") ?? null, arms: Array.from({ length: ARMS }, (_, i) => model.root.getObjectByName(`arm${i}`)).filter((x) => x !== undefined), named: NAMED.flatMap((name) => model.root.getObjectByName(name) ?? []), parts, skin: parts.flatMap(([mesh]) => (mesh.material instanceof T.Material && mesh.material.side === T.BackSide ? [] : [mesh])), reaches: model.reaches(), out: false };
}

/** Its colour is laid on by how much there is under it: where nothing has been drawn it is not seen. */
const soreInk = (): T.ShaderMaterial => new T.ShaderMaterial({
  uniforms: { alpha: { value: 1 } },
  vertexShader: "attribute vec3 tint; varying vec3 c; void main(){ c = tint; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: "uniform float alpha; varying vec3 c; void main(){ gl_FragColor = vec4(c*alpha, alpha); }",
  depthTest: false, depthWrite: false, transparent: true, side: T.DoubleSide,
  blending: T.CustomBlending, blendSrc: T.DstAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor,
});
function soreOf(look: readonly Dot[]): T.Mesh {
  const ROUND = 14;
  const [xyz, tint]: [number[], number[]] = [[], []];
  for (const d of look) {
    const col = new T.Color(d.col).convertLinearToSRGB();
    const [c, s] = [Math.cos(d.rot), Math.sin(d.rot)];
    const rim = (i: number): readonly [number, number] => {
      const [x, y] = [d.rx * Math.cos((i / ROUND) * 2 * Math.PI), d.ry * Math.sin((i / ROUND) * 2 * Math.PI)];
      return [d.x + x * c - y * s, d.y + x * s + y * c];
    };
    for (let i = 0; i < ROUND; i++) for (const [x, y] of [[d.x, d.y] as const, rim(i), rim(i + 1)]) {
      xyz.push(x, y, 0);
      tint.push(col.r, col.g, col.b);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
  g.setAttribute("tint", new T.Float32BufferAttribute(tint, 3));
  return new T.Mesh(g, soreInk());
}

function undo(a: Made): void {
  for (const { root } of a.reaches) release(root);
  release(a.group);
}

/** How far what is seen of an animal, as it is held now, goes over a roof that lies past `x` across the view at the height `y`, and before that rises (measure.ts `ROOF`). */
function overRoof(a: Made, x: number, y: number, face: boolean): number {
  let most = 0;
  if (face) {
    if (a.eye === null) return 0;
    a.eye.getWorldPosition(reach);
    return Math.max(0, reach.y + a.brow * a.group.scale.y - y - ROOF.slope * Math.max(0, x - reach.x));
  }
  a.model.root.traverseVisible((node) => {
    if (!(node instanceof T.Mesh)) return;
    const { matrixWorld } = node, geometry = node.geometry as T.BufferGeometry;
    const { array, count, itemSize, version } = geometry.getAttribute("position") as T.BufferAttribute;
    if (geometry.boundingSphere === null) geometry.computeBoundingSphere();
    // What cannot come so far up is not looked at more closely; of what bends as it moves nobody knows that.
    if (version === 0 && reach.copy(geometry.boundingSphere!.center).applyMatrix4(matrixWorld).y + geometry.boundingSphere!.radius * matrixWorld.getMaxScaleOnAxis() < y + most) return;
    const e = matrixWorld.elements;
    // A few hundred of its corners tell it as well as all do, and this is asked in every frame.
    const step = Math.max(2, Math.floor(count / SOME)) * itemSize;
    for (let i = 0; i < count * itemSize; i += step) {
      const [px, py, pz] = [array[i]!, array[i + 1]!, array[i + 2]!];
      const up = e[1]! * px + e[5]! * py + e[9]! * pz + e[13]! - y;
      if (up > most) most = Math.max(most, up - ROOF.slope * Math.max(0, x - (e[0]! * px + e[4]! * py + e[8]! * pz + e[12]!)));
    }
  });
  return most;
}
const reach = new T.Vector3();
const SOME = 300;

/** Its arm goes down the way of its strike, out of where it hangs; the one that hangs there is not drawn meanwhile. Null brings it in. */
function reachOut(a: Made, out: Out | undefined, m: Measure): void {
  if (a.out !== (out !== undefined)) for (const { of, root } of a.reaches) {
    of.rest.visible = out === undefined;
    if (out === undefined) root.removeFromParent();
    else a.model.root.add(root);
  }
  a.out = out !== undefined;
  if (out === undefined) return;
  const unit = HIGH / m.H;
  a.group.updateMatrixWorld(true);
  const at = new T.Vector3();
  for (const { of, root, lay } of a.reaches) {
    of.rest.visible = false;
    const k = of.rest.matrixWorld.getMaxScaleOnAxis();
    const rest = of.line().map((p) => at.set(...p).applyMatrix4(of.rest.matrixWorld).toArray());
    const line = limbLine(rest.map(([x, y, z]) => ({ x: x! / unit + m.W / 2, y: m.H / 2 - y! / unit, z: z! / unit })), out, of.side ?? 0);
    lay(line.map((p) => new T.Vector3((p.x - m.W / 2) * unit, (m.H / 2 - p.y) * unit, p.z * unit)), k, 1 + (of.broad - 1) * Math.min(1, out.tip / 240) * Math.min(1.25, Math.max(0.6, out.wide / 24)));
    root.matrixAutoUpdate = root.matrixWorldAutoUpdate = false;
    root.matrixWorld.identity();
  }
}

const NAMED: readonly string[] = ["lap", "lamp0", "lamp1", ...Array.from({ length: 6 }, (_, i) => `held${i}`), ...Array.from({ length: 8 }, (_, i) => [`elbow${i}`, `wrist${i}`, `root${i}`]).flat()];

/** The last hunt's glass, for the next. */
let left: Glass | null = null;
/** Every animal has the skin and the ink round it that Maren has, so one of her keeps the glass's programs, and a sore the sores'. */
function castGlass(act: Act): Glass {
  const had = left;
  left = null;
  if (had !== null && isWhole(had)) return had;
  const on = glass({ alpha: true, powerPreference: "high-performance" });
  on.renderer.autoClear = false;
  on.renderer.setClearColor(0x000000, 0);
  const { root } = makeCast("maren", act);
  root.add(soreOf([]));
  on.renderer.compile(root, new T.OrthographicCamera());
  return on;
}
function leave(on: Glass): void {
  if (left !== null || !isWhole(on)) return discard(on);
  putBy(on);
  left = on;
}
/** Makes, before the first hunt, what its animals are drawn on and with. `large`: with the room for a picture that the last hunt had. */
export function readyCast(act: Act, large: boolean): void {
  leave(castGlass(act));
  if (large && left !== null) widen(left);
}
/** And once the chip has had the time for it, the last of it. */
export const learnCast = (): boolean => left === null || learnt(left);

/** Who is sure to be in the next hunt, made before it. */
const early = new Map<string, Made>();
const earlyKey = (art: string, act: Act, torn: boolean): string => `${art} ${act} ${torn}`;
/** Of those made for a hunt that was not gone into, the ones the next has no use for. */
export function readyFor(arts: readonly string[], act: Act, torn: boolean): void {
  const keys = arts.map((art) => earlyKey(art, act, torn));
  for (const [key, a] of early) if (!keys.includes(key)) {
    undo(a);
    early.delete(key);
  }
}
/** Makes one of the next hunt's and draws it once, off the page: only with the first picture of a thing does the chip take its shape and make all of what it draws it with. Regression (2026-12-23): a boss's shadow stood still as it came in. */
export function readyOne(art: string, act: Act, torn: boolean): void {
  const key = earlyKey(art, act, torn);
  if (left === null || early.has(key)) return;
  const a = grown(art, act, torn);
  early.set(key, a);
  a.model.hold({ t: 0, breath: 0, strike: 0, coil: 0, recoil: 0, sink: 0, leave: 0, held: 0 }, 1, 0);
  const camera = new T.OrthographicCamera(-HIGH / 2, HIGH / 2, HIGH / 2, -HIGH / 2, 0.01, 50);
  camera.position.z = 10;
  left.renderer.render(a.group, camera);
}

export function cast3d(act: Act, torn: boolean): Cast & { readonly canvas: HTMLCanvasElement } {
  const on = castGlass(act);
  learn(on);
  const { canvas, renderer } = on;
  const camera = new T.OrthographicCamera(-1, 1, HIGH / 2, -HIGH / 2, 0.01, 50);
  camera.position.z = 10;
  const made = new Map<string, Made>();
  const marks = new Map<string, Pt>();
  let W = 0;
  let H = 0;
  let tip: Tip | null = null;
  let last: Measure | null = null;
  const sores = new Map<readonly Dot[], T.Mesh>();
  const at = new T.Vector3();
  const ray = new T.Raycaster(new T.Vector3(), new T.Vector3());
  /** What of an animal is seen at a place of the view: a mirrored one shows its far side to a ray, so it is asked from both. */
  const seenAt = (a: Made, x: number, y: number): T.Intersection | undefined => {
    for (const z of [1, -1]) {
      ray.ray.origin.set(x, y, 9 * z);
      ray.ray.direction.set(0, 0, -z);
      const hit = ray.intersectObjects([...a.skin], false)[0];
      if (hit !== undefined) return hit;
    }
    return undefined;
  };
  return {
    canvas,
    tip: () => tip,
    marks: () => marks,
    fore: foremost,
    spot(id, p, r, taken) {
      const a = made.get(id);
      const m = last;
      if (a === undefined || m === null) return null;
      const unit = HIGH / m.H;
      const view = (x: number, y: number): readonly [number, number] => [(x - m.W / 2) * unit, (m.H / 2 - y) * unit];
      a.group.updateMatrixWorld(true);
      const wide = new T.Box3().setFromObject(a.group).getSize(at).x / unit;
      let best: { readonly cost: number; readonly x: number; readonly y: number } | null = null;
      // Along the way it went, then beside that way, a little further each time.
      for (let side = 0; side < 7; side++) for (const way of side === 0 ? [0] : [-1, 1]) for (let on = -r; on < wide; on += r * 0.5) {
        const off = side * way * r * 0.8;
        const cost = Math.max(0, on) + 1.6 * Math.abs(off);
        if (best !== null && cost >= best.cost) break;
        const [x, y] = [p.x + p.dx * on - p.dy * off, p.y + p.dy * on + p.dx * off];
        if (taken.some((q) => Math.hypot(q.x - x, q.y - y) < r * 1.7) || seenAt(a, ...view(x, y)) === undefined) continue;
        // On the end of an arm there is no room for it.
        const room = [[0.7, 0], [-0.5, 0], [0, 0.6], [0, -0.6]].filter(([u, v]) => seenAt(a, ...view(x + r * (p.dx * u! - p.dy * v!), y + r * (p.dy * u! + p.dx * v!))) !== undefined).length;
        if (room > 2) best = { cost, x, y };
      }
      const hit = best === null ? undefined : seenAt(a, ...view(best.x, best.y));
      if (best === null || hit === undefined) return null;
      const part = hit.object;
      const skin = part.parent;
      const corner = hit.face?.a ?? 0;
      const here = part.worldToLocal(hit.point.clone());
      const ahead = part.worldToLocal(hit.point.clone().add(at.set(p.dx, -p.dy, 0).multiplyScalar(20 * unit)));
      return () => {
        const q = part.localToWorld(at.copy(here));
        const [x, y] = [q.x, q.y];
        const to = part.localToWorld(at.copy(ahead));
        return { x: x / unit + m.W / 2, y: m.H / 2 - y / unit, rot: Math.atan2(y - to.y, to.x - x), colour: skin instanceof Joint ? skin.colourAt(corner) : 1 };
      };
    },
    box(id) {
      const a = made.get(id);
      const m = last;
      if (a === undefined || m === null) return null;
      a.group.updateMatrixWorld(true);
      const unit = HIGH / m.H;
      const q = { l: Infinity, t: Infinity, r: -Infinity, b: -Infinity };
      for (const node of a.skin) {
        const from = node.geometry.getAttribute("position");
        for (let i = 0; i < from.count; i += 3) {
          at.fromBufferAttribute(from, i).applyMatrix4(node.matrixWorld);
          const [x, y] = [at.x / unit + m.W / 2, m.H / 2 - at.y / unit];
          Object.assign(q, { l: Math.min(q.l, x), r: Math.max(q.r, x), t: Math.min(q.t, y), b: Math.max(q.b, y) });
        }
      }
      return q.r > q.l ? q : null;
    },
    slice(id, u) {
      const a = made.get(id);
      const m = last;
      if (a === undefined || m === null) return null;
      a.group.updateMatrixWorld(true);
      const unit = HIGH / m.H;
      const pts: Pt[] = [];
      for (const node of a.skin) {
        const from = node.geometry.getAttribute("position");
        for (let i = 0; i < from.count; i += 3) {
          at.fromBufferAttribute(from, i).applyMatrix4(node.matrixWorld);
          const p = { x: at.x / unit + m.W / 2, y: m.H / 2 - at.y / unit };
          if (p.y > 6 && p.y < m.H - 6) pts.push(p);
        }
      }
      if (pts.length === 0) return null;
      const [l, r] = pts.reduce(([x0, x1], q) => [Math.min(x0, q.x), Math.max(x1, q.x)], [Infinity, -Infinity]);
      const x = a.group.scale.x * a.flip > 0 ? lerp(r, l, u) : lerp(l, r, u);
      const near = pts.filter((q) => Math.abs(q.x - x) < Math.max(4, (r - l) * 0.05));
      if (near.length === 0) return null;
      // The one in the middle: what floats off it does not count for more than there is of it.
      const ys = near.map((q) => q.y).sort((p, q) => p - q);
      return { x, y: ys[ys.length >> 1]!, foot: ys.at(-1)! };
    },
    size(w, h, ratio) {
      const nw = Math.max(1, Math.round(w * ratio));
      const nh = Math.max(1, Math.round(h * ratio));
      if (nw === W && nh === H) return;
      W = nw;
      H = nh;
      sized(on, W, H);
      camera.right = ((HIGH / 2) * W) / H;
      camera.left = -camera.right;
      camera.updateProjectionMatrix();
    },
    draw(list, m) {
      const seen = new Set(list.map((x) => x.id));
      for (const [id, x] of made) if (!seen.has(id)) {
        undo(x);
        made.delete(id);
      }
      const seenOn = new Set(list.flatMap((x) => (x.sores ?? []).map((q) => q.look)));
      for (const [look, sore] of sores) if (!seenOn.has(look)) {
        release(sore);
        sores.delete(look);
      }
      renderer.clear();
      last = m;
      tip = null;
      marks.clear();
      const unit = HIGH / m.H;
      const onStage = (v: T.Vector3): Pt => ({ x: v.x / unit + m.W / 2, y: m.H / 2 - v.y / unit });
      for (const x of list) {
        let a = made.get(x.id);
        if (a !== undefined && a.art !== x.art) {
          undo(a);
          a = undefined;
        }
        if (a === undefined) {
          a = early.get(earlyKey(x.art, act, torn)) ?? grown(x.art, act, torn);
          early.delete(earlyKey(x.art, act, torn));
          made.set(x.id, a);
        }
        if (x.part !== undefined) {
          for (const [mesh, part] of a.parts) mesh.visible = part === x.part || (x.part === "front" && part === "teeth");
          a.model.hold(x.motion, x.light, x.pale, x.glass, x.dark, x.shape);
          renderer.clearDepth();
          renderer.render(a.group, camera);
          for (const [mesh] of a.parts) mesh.visible = true;
          continue;
        }
        const k = x.h * unit;
        // The model faces as its key says; turning about, it comes round toward the eye, head first (it stands a little
        // toward the eye already, so it needs less than the quarter turn).
        a.group.position.set((x.x - m.W / 2) * unit, (m.H / 2 - x.y) * unit, 0);
        const host = x.within === undefined ? undefined : made.get(x.within.of);
        if (host?.maw != null) {
          host.maw.getWorldPosition(at);
          a.group.position.set(at.x + x.within!.x * unit, at.y - x.within!.y * unit, 0);
        }
        // Rolling over it shows its back, round as it is, and comes up mirrored: the far side of it is never drawn.
        const over = x.roll > 0.5;
        const way = x.f < 0 ? -1 : 1;
        a.group.scale.set(k * way * a.flip, over ? -k : k, k);
        a.group.rotation.set(Math.PI * (over ? x.roll - 1 : x.roll), -way * 0.74 * Math.acos(Math.min(1, Math.abs(x.f))), -x.rot);
        a.model.hold(x.motion, x.light, x.pale, x.glass, x.dark, x.shape);
        if (x.apart !== undefined) {
          const { k: far, long, up, flat } = x.apart;
          a.group.updateMatrixWorld(true);
          a.model.parts((i, n, x, y) => {
            const q = partAt(i, n, far, long, up, { x: x / unit, y: -y / unit }, flat);
            return { x: q.x * unit, y: -q.y * unit, rot: q.rot, light: q.light };
          });
        }
        if (x.limb !== undefined || a.out) reachOut(a, x.limb, m);
        // One far below the signs, as nearly all of the kin are, needs no look.
        if (x.under !== undefined && x.y - 1.5 * x.h < x.under.y) {
          a.group.updateMatrixWorld(true);
          const over = overRoof(a, (x.under.x - m.W / 2) * unit, (m.H / 2 - x.under.y) * unit, x.under.face);
          a.group.position.y -= over;
          if (over > 0 && x.limb !== undefined) reachOut(a, x.limb, m);
        }
        if (x.eye === true && a.eye !== null) {
          a.group.updateMatrixWorld(true);
          marks.set(eyeMark(x.id), onStage(a.eye.getWorldPosition(at)));
        }
        if (a.maw !== null) {
          a.group.updateMatrixWorld(true);
          marks.set("maw", onStage(a.maw.getWorldPosition(at)));
        }
        if (a.named.length > 0) {
          a.group.updateMatrixWorld(true);
          for (const node of a.named) marks.set(node.name, onStage(node.getWorldPosition(at)));
        }
        if (x.aims !== undefined && a.arms.length > 0) {
          a.group.updateMatrixWorld(true);
          x.aims.forEach((to, i) => {
            const arm = a!.arms[i];
            if (arm === undefined || to.way <= 0) return;
            arm.parent!.worldToLocal(at.set((to.x - m.W / 2) * unit, (m.H / 2 - to.y) * unit, arm.getWorldPosition(new T.Vector3()).z)).sub(arm.position);
            (arm.userData["aim"] as Aim)(at.x, at.y, to.way);
            arm.updateMatrixWorld(true);
            marks.set(arm.name, onStage(arm.children.at(-1)!.localToWorld(at.set(0, 0, 0))));
          });
        }
        if (a.tip !== null) {
          a.group.updateMatrixWorld(true);
          a.tip.getWorldPosition(at);
          const { x: tx, y: ty } = at;
          tip = { x: tx / unit + m.W / 2, y: m.H / 2 - ty / unit, r: (Number(a.tip.userData["r"] ?? 0) * Math.abs(a.tip.getWorldScale(at).y)) / unit };
        }
        // Each over the one before it, whole: no fin of one runs through another.
        renderer.clearDepth();
        renderer.render(a.group, camera);
        for (const q of x.sores ?? []) {
          let sore = sores.get(q.look);
          if (sore === undefined) sores.set(q.look, (sore = soreOf(q.look)));
          // It goes with her colour: on an arm that has gone white it looked like one more sucker, a large dark one (2026-12-23).
          const p = q.on();
          sore.position.set((p.x - m.W / 2) * unit, (m.H / 2 - p.y) * unit, 0);
          sore.rotation.z = -p.rot;
          sore.scale.set(unit, -unit, 1);
          (sore.material as T.ShaderMaterial).uniforms["alpha"]!.value = q.alpha * (p.colour ?? 1);
          renderer.render(sore, camera);
        }
      }
    },
    destroy() {
      leave(on);
      for (const x of made.values()) undo(x);
      for (const x of sores.values()) release(x);
      made.clear();
    },
  };
}

// ---- flat drawings -------------------------------------------------------------------------------------------------------

type Sheet = { readonly img: HTMLImageElement; readonly w: number; readonly h: number; ready: boolean };
const sheets = new Map<string, Sheet>();
let landed: () => void = () => {};
/** Told when a flat drawing has loaded, so a page at rest is drawn again with it. */
export const onSheet = (fn: () => void): void => void (landed = fn);

/** An animal's flat drawing, or its shape alone in one ink, as a picture made once. */
function sheet(art: string, act: Act, ink: string | undefined): Sheet | null {
  const subject = subjectOf(art);
  if (subject === null) return null;
  const key = `${subject.id}/${act}/${ink ?? ""}`;
  let s = sheets.get(key);
  if (s === undefined) {
    const d = profile(subject.id, act, true);
    const h = 220;
    const w = Math.ceil((h * d.w) / d.h);
    const img = new Image();
    s = { img, w, h, ready: false };
    const at = s;
    img.onload = () => {
      at.ready = true;
      landed();
    };
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg({ w, h }, w, h, portrait(subject.id, act, w / 2, h / 2, w, h, false, 0, ink, true), "xMidYMid meet"))}`;
    sheets.set(key, s);
  }
  return s.ready ? s : null;
}

/** Whether an animal's flat drawing, or its shape in one ink, has come; asked for the first time, it sets out. */
export const flatIsHere = (art: string, act: Act, ink?: string): boolean => sheet(art, act, ink) !== null;

/** An animal's flat drawing at a place, in the pen's own units. */
export function drawFlat(g: CanvasRenderingContext2D, x: Pick<Figure, "art" | "x" | "y" | "h" | "rot" | "f" | "roll">, act: Act, alpha: number, ink?: string): void {
  const s = sheet(x.art, act, ink);
  if (s === null || alpha < 0.02) return;
  const w = (x.h * s.w) / s.h;
  g.save();
  g.globalAlpha *= alpha;
  g.translate(x.x, x.y);
  g.rotate(x.rot);
  g.scale(x.f, Math.cos(Math.PI * x.roll));
  g.drawImage(s.img, -w / 2, -x.h / 2, w, x.h);
  g.restore();
}

export function castFlat(canvas: HTMLCanvasElement, act: Act): Cast {
  const g = canvas.getContext("2d");
  return {
    tip: () => null,
    marks: () => new Map(),
    fore: () => FORE,
    spot: () => null,
    slice: () => null,
    box: () => null,
    size(w, h, ratio) {
      const W = Math.max(1, Math.round(w * ratio));
      const H = Math.max(1, Math.round(h * ratio));
      if (canvas.width !== W) canvas.width = W;
      if (canvas.height !== H) canvas.height = H;
    },
    draw(list, m) {
      if (g === null) return;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, canvas.width, canvas.height);
      const k = canvas.height / m.H;
      g.setTransform(k, 0, 0, k, 0, 0);
      for (const y of list) {
        if (y.part !== undefined) continue;
        const host = y.within === undefined ? undefined : list.find((q) => q.id === y.within!.of);
        const x = host === undefined ? y : { ...y, x: host.x - host.h * 0.36 + y.within!.x, y: host.y + host.h * 0.06 + y.within!.y };
        drawFlat(g, x, act, 1 - 0.62 * (x.glass ?? 0) * (1 - (x.dark ?? 0)));
        if ((x.dark ?? 0) > 0.05) drawFlat(g, x, act, 0.8 * x.dark!, WATER.gloom);
        if (x.pale > 0.05) drawFlat(g, x, act, 0.6 * x.pale, WATER.pale);
        if ((x.shape ?? 0) > 0.05) drawFlat(g, x, act, x.shape!, WATER.shape);
        if (x.light < 0.95) drawFlat(g, x, act, (1 - x.light) * 0.8, WATER.shaded);
        // No rig here to put out an arm of its own: the painted one goes down the same line.
        if (x.limb !== undefined && x.limb !== null) tentacle(g, limbLine([{ x: x.x + x.f * x.h * 0.1, y: x.y, z: 0 }, { x: x.x + x.f * x.h * 0.3, y: x.y + x.h * 0.2, z: 0 }], x.limb), 0.9 * x.limb.wide, 0.4 * x.limb.wide, armOf(x.art), 1, 0, false, 0.3 * x.limb.wide);
      }
    },
    destroy() {},
  };
}
