// The living ship. Give her a list of parts and she grows them: a field of soft forms (plan.ts, body.ts, kinds.ts) becomes a smooth skin in workers
// (field.ts, mesh.ts, worker.ts), block by block, so that a new part costs only the blocks it touches; look.ts gives the skin its light.
import * as THREE from 'three';
import type { Block, Placed, Plan } from './plan.ts';
import { another, blocks, isWay, lifted, paintOf, plan, stepOf, toneOf } from './plan.ts';
import { MODELS } from './kinds.ts';
import type { Patch } from './mesh.ts';
import { yard } from './yard.ts';
import type { Soup, V3 } from './sculpt.ts';
import { clamp, rng } from './sculpt.ts';
import { ARMS, WOUNDS, WOUND_PHI, lipOf } from './body.ts';
import { grains, grinding, noTiles, tiles } from './grain.ts';
import { cardFree } from './card.ts';
import { inSlices } from './slices.ts';
import { answered, nextFrame } from './waits.ts';
import { crateShape, dishes, drops, letters, looks } from './look.ts';
import type { Looks, Shared } from './look.ts';
import type { Origin, Part } from './part.ts';
import { STEPS } from './pace.ts';
import { pace } from './watch.ts';
import type { Dead } from './dead.ts';
import { drifts } from './dead.ts';
import type { Sway } from './struck.ts';
import { DENTS, Struck, gives, hop } from './struck.ts';
export type { Origin, Part } from './part.ts';
export type View = {
  from?: 'side' | 'bow' | 'stern' | 'above' | 'close'; part?: string; zoom?: number; x?: number; y?: number; turn?: number;
  /** From close by: the most pixels of the page one length of hers may take. Nearer than that her skin is seen to be made of small flats. */
  most?: number;
};
export type Ship = {
  set(parts: Part[]): Promise<void>;
  view(v: View): void;
  act(part: string, what: 'fire' | 'reach' | 'bite' | 'flinch' | 'glow', to?: { x: number; y: number }): Promise<void>;
  /** `harm`: the blood it costs her. `room`: seconds until she has to lie level again. */
  hit(at: { part?: string; x?: number; y?: number }, harm: number, room?: number): void;
  /** She dies, and how far it has come with her; null: she lives. */
  dies(how: Dead | null): void;
  /** The turn is over: if she still swings from a blow she comes home at once. */
  lies(): void;
  /** `level`: where it is when no blow has moved her. */
  place(part: string, level?: boolean): { x: number; y: number; r: number };
  /** Her underside where the canvas is `x` pixels from its left: the lowest point of her body there, without fins, arms and parts, and the way out of her
   *  (a unit, as the canvas has it: 0, 1 is straight down). It goes with her as she moves. null where she has no body, or is not built yet.
   *  `tone`: how dark and wet her skin is now, 0 as she set out, 1 at the worst (`tone` in look.ts). */
  under(x: number): { x: number; y: number; nx: number; ny: number; tone: number } | null;
  /** The colour a container is painted, as CSS has it; null for what is none, or is not built yet. */
  paint(part: string): string | null;
  pick(x: number, y: number): string | null;
  still(parts: Part[], v: object, w: number, h: number): Promise<string>;
  /** A wound at one of the five ribs (0 by the bow .. 4), 0 shut .. 1 wide open. `place('rib:2')` says where it is. */
  wound(rib: number, size: number): void;
  /** Her hanging arms, and the parts that are arms, fold up into her (false), or come down again. Her great arm folds with them, and comes out while it is lit. */
  arms(shown: boolean): void;
  /** Her hanging arms hold things: arm `arm` (the part `arm:0`, `arm:1` ..) stretches until its hand closes at x, y of the canvas, and stays there
   *  whatever the view does. The arms not named hang; `reach([])` lets all of them go. Only a pose: nothing is rebuilt. */
  reach(holds: readonly { arm: number; x: number; y: number }[]): void;
  /** She beats her tail once. A beat that is under way is not cut. */
  beat(): void;
  /** A hand has this container: so far out of its rack (0 to 1), and rolled so far about its long axis, in turns. */
  handle(box: string, out: number, roll: number): void;
  /** She opens her mouth so far, 0 shut to 1. */
  gape(to: number): void;
  dispose(): void;
  /** for the bench */
  readonly facts: { triangles: number; build: number; blocks: number; rebuilt: number; frame: number; crates: number };
  wire(on: boolean): void;
  /** how long a part has been growing: 0 not there, 1 its own shape, 2.2 healed */
  age(part: string, q: number): void;
  draw(): void;
};
export type Options = {
  quality?: 'low' | 'high';
  still?: boolean;
  seed?: number;
  /** she has only the containers and arms the list names. Else, when it names none, she is drawn with some of her own. */
  bare?: boolean;
};
export const KINDS: Record<string, { origin: Origin; about: string }> = Object.fromEntries(Object.entries(MODELS).map(([k, m]) => [k, { origin: m.origin, about: m.about }]));

const MOST = 256, HEALED = 2.2, OUT: V3 = [0, 0, 1], ALONG = new THREE.Vector3(1, 0, 0), UPWARD = new THREE.Vector3(0, 1, 0), NOWHERE = new THREE.Vector3(), NO_HOPS = [0, 0, 0, 0] as const;
/** what hangs under her from the start: it folds away with her own arms, and is seen while it is pointed at */
const REACH: ReadonlySet<string> = new Set(['greatArm', 'palm']);
/** the kinds that hang and have hands: they fold away with her own arms */
const armed = (p: Part) => p.id.startsWith('arm:') || ((p.kind === 'arm' || p.kind === 'tendril') && p.what === undefined);

/** A beat of her tail is over by then, in seconds; its shape is that of look.ts. */
const BEAT = 2.4;
/** How far her jaw goes down when her mouth is all open, in radians. */
const GAPE = 0.3;
const swell = (t: number, a: number, b: number): number => (t <= a || t >= b ? 0 : 0.5 - 0.5 * Math.cos((2 * Math.PI * (t - a)) / (b - a)));
const stroke = (t: number): number => swell(t, 0.32, 1.1) - 0.3 * swell(t, 0, 0.55) - 0.26 * swell(t, 0.86, 1.75);

type Kept = Map<number, { mark: number; patch: Patch | null }>;

// ---- one built ship: her skin, her membranes, her crates
type Hull = { plan: Plan; skin: THREE.BufferGeometry; group: THREE.Group; shade: THREE.Group; triangles: number; dispose(): void };

function attrs(g: THREE.BufferGeometry, pos: Float32Array, nor: Int16Array, q: Float32Array, mat: Uint8Array, bake: Uint8Array, anim: Uint8Array, idx: Uint32Array): void {
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); { const N = new THREE.InterleavedBuffer(nor, 4); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(N, 3, 0, true)); g.setAttribute('made', new THREE.InterleavedBufferAttribute(N, 1, 3, true)); } g.setAttribute('q', new THREE.BufferAttribute(q, 3));
  g.setAttribute('mat', new THREE.BufferAttribute(mat, 4, true)); g.setAttribute('bake', new THREE.BufferAttribute(bake, 4, true)); g.setAttribute('anim', new THREE.BufferAttribute(anim, 4, true));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
}
function join(patches: readonly Patch[], soup: Soup): { g: THREE.BufferGeometry; tris: number } {
  let n = soup.n, m = soup.idx.length;
  for (const p of patches) { n += p.n; m += p.m; }
  const pos = new Float32Array(n * 3), nor = new Int16Array(n * 4), q = new Float32Array(n * 3), mat = new Uint8Array(n * 4), bake = new Uint8Array(n * 4), anim = new Uint8Array(n * 4), idx = new Uint32Array(m);
  let v = 0, i = 0;
  for (const p of patches) {
    pos.set(p.pos, v * 3); nor.set(p.nor, v * 4); q.set(p.q, v * 3); mat.set(p.mat, v * 4); bake.set(p.bake, v * 4); anim.set(p.anim, v * 4);
    for (let k = 0; k < p.m; k++) idx[i + k] = p.idx[k]! + v;
    v += p.n; i += p.m;
  }
  const b = (a: number) => Math.max(0, Math.min(255, Math.round(a * 255)));
  pos.set(soup.pos, v * 3); q.set(soup.q, v * 3);
  for (let k = 0; k < soup.n; k++) {
    for (let c = 0; c < 3; c++) nor[(v + k) * 4 + c] = soup.nor[k * 3 + c]! * 32767; nor[(v + k) * 4 + 3] = soup.made[k] === 1 ? 32767 : 0;
    for (let c = 0; c < 4; c++) { mat[(v + k) * 4 + c] = b(soup.mat[k * 4 + c]!); bake[(v + k) * 4 + c] = b(soup.bake[k * 4 + c]!); anim[(v + k) * 4 + c] = c === 3 ? soup.anim[k * 4 + c]! : b(soup.anim[k * 4 + c]!); }
  }
  for (let k = 0; k < soup.idx.length; k++) idx[i + k] = soup.idx[k]! + v;
  const g = new THREE.BufferGeometry();
  attrs(g, pos, nor, q, mat, bake, anim, idx);
  return { g, tris: m / 3 };
}

/** A canvas that the graphics card already has a hold of, for the next one of her. */
let spare: HTMLCanvasElement | null = null;
/** Makes what can be made of her before she is asked for, piece by piece. */
export async function prepare(): Promise<void> {
  await inSlices(grinding());
  await cardFree();
  if (spare !== null) return;
  // Asked for as three asks for it: it takes what is there.
  const canvas = document.createElement('canvas');
  if (canvas.getContext('webgl2', { alpha: true, depth: true, stencil: false, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: false }) !== null) spare = canvas;
}

export function createShip(host: HTMLElement | HTMLCanvasElement, opts: Options = {}): Ship {
  const own = !(host instanceof HTMLCanvasElement), canvas = own ? (spare ?? document.createElement('canvas')) : host;
  if (own) spare = null;
  if (own) { canvas.style.cssText = 'display:block;width:100%;height:100%'; host.appendChild(canvas); }
  const high = (opts.quality ?? 'high') === 'high', seed = opts.seed ?? 1, H = high ? 0.055 : 0.078;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0, 0); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
  renderer.info.autoReset = false;
  yard.users++;
  pace.start();

  const SH = high ? 2048 : 1024;
  const shadow = new THREE.WebGLRenderTarget(SH, SH, { depthTexture: new THREE.DepthTexture(SH, SH, THREE.UnsignedIntType), minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const table = () => { const t = new THREE.DataTexture(new Float32Array(MOST * 6 * 4), MOST, 6, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t; };
  const states = table(), G = grains();
  const blank = noTiles();
  const common: Shared = {
    time: { value: 0 }, tone: { value: 0 }, painted: { value: blank }, breathe: { value: 1 }, states: { value: states }, blow: { value: new THREE.Vector4() }, blowT: { value: 99 }, beatT: { value: 99 }, dents: { value: Array.from({ length: DENTS }, () => new THREE.Vector4()) }, jaw: { value: new THREE.Vector4() }, lips8: { value: Array.from({ length: 8 }, () => new THREE.Vector2()) }, hops: { value: new THREE.Vector4() }, hopsAt: { value: 0 }, spot: { value: 0 }, alone: { value: new THREE.Vector4(0, 0, 0, 0) }, aloneOut: { value: new THREE.Vector3(0, 0, 1) }, aloneEnds: { value: new THREE.Vector4() },
    keyDir: { value: new THREE.Vector3(0, 1, 0) }, rimDir: { value: new THREE.Vector3(0, 0, -1) }, eye: { value: new THREE.Vector3(0, 0, 1) }, up: { value: new THREE.Vector3(0, 1, 0) },
    shadowMap: { value: shadow.depthTexture }, shadowMat: { value: new THREE.Matrix4() }, shadowOn: { value: 1 }, reads: { value: 14 }, grain: { value: 1 }, pores: { value: G.pores }, cords: { value: G.cords }, cloud: { value: G.cloud }, letters: { value: letters() },
  };
  const shape = crateShape();
  const facts = { triangles: 0, build: 0, blocks: 0, rebuilt: 0, frame: 0, crates: 0 };

  // ---- wounds: one at each of five ribs, on both sides of her
  const open = [0, 0, 0, 0, 0], wounds = WOUNDS.map(() => new THREE.Vector4());
  common['wounds'] = { value: wounds };
  const outs = WOUNDS.map(() => new THREE.Vector3(0, 0, 1)), skinHigh = new THREE.DataTexture(new Float32Array(17 * 170 * 4), 17, 170, THREE.RGBAFormat, THREE.FloatType);
  common['woundOut'] = { value: outs }; common['sites'] = { value: skinHigh };
  // she is not held up for the painted surfaces, but a still is
  const painted = tiles().then((t) => { if (gone) t.dispose(); else { common['painted']!.value = t; dirty = true; } }, (e: unknown) => console.warn('her painted surfaces did not come', e));
  const look: Looks = looks(common);
  const dishShape = dishes(), dropShape = drops(rng('drops')), sore = new THREE.Group();
  for (const [g, m] of [[dishShape, look.hole], [dropShape, look.drop]] as const) { const o = new THREE.Mesh(g, m); o.frustumCulled = false; sore.add(o); }
  /** Where the five are on this hull, and how high her skin stands round each: the hollow of a wound is let into it. */
  function sites(h: Hull): void {
    const N = 17, W = 0.8, d = skinHigh.image.data as Float32Array, top = new Float32Array(N * N * 10).fill(-9), pos = h.skin.getAttribute('position').array as Float32Array, anim = h.skin.getAttribute('anim').array as Uint8Array;
    const X: THREE.Vector3[] = [], T: THREE.Vector3[] = [];
    WOUNDS.forEach((x, i) => {
      const p = h.plan.body.at(x, WOUND_PHI, 1.03), n = h.plan.body.frame(x, WOUND_PHI, 1).n;
      wounds[i]!.set(p[0], p[1], p[2], wounds[i]!.w); outs[i]!.set(...n).normalize();
      X.push(new THREE.Vector3(1, 0, 0).addScaledVector(outs[i]!, -outs[i]!.x).normalize()); T.push(new THREE.Vector3().crossVectors(outs[i]!, X[i]!));
    });
    for (let v = 0; v < pos.length / 3; v++) {
      if (anim[v * 4 + 3]! > 0 && anim[v * 4 + 1]! > 150) continue;
      const x = pos[v * 3]!, y = pos[v * 3 + 1]!, z = pos[v * 3 + 2]!, side = z < 0 ? 5 : 0;
      for (let i = 0; i < 5; i++) {
        const w = wounds[i]!, dx = x - w.x; if (dx > 1 || dx < -1) continue;
        const dy = y - w.y, dz = Math.abs(z) - w.z, a = outs[i]!, up = dx * a.x + dy * a.y + dz * a.z; if (up < -0.42 || up > 0.42) continue;
        const u = Math.round(((dx * X[i]!.x + dy * X[i]!.y + dz * X[i]!.z + W) / (2 * W)) * 16), t = Math.round(((dx * T[i]!.x + dy * T[i]!.y + dz * T[i]!.z + W) / (2 * W)) * 16);
        if (u < 0 || t < 0 || u >= N || t >= N) continue;
        const o = ((i + side) * N + t) * N + u; if (up > top[o]!) top[o] = up;
      }
    }
    // cells no vertex fell in take the mean of their neighbours
    for (let i = 0; i < 10; i++) for (let pass = 0; pass < 20; pass++) {
      let left = 0; const was = top.slice(i * N * N, (i + 1) * N * N);
      for (let t = 0; t < N; t++) for (let u = 0; u < N; u++) { if (was[t * N + u]! > -9) continue; let s = 0, n = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) { const q = u + a, r = t + b; if (q < 0 || r < 0 || q >= N || r >= N) continue; const k = was[r * N + q]!; if (k > -9) { s += k; n++; } } if (n > 0) top[(i * N + t) * N + u] = s / n; else left++; }
      if (left === 0) break;
    }
    for (let i = 0; i < 10; i++) for (let t = 0; t < N; t++) for (let u = 0; u < N; u++) {
      let s = 0, n = 0; for (let b = Math.max(0, t - 1); b <= Math.min(N - 1, t + 1); b++) for (let a = Math.max(0, u - 1); a <= Math.min(N - 1, u + 1); a++) { s += Math.max(-0.42, top[(i * N + b) * N + a]!); n++; }
      d[((i * N + t) * N + u) * 4] = s / n;
    }
    skinHigh.needsUpdate = true;
  }

  // ---- building
  const memory = new Map<string, readonly [number, number]>();
  const cache: Kept = new Map();
  async function build(parts: readonly Part[], keep: Kept, mem: Map<string, readonly [number, number]>, bare: boolean, step?: number): Promise<Hull> {
    const t0 = performance.now(), P = plan(parts, seed, mem, bare, step), h = H * (1 + 0.17 * P.g), B = blocks(P, h), ask: Block[] = [];
    for (const b of B.values()) if (keep.get(b.key)?.mark !== b.mark) ask.push(b);
    const got = await yard.run(P, ask, h);
    for (const b of ask) keep.set(b.key, { mark: b.mark, patch: got.get(b.key) ?? null });
    // which chain of forms a patch belongs to can change its parts' numbers: parts keep theirs by their place in the list
    for (const k of [...keep.keys()]) if (!B.has(k)) keep.delete(k);
    const patches: Patch[] = [];
    for (const k of B.keys()) { const p = keep.get(k)?.patch; if (p) patches.push(p); }
    const group = new THREE.Group(), shade = new THREE.Group();
    const { g, tris } = join(patches, P.sculpt.threads), sheet = join([], P.sculpt.sheets);
    const add = (geo: THREE.BufferGeometry, mat: THREE.Material, depth: THREE.Material, order: number) => { const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = order; group.add(m); const d = new THREE.Mesh(geo, depth); d.frustumCulled = false; shade.add(d); };
    add(g, look.flesh, look.fleshDepth, 0);
    if (sheet.tris > 0) add(sheet.g, look.sheet, look.fleshDepth, 2);
    let triangles = tris + sheet.tris, crateGeo: THREE.InstancedBufferGeometry | null = null;
    if (P.crates.length > 0) {
      const n = P.crates.length;
      crateGeo = new THREE.InstancedBufferGeometry(); crateGeo.index = shape.index; for (const k of Object.keys(shape.attributes)) crateGeo.setAttribute(k, shape.attributes[k]!);
      const tint = new Float32Array(n * 3), tag = new Float32Array(n * 4), col = new THREE.Color();
      const a = new THREE.InstancedMesh(crateGeo, look.crate, n), d = new THREE.InstancedMesh(crateGeo, look.crateDepth, n), M = new THREE.Matrix4();
      P.crates.forEach((c, i) => {
        const z: V3 = [c.x[1] * c.y[2] - c.x[2] * c.y[1], c.x[2] * c.y[0] - c.x[0] * c.y[2], c.x[0] * c.y[1] - c.x[1] * c.y[0]];
        M.set(c.x[0] * c.a, c.y[0] * c.b, z[0] * c.d, c.c[0], c.x[1] * c.a, c.y[1] * c.b, z[1] * c.d, c.c[1], c.x[2] * c.a, c.y[2] * c.b, z[2] * c.d, c.c[2], 0, 0, 0, 1);
        a.setMatrixAt(i, M); d.setMatrixAt(i, M);
        col.set(paintOf(c)); tint.set([col.r, col.g, col.b], i * 3); tag.set([0, c.part, c.seed, (c.seed * 7.31) % 1], i * 4);
      });
      crateGeo.setAttribute('tint', new THREE.InstancedBufferAttribute(tint, 3)); crateGeo.setAttribute('tag', new THREE.InstancedBufferAttribute(tag, 4));
      a.frustumCulled = d.frustumCulled = false; a.renderOrder = 1; group.add(a); shade.add(d);
      triangles += n * (shape.index!.count / 3);
    }
    if (keep === cache) { facts.triangles = Math.round(triangles); facts.build = performance.now() - t0; facts.blocks = patches.length; facts.rebuilt = ask.length; facts.crates = P.crates.length; }
    return { plan: P, skin: g, group, shade, triangles, dispose() { g.dispose(); sheet.g.dispose(); for (const o of [...group.children, ...shade.children]) if (o instanceof THREE.InstancedMesh) o.dispose(); } };
  }

  // ---- what each part is doing
  type Life = { /** how long it has been growing, 1 when it has its shape, HEALED when it is no longer raw */ age: number; /** seconds to 1 */ long: number; /** it is made, not grown: it flies in, and she takes hold of it */ flies: boolean; seated: boolean; lit: number; litNow: number; hurt: number; flash: number; push: THREE.Vector3; /** how far a hand has rolled it, in radians */ roll: number; whole: number; /** where its hand is being held, and how shut it is */ hold: THREE.Vector3; shut: number };
  const lives = new Map<string, Life>();
  let hull: Hull | null = null, parts: Part[] = [], now = 0, last = 0, blowAt = -99, beatAt = -99, gapes = 0, jawAt = 0, gone = false, dirty = true, shadowAge = 99;
  /** The blows that are on her, and what they do to her in this picture. */
  const struck = new Struck(); let swayed: Sway | null = null;
  /** Since when she does not breathe, and since when she drifts off; how much of that way is still seen. */
  let dead: Dead | null = null, stopped = 0, went = 0, off = 1;
  let folded = 0, foldTo = 0, holds: { arm: number; x: number; y: number }[] = [];
  /** its age as the skin needs it: how far it has grown out, how raw it still is, how near the flying metal is */
  const stage = (l: Life | undefined) => { if (!l || l.age >= HEALED) return { grow: 1, age: HEALED, fly: 1 }; const wait = l.flies ? 0.2 : 0, a = Math.max(0, l.age - wait) / (1 - wait); return { grow: Math.min(1, a), age: a, fly: l.flies ? clamp((l.age * l.long) / 0.42) : 1 }; };
  const write = (P: Plan, t: THREE.DataTexture, still: boolean) => {
    const d = t.image.data as Float32Array;
    for (let i = 0; i < ARMS; i++) { const o = (i + 1) * 4, a = P.arms[i]!; d.set([1 - folded, 0, 0, 0], o); d.set([a[0], a[1] + 0.06, a[2] * 0.97, 0], o + MOST * 4); d.set([0, 0, 0, 0], o + MOST * 8); { const q = Math.hypot(a[1], a[2]) || 1; d.set([0, a[1] / q, a[2] / q, 0.24], o + MOST * 12); } d[o + MOST * 4 + 3] = 2.4; d.set([HEALED, 1, 0, 0], o + MOST * 20); }
    for (const p of P.placed) {
      const l = still ? undefined : lives.get(p.part.id), o = p.index * 4;
      if (p.index >= MOST) break;
      const s = stage(l); d.set([lifted(p.part) ? 0 : s.grow * (armed(p.part) ? 1 - folded : REACH.has(p.part.what ?? '') ? 1 - folded * (1 - Math.min(1, l?.litNow ?? 0)) : 1), l ? l.litNow : (p.part.lit ?? 0), l ? l.hurt : (p.part.hurt ?? 0), l ? l.flash : 0], o);
      { const n = p.bay ? OUT : p.frame.n; d.set([...p.root, p.long], o + MOST * 4); d.set([s.age, s.fly, l?.flies ? 1 : 0, l && !still ? l.roll : 0], o + MOST * 20); d.set([...n, p.bay ? 0.5 : 0.3 * p.frame.z], o + MOST * 12); }
      d.set(l ? [l.push.x + l.hold.x, l.push.y + l.hold.y, l.push.z + l.hold.z, l.whole] : [0, 0, 0, 0], o + MOST * 8); d.set([...p.tip, l && !still ? l.shut : 0], o + MOST * 16);
    }
    t.needsUpdate = true;
  };

  // ---- the eye
  type Eye = { dir: THREE.Vector3; look: THREE.Vector3; dist: number; x: number; y: number };
  const FOV = 24, cam = new THREE.PerspectiveCamera(FOV, 2, 1, 200), /** The same eye, for where she is when no blow has moved her. */ calmly = new THREE.PerspectiveCamera(FOV, 2, 1, 200), scene = new THREE.Scene(), dark = new THREE.Scene(), sun = new THREE.OrthographicCamera(-12, 12, 7, -7, 1, 60);
  let want: Eye | null = null, eyeNow: Eye | null = null, wanted: View = {};
  function aim(v: View, P: Plan | null, aspect: number): Eye {
    const from = v.from ?? 'side', turn = v.turn ?? 0, zoom = v.zoom ?? 1, up = P ? P.g : 0;
    const base: Record<string, readonly [number, number, number]> = { side: [0.2, 0.16, 1], bow: [1, 0.2, 0.62], stern: [-1, 0.26, 0.66], above: [0.06, 1, 0.42], close: [0.12, 0.2, 1] };
    let d = new THREE.Vector3(...base[from]!).normalize();
    const [centre, long] = P ? P.body.span() : [0, 10.5], look = new THREE.Vector3(centre, -0.55 - 0.1 * up, 0), half = Math.tan((FOV * Math.PI) / 360);
    let dist = Math.max(long / (0.86 * half * aspect), (3.6 + 1.2 * up) / (0.94 * half)) * 1.02;
    if (from === 'bow' || from === 'stern') dist *= 0.8;
    const p = v.part ? P?.placed.find((q) => q.part.id === v.part) : undefined;
    if (p) {
      const n = new THREE.Vector3(...p.frame.n);
      if (from === 'close') { d = n.clone().multiplyScalar(0.62).add(new THREE.Vector3(0.32, 0.22, n.z < -0.2 ? -0.75 : 0.75)).normalize(); if (d.y < -0.35) { d.y = -0.35; d.normalize(); } }
      if (p.from && from === 'close') d.set(...p.from);
      d.applyAxisAngle(new THREE.Vector3(0, 1, 0), turn);
      // all of it, in the middle, with a little of her round it
      const X = new THREE.Vector3(0, 1, 0).cross(d).normalize(), Y = d.clone().cross(X), tx = half * aspect * (p.cut ? 0.86 : 0.7), ty = half * 0.86, q = new THREE.Vector3();
      let l = -9e9, r2 = -9e9, t = -9e9, b = -9e9; // the four sides of the picture, each as far back as it must be
      look.set(...p.seen);
      for (const c of p.cloud) { q.set(...c).sub(look); const x = q.dot(X), y = q.dot(Y), z = q.dot(d); l = Math.max(l, z + -x / tx); r2 = Math.max(r2, z + x / tx); t = Math.max(t, z + y / ty); b = Math.max(b, z + -y / ty); }
      if (p.cloud.length > 0) { look.addScaledVector(X, ((r2 - l) / 2) * tx).addScaledVector(Y, ((t - b) / 2) * ty); dist = Math.max(2.4, (l + r2) / 2, (t + b) / 2); } else dist = Math.max(3.4, (p.wide * 1.6) / half);
      return { dir: d, look, dist: Math.max(dist / zoom, v.most ? size.h / (2 * half * v.most) : 0), x: v.x ?? 0, y: v.y ?? 0 };
    }
    d.applyAxisAngle(new THREE.Vector3(0, 1, 0), turn);
    return { dir: d, look, dist: dist / zoom, x: v.x ?? 0, y: v.y ?? 0 };
  }
  /** `sway`: a blow has moved all of her. It is the eye that goes the other way, so every place of hers that is asked for goes with her. */
  function point(e: Eye, aspect: number, c: THREE.PerspectiveCamera, sway: Sway | null = null): void {
    const turn = new THREE.Quaternion().setFromAxisAngle(ALONG, -(sway?.roll ?? 0)).multiply(new THREE.Quaternion().setFromAxisAngle(UPWARD, -(sway?.yaw ?? 0))), far = e.dist * (1 + (sway?.far ?? 0));
    c.aspect = aspect; c.position.copy(e.dir).applyQuaternion(turn).multiplyScalar(far).add(e.look); c.up.set(0, 1, 0).applyQuaternion(turn); c.lookAt(e.look); c.near = Math.max(0.2, far - 16); c.far = far + 22; c.updateProjectionMatrix();
    c.projectionMatrix.elements[8] = -2 * e.x; c.projectionMatrix.elements[9] = 2 * e.y;
    if (sway !== null) {
      // Tipped about her middle on the glass, and then down.
      const k = Math.cos(sway.tilt), s = Math.sin(sway.tilt), x = 2 * e.x, y = -2 * e.y, down = (2 * sway.down * dot()) / Math.max(1, size.h), aside = (2 * (sway.aside ?? 0) * dot()) / Math.max(1, size.w);
      c.projectionMatrix.premultiply(new THREE.Matrix4().set(k, s / aspect, 0, x - k * x - (s / aspect) * y + aside, -s * aspect, k, 0, y + s * aspect * x - k * y - down, 0, 0, 1, 0, 0, 0, 0, 1));
    }
    c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); c.updateMatrixWorld();
    const m = c.matrixWorld, X = new THREE.Vector3().setFromMatrixColumn(m, 0), Y = new THREE.Vector3().setFromMatrixColumn(m, 1), Z = new THREE.Vector3().setFromMatrixColumn(m, 2);
    const v = (x: number, y: number, z: number, o: THREE.Vector3) => o.set(0, 0, 0).addScaledVector(X, x).addScaledVector(Y, y).addScaledVector(Z, z).normalize();
    v(-0.42, 0.78, 0.52, common['keyDir']!.value as THREE.Vector3); v(0.5, 0.42, -0.8, common['rimDir']!.value as THREE.Vector3);
    (common['eye']!.value as THREE.Vector3).copy(Z); (common['up']!.value as THREE.Vector3).copy(Y);
  }
  /** One dot of a page 1728 wide, in this window's; and one length of hers, in those. */
  const dot = (): number => size.w / 1728, long = (): number => (eyeNow === null ? 1 : size.h / (2 * Math.tan((FOV * Math.PI) / 360) * eyeNow.dist) / dot());
  function shades(h: Hull): void {
    const k = common['keyDir']!.value as THREE.Vector3;
    sun.position.copy(k).multiplyScalar(30); sun.up.set(1, 0, 0); if (Math.abs(k.x) > 0.95) sun.up.set(0, 0, 1); sun.lookAt(0, 0, 0);
    sun.left = -7.5; sun.right = 7.5; sun.top = 12.5; sun.bottom = -12.5; sun.near = 12; sun.far = 48; sun.updateProjectionMatrix(); sun.updateMatrixWorld();
    (common['shadowMat']!.value as THREE.Matrix4).multiplyMatrices(sun.projectionMatrix, sun.matrixWorldInverse);
    dark.clear(); dark.add(h.shade);
    // a surface may not be read while it is being drawn
    common['shadowMap']!.value = null; renderer.setRenderTarget(shadow); renderer.clear(); renderer.render(dark, sun); renderer.setRenderTarget(null); common['shadowMap']!.value = shadow.depthTexture;
  }

  // ---- sparks and beams of an attack: soft discs laid over her
  type Spark = { a: THREE.Vector3; b: THREE.Vector3; t0: number; long: number; size: number; kind: 'flash' | 'bolt' };
  const sparks: Spark[] = [], discs = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, transparent: true, depthWrite: false, depthTest: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'out vec2 u; void main(){ u=position.xy; gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.); }',
    fragmentShader: 'precision highp float; in vec2 u; out vec4 c; void main(){ float d=length(u); float a=pow(max(0.,1.-d),2.5); float k=pow(max(0.,1.-d*2.4),2.); vec3 l=vec3(.45,.95,.85)*a+vec3(1.)*k; c=vec4(l,a*.25); }',
  }), 64);
  discs.frustumCulled = false; discs.renderOrder = 5; discs.count = 0;
  /** Her first pictures have the wounds and the sparks in them, of no size: a graphics card makes ready what it is to draw when it draws it for the first time, and that held up the end of the first turn for three quarters of a second (2026-12-22). */
  let cold = 3;
  { const all = new THREE.Scene(); all.add(sore, discs); renderer.compile(all, cam); all.clear(); }

  function frame(t: number, dt: number): void {
    let moving = false;
    for (const l of lives.values()) {
      if (l.age < HEALED && !opts.still) {
        if (l.age < 1.3) moving = true;
        l.age += dt / l.long; if (l.age >= HEALED) l.age = HEALED;
        if (l.flies && !l.seated && l.age > 0 && l.age * l.long > 0.42) { l.seated = true; seats(l); }
      }
      l.litNow += (l.lit - l.litNow) * Math.min(1, dt * 12);
    }
    if (folded !== foldTo) { folded += (foldTo - folded) * (opts.still ? 1 : Math.min(1, dt * 5)); if (Math.abs(folded - foldTo) < 0.004) folded = foldTo; moving = true; }
    for (let i = 0; i < 5; i++) { const w = wounds[i]!; w.w += ((open[i] ?? 0) - w.w) * (opts.still ? 1 : Math.min(1, dt * 6)); }
    // hands that hold: the place is given on the glass, so it is found again for every frame
    if (hull) for (const p of hull.plan.placed) {
      const l = lives.get(p.part.id); if (!l || !armed(p.part)) continue;
      const h = holds.find((q) => p.part.id === `arm:${q.arm}`), k = opts.still ? 1 : 1 - Math.exp(-dt * 7);
      if (!h && l.shut === 0) continue;
      if (h) { const tip = new THREE.Vector3(...p.tip); goal.copy(unproject(h.x, h.y, tip)).sub(tip); } else goal.set(0, 0, 0);
      l.hold.lerp(goal, k); l.shut += ((h ? 1 : 0) - l.shut) * k; if (!h && l.shut < 0.003) { l.shut = 0; l.hold.set(0, 0, 0); }
      moving = true;
    }
    if (moving) shadowAge = 99;
  }
  /** metal has struck home: she feels it */
  function seats(l: Life): void {
    const id = [...lives].find(([, k]) => k === l)?.[0], p = id === undefined ? undefined : placedOf(id); if (!p) return;
    (common['blow']!.value as THREE.Vector4).set(p.root[0], p.root[1], p.root[2], 0.55); blowAt = now;
    void over(420, (q) => { l.flash = 0.7 * (1 - q) ** 2; });
  }
  const goal = new THREE.Vector3();
  const size = { w: 0, h: 0 };
  /** A still is always drawn as well as can be: nobody waits for its next picture. */
  const fine = () => (opts.still ? STEPS[0] : pace);
  let dots = 0;
  function fit(): void {
    const w = own ? host.clientWidth : canvas.clientWidth || canvas.width, h = own ? host.clientHeight : canvas.clientHeight || canvas.height;
    // never less than one and a half dots to a point while she can: at one, the edges of her fins are steps
    const d = high ? Math.min(1.5, opts.still ? 1.5 : pace.finest) : Math.min(1, window.devicePixelRatio || 1);
    if (w === size.w && h === size.h && d === dots) return;
    size.w = w; size.h = h; dots = d; renderer.setDrawingBufferSize(Math.max(1, w), Math.max(1, h), d); dirty = true;
    if (hull) { want = aim(wanted, hull.plan, size.w / Math.max(1, size.h)); if (!eyeNow) eyeNow = want; }
  }
  function draw(show = true): void {
    if (gone || !hull) return;
    fit();
    const t = performance.now() / 1000, dt = Math.min(0.1, t - last); last = t; now += dt;
    const start = performance.now();
    if (!eyeNow) eyeNow = want ?? aim(wanted, hull.plan, size.w / Math.max(1, size.h));
    if (want) { const k = opts.still ? 1 : 1 - Math.exp(-dt * 5.5); eyeNow.dir.lerp(want.dir, k).normalize(); eyeNow.look.lerp(want.look, k); eyeNow.dist += (want.dist - eyeNow.dist) * k; eyeNow.x += (want.x - eyeNow.x) * k; eyeNow.y += (want.y - eyeNow.y) * k; }
    point(eyeNow, size.w / Math.max(1, size.h), calmly); swayed = struck.moves(now) ? struck.sway(now) : null;
    if (dead === 'goes' || dead === 'lies') { if (dead === 'lies') off *= Math.exp(-dt * 5.5); swayed = drifts(swayed, opts.still ? 99 : now - went, opts.still && dead === 'lies' ? 0 : off, opts.still === true); }
    point(eyeNow, size.w / Math.max(1, size.h), cam, swayed);
    { const one = 1 / long(); (common['dents']!.value as THREE.Vector4[]).forEach((v, i) => { const d = swayed?.dents[i]; if (d === undefined) v.set(0, 0, 0, 0); else v.set(d.x, d.deep * one, 1 / d.wide, d.runs); }); (common['hops']!.value as THREE.Vector4).set(...(swayed?.hops ?? NO_HOPS)).multiplyScalar(one); common['hopsAt']!.value = swayed?.hopsAt ?? 0; }
    frame(now, dt);
    common['reads']!.value = fine().reads; common['grain']!.value = fine().grain ? 1 : 0;
    common['time']!.value = opts.still ? 0 : now; common['breathe']!.value = opts.still ? 0 : dead === null ? 1 : Math.max(0, 1 - (now - stopped) / 0.4); common['blowT']!.value = now - blowAt; common['beatT']!.value = now - beatAt; if (now - beatAt < BEAT) shadowAge = 99;
    jawAt += (gapes - jawAt) * (opts.still ? 1 : 1 - Math.exp(-dt * 9)); if (gapes === 0 && jawAt < 0.004) jawAt = 0; (common['jaw']!.value as THREE.Vector4).z = GAPE * jawAt;
    common['tone']!.value = (common['tone']!.value as number) + (hull.plan.tone - (common['tone']!.value as number)) * (opts.still ? 1 : Math.min(1, dt * 1.5));
    write(hull.plan, states, false);
    if (!show) return;
    renderer.info.reset();
    if (++shadowAge > (high ? 3 : 6)) { shades(hull); shadowAge = 0; }
    let n = 0; const M = new THREE.Matrix4();
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]!, q = (now - s.t0) / s.long;
      if (q >= 1 || opts.still) { sparks.splice(i, 1); continue; } // a still has no time in it for them to go out again
      if (q < 0) continue;
      const put = (at: THREE.Vector3, z: number) => { if (n < 64) { M.compose(at, cam.quaternion, new THREE.Vector3(z, z, z)); discs.setMatrixAt(n++, M); } };
      if (s.kind === 'flash') put(s.a, s.size * (0.4 + 1.2 * Math.sqrt(q)) * (1 - q)); else for (let k = 0; k < 7; k++) { const w = clamp(q * 1.15 - k * 0.022); put(s.a.clone().lerp(s.b, w), s.size * (1 - k / 8)); }
    }
    const first = cold > 0; if (first) { cold--; if (n === 0) discs.setMatrixAt(n++, M.makeScale(0, 0, 0)); }
    discs.count = n; discs.instanceMatrix.needsUpdate = true;
    scene.clear(); scene.add(hull.group); if (first || wounds.some((w) => w.w > 0.015)) scene.add(sore); if (n > 0) scene.add(discs);
    renderer.setRenderTarget(null); renderer.render(scene, cam);
    facts.frame = performance.now() - start;
  }
  let raf = 0;
  /** On a page she is not on she goes on moving, but there is nothing to draw. */
  const seen = () => canvas.checkVisibility?.({ visibilityProperty: true }) ?? true;
  const loop = () => {
    if (gone) return; raf = requestAnimationFrame(loop); if (!hull || (opts.still && !dirty)) return;
    const show = opts.still || seen(); dirty = false; draw(show); if (show && !opts.still) pace.drew();
  };

  // ---- the list
  const shapeOf = (l: readonly Part[]) => stepOf(toneOf(l)) + JSON.stringify(l.filter((p) => !isWay(p)).map((p) => [p.id, p.kind, p.at, p.around, p.size, p.level, p.origin, p.what, p.way, (p.hurt ?? 0) >= 0.98]));
  let shapeNow = '', queue: Promise<void> = Promise.resolve();
  const feel = () => { for (const p of parts) { const l = lives.get(p.id); if (l) { l.lit = p.lit ?? 0; if (l.hurt !== (p.hurt ?? 0)) { l.hurt = p.hurt ?? 0; shadowAge = 99; } } } dirty = true; };
  let veiled = true;
  /** `data-her` on the canvas says whether she stands there or is still being made */
  function veil(on: boolean): void { veiled = on; canvas.dataset['her'] = on ? 'coming' : 'here'; canvas.style.transition = opts.still || on ? '' : 'opacity .35s'; canvas.style.opacity = on ? '0' : '1'; }
  veil(true);
  async function put(next: Part[]): Promise<void> {
    if (gone) return;
    const s = shapeOf(next), before = new Map(parts.map((p) => [p.id, p]));
    if (s === shapeNow) { parts = next; if (hull) for (const q of hull.plan.placed) { const p = next.find((o) => o.id === q.part.id); if (p) (q as { part: Part }).part = p; } feel(); if (veiled && hull) veil(false); return; }
    const first = hull === null, bare = opts.bare ?? false, step = stepOf(toneOf(next));
    // one part more or less: the rest of her stays as she is, and what it changes in her bearing comes a little after
    const small = !first && !opts.still && hull !== null && Math.abs(hull.plan.g - step) < 0.23 && next.filter((p) => !before.has(p.id)).length + parts.filter((p) => !next.some((q) => q.id === p.id)).length <= 3;
    // another run's body and not this one grown by a part or two: what stands there now is not her, and is not shown while hers is made
    const other = first || another(parts, next);
    if (other) { veil(true); if (!first && !opts.still) { await nextFrame(); await nextFrame(); } } // a frame or two for the page to hide her, before the planning holds it up
    const h = await build(next, cache, memory, bare, small ? hull!.plan.g : step);
    if (opts.still) await painted; else if (first) await ready(h);
    if (gone) { h.dispose(); return; }
    parts = next;
    for (const id of [...lives.keys()]) if (!next.some((p) => p.id === id)) lives.delete(id);
    let wait = 0;
    for (const p of next) {
      const l = lives.get(p.id), was = before.get(p.id);
      if (other) continue;
      const metal = h.plan.placed.find((q) => q.part.id === p.id)?.metal ?? false, idea = p.id === 'maybe';
      // what is only thought of shows itself quickly; what joins her takes its time, one after another
      if (!l) { lives.set(p.id, { age: opts.still ? HEALED : -wait, long: idea ? 0.7 : 1.6, flies: metal && !idea, seated: false, lit: p.lit ?? 0, litNow: 0, hurt: p.hurt ?? 0, flash: 0, push: new THREE.Vector3(), roll: 0, whole: 0, hold: new THREE.Vector3(), shut: 0 }); wait += 0.25; }
      else if (was && (p.level ?? 0) > (was.level ?? 0) && !opts.still) { l.age = p.way === 'metal' && !metal ? 0 : 0.45; l.long = 1.6; l.flies = false; }
    }
    if (other) eyeNow = null;
    show(h, next);
    shapeNow = s; // not before: whoever asks again for what could not be drawn would be told that it stands there
    if (veiled) veil(false);
    if (small && h.plan.g !== step) {
      const mine = ++calm; // when nobody has asked for anything for a while
      setTimeout(() => { if (mine === calm && !gone) queue = queue.then(async () => { if (mine !== calm || gone) return; const k = await build(parts, cache, memory, bare, step); if (gone) k.dispose(); else show(k, parts); }).catch(() => undefined); }, 900);
    } else calm++;
  }
  let calm = 0;
  /** What draws her is made ready by the graphics card beside the page. Left to her first drawing, it held up every press on the first page for as long as it took (2026-12-23). */
  async function ready(h: Hull): Promise<void> {
    const lit = new THREE.Scene(), cast = new THREE.Scene();
    lit.add(h.group, sore, discs); cast.add(h.shade);
    // three asks for them in a timer of its own, and where that fails nobody is told.
    await Promise.all(([[lit, cam], [cast, sun]] as const).map(([scene, eye]) => answered((done) => void renderer.compileAsync(scene, eye).then(done, done))));
    // Taken up once, each has to be whole on the card: it is made so there while the page goes on, and not when the page asks for it.
    const gl = renderer.getContext(); for (const p of renderer.info.programs ?? []) gl.useProgram((p as unknown as { readonly program: WebGLProgram }).program); renderer.resetState(); gl.flush();
    // Then each is drawn once by itself, very small: the rest of the making is done at a first drawing, and all at once it held the page up again. The sparks too: they were asked for first right behind her first large picture, and the page waited until that was drawn (2026-12-23).
    const tiny = new THREE.WebGLRenderTarget(4, 4), one = new THREE.Scene();
    discs.count = 1; discs.setMatrixAt(0, new THREE.Matrix4().makeScale(0, 0, 0));
    for (const [from, eye] of [[h.group, cam], [sore, cam], [lit, cam], [h.shade, sun]] as const) for (const o of [...from.children]) {
      if (o === h.group || o === sore) continue;
      await cardFree();
      if (gone) break;
      one.add(o); renderer.setRenderTarget(tiny); renderer.render(one, eye); renderer.setRenderTarget(null); from.add(o);
    }
    tiny.dispose(); lit.clear(); cast.clear();
    await cardFree();
  }
  function show(h: Hull, next: Part[]): void {
    for (const p of next) if (!lives.has(p.id)) lives.set(p.id, { age: HEALED, long: 1.6, flies: false, seated: true, lit: p.lit ?? 0, litNow: 0, hurt: p.hurt ?? 0, flash: 0, push: new THREE.Vector3(), roll: 0, whole: 0, hold: new THREE.Vector3(), shut: 0 });
    parts = next; feel();
    hull?.dispose(); hull = h; shadowAge = 99;
    const lip = lipOf(h.plan.body, 1), corner = lip[7]!; lip.forEach((p, i) => (common['lips8']!.value as THREE.Vector2[])[i]!.set(p[0], p[1])); (common['jaw']!.value as THREE.Vector4).set(corner[0], corner[1], 0, 0);
    sites(h);
    want = aim(wanted, h.plan, size.w / Math.max(1, size.h));
    draw();
  }

  /** where a point of her is now that she bends slowly from bow to stern, beats her tail, and gives where she is struck: `whole` in look.ts. `level`: without the blow */
  const now3 = (x: number, y: number, z: number, level = false): THREE.Vector3 => {
    const beat = common['beatT']!.value as number;
    if (beat < BEAT) { const k = clamp((1.6 - x) / 6.6, 0, 1.1); y += 0.62 * stroke(beat - 0.1 - 0.24 * k) * k * k; z += 1.9 * stroke(beat - 0.24 * k) * k * k; x += 0.09 * swell(beat, 0.5, 2.1); }
    const t = common['time']!.value as number, b = common['breathe']!.value as number, down = level || swayed === null ? 0 : gives(swayed.dents, x) / long();
    return new THREE.Vector3(x, y + 0.055 * Math.sin(x * 0.34 - t * 0.55) * b - down, z + 0.04 * Math.sin(x * 0.27 - t * 0.42 + 1) * b);
  };
  /** the lowest point on the screen of her body at `x` of her own length */
  const low = (B: Plan['body'], x: number): { x: number; y: number } => {
    let at = { x: 0, y: -1e9 };
    for (let i = 0; i <= 8; i++) { const q = project(now3(...B.at(x, Math.PI * (0.5 + i / 8), 0.97))); if (q.y > at.y) at = q; }
    return at;
  };
  const placedOf = (id: string): Placed | undefined => hull?.plan.placed.find((p) => p.part.id === id);
  const project = (v: THREE.Vector3, eye = cam) => { const p = v.clone().project(eye); return { x: (p.x * 0.5 + 0.5) * size.w, y: (0.5 - p.y * 0.5) * size.h, z: p.z }; };
  const unproject = (x: number, y: number, near: THREE.Vector3): THREE.Vector3 => { const z = near.clone().project(cam).z; return new THREE.Vector3((x / Math.max(1, size.w)) * 2 - 1, 1 - (y / Math.max(1, size.h)) * 2, z).unproject(cam); };
  const over = (ms: number, f: (q: number) => void) => new Promise<void>((done) => {
    if (opts.still) { f(1); done(); return; }
    const t0 = performance.now(); const step = () => { const q = Math.min(1, (performance.now() - t0) / ms); f(q); shadowAge = Math.max(shadowAge, 2); if (q >= 1 || gone) done(); else requestAnimationFrame(step); }; step();
  });

  // ---- stills
  const kept = new Map<string, Promise<string>>();
  const mem2 = new Map<string, readonly [number, number]>(), cache2: Kept = new Map();
  async function still(list: Part[], v: View & { bare?: boolean; /** nothing of her but what holds the part, or nothing at all */ alone?: boolean | 'only' }, w: number, h: number): Promise<string> {
    const b = await build(list, cache2, mem2, v.bare ?? false);
    const k = 1, rt = new THREE.WebGLRenderTarget(w * k, h * k, { samples: 4, type: THREE.UnsignedByteType }), t2 = table(), c = new THREE.PerspectiveCamera(FOV, w / h, 1, 200), s = new THREE.Scene();
    const was = { time: common['time']!.value, tone: common['tone']!.value, breathe: common['breathe']!.value, blowT: common['blowT']!.value, beatT: common['beatT']!.value };
    common['spot']!.value = v.from === 'close' && v.part ? (b.plan.placed.find((p) => p.part.id === v.part)?.index ?? 0) : 0;
    const one = v.alone ? b.plan.placed.find((p) => p.part.id === v.part) : undefined;
    if (one) { const far = one.ends ? Math.hypot(...one.frame.o.map((v, i) => v - one.ends![0][i]!)) > one.ends[1] * 0.8 : false; (common['alone']!.value as THREE.Vector4).set(...one.frame.o, far || v.alone === 'only' ? 0.01 : one.frame.n[1] > 0.7 ? 0.62 : 0.95); (common['aloneOut']!.value as THREE.Vector3).set(...one.frame.n); (common['aloneEnds']!.value as THREE.Vector4).set(...(one.ends?.[0] ?? one.seen), one.ends?.[1] ?? 99); }
    point(aim(v, b.plan, w / h), w / h, c);
    common['time']!.value = 0; common['breathe']!.value = 0; common['blowT']!.value = 99; common['beatT']!.value = 99; common['tone']!.value = b.plan.tone; common['states']!.value = t2; write(b.plan, t2, true);
    shades(b); s.add(b.group);
    const hurt = wounds.map((w2) => w2.w); wounds.forEach((w2) => { w2.w = 0; });
    renderer.setRenderTarget(rt); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(s, c);
    const px = new Uint8Array(w * h * 4); renderer.readRenderTargetPixels(rt, 0, 0, w, h, px); renderer.setRenderTarget(null);
    common['time']!.value = was.time; common['tone']!.value = was.tone; common['breathe']!.value = was.breathe; common['blowT']!.value = was.blowT; common['beatT']!.value = was.beatT; common['states']!.value = states; common['spot']!.value = 0; (common['alone']!.value as THREE.Vector4).set(0, 0, 0, 0); shadowAge = 99; wounds.forEach((w2, i) => { w2.w = hurt[i]!; });
    rt.dispose(); t2.dispose(); b.dispose();
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d')!, im = x.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) { const a = ((h - 1 - y) * w + i) * 4, o = (y * w + i) * 4, A = px[a + 3]! || 1; im.data[o] = Math.min(255, (px[a]! * 255) / A); im.data[o + 1] = Math.min(255, (px[a + 1]! * 255) / A); im.data[o + 2] = Math.min(255, (px[a + 2]! * 255) / A); im.data[o + 3] = px[a + 3]!; }
    x.putImageData(im, 0, 0);
    dirty = true;
    return cv.toDataURL('image/png');
  }
  raf = requestAnimationFrame(loop);

  return {
    facts,
    set(next) { const l = next.map((p) => ({ ...p })); const r = queue.then(() => put(l)); queue = r.catch(() => undefined); return r; },
    view(v) { wanted = { ...wanted, ...v }; if ('from' in v && !('part' in v)) delete wanted.part; fit(); want = aim(wanted, hull?.plan ?? null, size.w / Math.max(1, size.h)); if (opts.still) eyeNow = null; shadowAge = Math.max(shadowAge, 2); dirty = true; },
    async act(id, what, to) {
      const p = placedOf(id), l = lives.get(id);
      if (!p || !l) return;
      const mid = new THREE.Vector3(...p.mid), root = new THREE.Vector3(...p.root), n = new THREE.Vector3(...p.frame.n), f = new THREE.Vector3(...p.frame.f);
      const goal = to ? unproject(to.x, to.y, mid) : mid.clone().add(new THREE.Vector3(5, 0, 0)), way = goal.clone().sub(mid), far = way.length(), dir = way.clone().normalize();
      if (what === 'glow') { await over(900, (q) => { l.flash = Math.sin(q * Math.PI) * 0.7; }); l.flash = 0; return; }
      if (what === 'flinch') { await over(420, (q) => { const e = Math.sin(q * 26) * (1 - q) ** 2 * 0.16; l.whole = 0; l.push.copy(n).multiplyScalar(-Math.sin(q * Math.PI) * 0.16).addScaledVector(f, e); l.flash = (1 - q) * 0.55; }); }
      if (what === 'fire') {
        const tip = mid.clone().addScaledVector(dir, p.reach * 0.95);
        await over(260, (q) => { l.flash = q * 0.6; l.whole = 1; l.push.copy(dir).multiplyScalar(-0.07 * q); });
        sparks.push({ a: tip, b: tip, t0: now, long: 0.32, size: 0.85, kind: 'flash' }, { a: tip, b: goal, t0: now, long: clamp(far / 34, 0.14, 0.4), size: 0.3, kind: 'bolt' });
        await over(clamp(far * 29, 140, 400), (q) => { l.flash = (1 - q) * 0.9; l.push.copy(dir).multiplyScalar(-0.26 * (1 - q) ** 2); });
        sparks.push({ a: goal, b: goal, t0: now, long: 0.4, size: 1.0, kind: 'flash' });
      }
      if (what === 'reach' || what === 'bite') {
        const long = Math.min(far, what === 'reach' ? p.reach * 1.7 + 0.7 : p.reach * 0.9 + 0.4), back = root.clone().sub(goal).normalize().multiplyScalar(0.3);
        l.whole = 0;
        await over(190, (q) => { l.push.copy(back).multiplyScalar(q * (2 - q)); l.flash = q * 0.3; });
        await over(what === 'bite' ? 120 : 200, (q) => { l.push.copy(back).lerp(dir.clone().multiplyScalar(long), q * q * (3 - 2 * q)); });
        const top = l.push.clone();
        void over(520, (q) => { l.push.copy(top).multiplyScalar((1 - q) ** 2); l.flash = 0.3 * (1 - q); }).then(() => { l.push.set(0, 0, 0); });
        return;
      }
      l.push.set(0, 0, 0); l.flash = 0;
    },
    lies() { struck.lies(now); },
    hit(at, harm, room = 9) {
      if (opts.still) return;
      const how = Math.min(1.4, 0.3 + harm / 12);
      const p = at.part ? placedOf(at.part) : undefined, c = new THREE.Vector3(0, 0.4, 0);
      const w = p ? new THREE.Vector3(...p.mid) : at.x !== undefined && at.y !== undefined ? unproject(at.x, at.y, c) : c;
      const [middle, whole] = hull === null ? [0, 10.5] : hull.plan.body.span();
      struck.add({ at: now, harm, x: w.x, where: clamp(((w.x - middle) * 2) / whole, -1, 1), room });
      sparks.push({ a: w, b: w, t0: now, long: 0.45, size: 0.6 + 0.9 * clamp(how), kind: 'flash' });
      if (hull) for (const q of hull.plan.placed) { const d = Math.hypot(q.mid[0] - w.x, q.mid[1] - w.y, q.mid[2] - w.z), l = lives.get(q.part.id); if (l && d < 2.4) { const a = (1 - d / 2.4) * clamp(how, 0.2, 1); void over(380, (t) => { l.flash = a * (1 - t) ** 2 * 0.8; }); } }
    },
    dies(how) {
      if (how === dead) return;
      if (dead === null) stopped = now;
      // Another one sets out, and has no wounds.
      if (how === null) open.fill(0);
      // Who comes upon her later finds her as she lies.
      if (how === 'goes') { went = now; off = 1; } else if (how === 'lies' && dead !== 'goes') { went = now - 99; off = 0; }
      dead = how; dirty = true;
    },
    wound(rib, size) { if (rib >= 0 && rib < 5) open[rib] = clamp(size); dirty = true; },
    reach(list) { holds = list.map((h) => ({ ...h })); dirty = true; },
    // Before she is seen nobody has to see them go.
    arms(shown) { foldTo = shown ? 0 : 1; if (veiled) folded = foldTo; dirty = true; },
    beat() { if (!opts.still && now - beatAt > BEAT) beatAt = now; },
    gape(to) { gapes = clamp(to); if (opts.still) jawAt = gapes; dirty = true; },
    handle(id, out, roll) { const l = lives.get(id), p = placedOf(id); if (!l || !p || opts.still) return; l.push.set(0, 0, 0.45 * out * (p.root[2] < 0 ? -1 : 1)); l.roll = 2 * Math.PI * roll; shadowAge = Math.max(shadowAge, 2); },
    paint(id) { const p = placedOf(id), c = p && hull?.plan.crates.find((q) => q.part === p.index); return c ? paintOf(c) : null; },
    place(id, level = false) {
      const eye = level ? calmly : cam;
      if (veiled) return { x: size.w / 2, y: size.h / 2, r: 0 };
      if (id.startsWith('rib:') && hull) { const w = wounds[Number(id.slice(4))]; if (w) { const m = now3(w.x, w.y, w.z, level), a = project(m, eye), b = project(m.addScaledVector(new THREE.Vector3().setFromMatrixColumn(eye.matrixWorld, 0), 0.6), eye); return { x: a.x, y: a.y, r: Math.hypot(b.x - a.x, b.y - a.y) }; } }
      const p = placedOf(id); if (!p) return { x: size.w / 2, y: size.h / 2, r: 0 };
      const m = now3(...p.mid, level).add(lives.get(id)?.push ?? NOWHERE); if (!level && swayed !== null && hull?.plan.crates.some((q) => q.part === p.index) === true) m.y += hop(swayed, p.mid[0]) / long();
      const a = project(m, eye), side = new THREE.Vector3().setFromMatrixColumn(eye.matrixWorld, 0), b = project(m.addScaledVector(side, p.reach), eye);
      return { x: a.x, y: a.y, r: Math.hypot(b.x - a.x, b.y - a.y) };
    },
    under(x) {
      if (!hull || veiled) return null;
      const B = hull.plan.body; let a = B.stern() + 0.3, b = B.bow() - 0.3, A = low(B, a), Z = low(B, b);
      if ((x - A.x) * (x - Z.x) > 0) return null;
      // her length on the screen is nearly even, so a few steps between the two ends find the place
      for (let i = 0; i < 6 && Math.abs(Z.x - A.x) > 0.5; i++) { const m = a + (b - a) * clamp((x - A.x) / (Z.x - A.x || 1), 0.02, 0.98), M = low(B, m); if ((x - A.x) * (x - M.x) <= 0) { b = m; Z = M; } else { a = m; A = M; } if (Math.abs(M.x - x) < 0.5) break; }
      const m = Math.abs(A.x - x) < Math.abs(Z.x - x) ? a : b, p = low(B, m), u = low(B, m - 0.35), v = low(B, m + 0.35), dx = v.x - u.x, dy = v.y - u.y, l = Math.hypot(dx, dy) || 1, s = dx < 0 ? -1 : 1;
      return { x, y: p.y, nx: (-dy / l) * s, ny: (dx / l) * s, tone: common['tone']!.value as number };
    },
    pick(x, y) {
      if (!hull || veiled) return null;
      let best: string | null = null, top = 1;
      for (const p of hull.plan.placed) {
        const m = new THREE.Vector3(...p.mid), a = project(m), side = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), b = project(m.clone().addScaledVector(side, p.reach)), r = Math.max(9, Math.abs(b.x - a.x) * 0.72);
        const facing = new THREE.Vector3(...p.frame.n).dot(new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 2)), d = Math.hypot(a.x - x, a.y - y) / r + (facing < -0.35 ? 0.45 : 0);
        if (d < top) { top = d; best = p.part.id; }
      }
      return best;
    },
    still(list, v, w, h) {
      const k = JSON.stringify([list, v, w, h]); let r = kept.get(k);
      if (!r) { const l = list.map((p) => ({ ...p })); r = painted.then(() => { const j = queue.then(() => still(l, v as View, w, h)); queue = j.then(() => undefined, () => undefined); return j; }); /* She does not wait in line behind a file that a picture of her waits for. */ kept.set(k, r); if (kept.size > 80) kept.delete(kept.keys().next().value!); }
      return r;
    },
    age(part, q) { const l = lives.get(part), p = placedOf(part); if (!l || !p) return; l.age = q; l.long = 1.6; l.flies = p.metal; l.seated = true; shadowAge = 99; dirty = true; },
    wire(on) { look.flesh.wireframe = on; look.sheet.wireframe = on; look.crate.wireframe = on; dirty = true; },
    draw() { shadowAge = 99; draw(); },
    dispose() {
      gone = true; cancelAnimationFrame(raf); hull?.dispose(); shadow.dispose(); states.dispose(); blank.dispose(); (common['painted']!.value as THREE.Texture).dispose(); shape.dispose(); dishShape.dispose(); dropShape.dispose(); skinHigh.dispose(); for (const m of Object.values(look)) m.dispose(); for (const t of Object.values(G)) t.dispose(); (common['letters']!.value as THREE.Texture).dispose(); discs.dispose();
      yard.leave(); renderer.dispose(); if (own) canvas.remove();
    },
  };
}
export { rng };
