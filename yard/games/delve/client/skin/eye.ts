// A picture taken from anywhere (2026-12-23, ADDENDUM-397: every card showed her from the same side at the same distance).
// The stage and the pages look at their blocks along one fixed slant, which `Raster.box` samples (voxels.ts). Here the
// same blocks, with the same skins, in the same inks and steps of light, are met by the rays of an eye that stands where
// a picture wants it: over her shoulder, at her feet, before the wolf.
//
// A place is told from hers: x toward the foe, y up from the floor, z away from the viewer of the stage, in her own cells
// (she stands 33 of them high).

import { INK as I, ramp, tinted } from "../skin.tsx";
import { modelOf } from "./cast.ts";
import { held, type Item } from "./held.ts";
import { Model, Raster, TILE, noise, texels, tile, type Block, type Grain, type V3 } from "./voxels.ts";
import { REST, wren, type Body, type Hands } from "./wren.ts";

/** Where the eye stands, what it looks at, and how many cells of that the picture is high. `up`: what is up in the picture, for an eye that looks straight down. */
export type Eye = { readonly at: V3; readonly to: V3; readonly high: number; readonly up?: V3 };
/**
 * A lamp: how far it reaches, and by how many steps it brightens what is beside it. `toward`: it throws a cone that way, `half`
 * degrees to each side, or through a `pane` as four-cornered as a window. `ink`: what it lights takes some of its colour, the more the nearer.
 */
export type Lamp = { readonly at: V3; readonly reach: number; readonly most: number; readonly toward?: V3; readonly half?: number; readonly pane?: true; readonly ink?: string };
export type Light = {
  /** From over the eye's left shoulder, as on the stage; or from behind what is seen, so that all of it is black before the sky. */
  readonly from?: "eye" | "behind";
  /** So many steps darker than day, but for what is of lit glass: a room with a lamp in it. */
  readonly dark?: number;
  /** The moon, as the sky has it: what stands out before a thing farther off has an edge of its colour above and on the moon's side. */
  readonly moon?: { readonly at: V3; readonly ink: string };
};
/** The colours of the ground a picture stands on: the sky's top and foot, the ridge and the floor. */
export type Behind = readonly [sky: string, low: string, far: string, floor: string];

type Level = { readonly y: number; readonly unit: number; readonly ink: string; readonly grain: Grain; readonly light: number; readonly reach: number };
type Halo = { readonly at: V3; readonly wide: number; readonly ink: string };
/** A beam in the air from one place to another, `wide` cells across at its end. */
type Beam = { readonly at: V3; readonly to: V3; readonly wide: number; readonly ink: string };
type Shadow = { readonly x: number; readonly z: number; readonly wide: number };

const dot = (a: V3, b: V3) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const less = (a: V3, b: V3): V3 => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
const cross = (a: V3, b: V3): V3 => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const unit = (a: V3): V3 => { const n = Math.hypot(...a) || 1; return [a[0]/n, a[1]/n, a[2]/n]; };
const past = (a: V3, b: V3, k: number): V3 => [a[0]+b[0]*k, a[1]+b[1]*k, a[2]+b[2]*k];
type Axes = Block["axes"];
/** The axes of a thing whose top looks along `up` and whose working side (its own left) looks along `front`. */
function facing(up: V3, front: V3): Axes {
  const y = unit(up), x = unit(past(past([0,0,0], front, -1), y, dot(front, y)));
  return [x, y, cross(x, y)];
}
const turned = (axes: Axes, a: V3): V3 => past(past(past([0,0,0], axes[0], a[0]), axes[1], a[1]), axes[2], a[2]);

/** What stands in a picture. */
export class Scene {
  readonly blocks: Block[] = [];
  readonly lamps: Lamp[] = [];
  readonly levels: Level[] = [];
  readonly halos: Halo[] = [];
  readonly beams: Beam[] = [];
  readonly shadows: Shadow[] = [];

  /** Wren, her place at `at`, as `pose` differs from how she stands; or `only` her arms; or her shadow on a rock behind her, `shade` times as large as she is. */
  her(pose: Partial<Body>, hands: Partial<Hands> = {}, { only, at = [0,0,0], shade }: { readonly only?: "arms"; readonly at?: V3; readonly shade?: number } = {}): this {
    const m = new Model(), from = this.blocks.length;
    wren(m, { ...REST, ...pose }, { lead: null, off: null, ...hands }, only);
    // She is built looking at the viewer, the foe at her model's left.
    for (const b of m.blocks()) this.lay({ ...b, middle: past(at, [5-b.middle[0], b.middle[1], b.middle[2]-3.5], 1), axes: b.axes.map(([x,y,z]) => [-x,y,z]) as unknown as Axes });
    if (shade !== undefined) {
      const dark = this.blocks.splice(from).map((b): Block => ({ ...b, ink: I.coal, grain: "rock", light: -4 }));
      return this.put(dark, at, [[1,0,0],[0,1,0],[0,0,1]], shade, at);
    }
    return only === undefined ? this.shadow(at[0]+(pose.x ?? 0), at[2], 22) : this;
  }

  /** A figure of the cast (`enemy/delve_wolf`) on the floor at `at`, looking along `front`. `up`: where its back is, for one that is thrown. */
  figure(art: string, pose: string, at: V3, front: V3 = [-1,0,0], size = 1, up: V3 = [0,1,0]): this {
    const blocks = modelOf(art, pose).blocks(), [x, z] = [0, 2].map(k => { const e = blocks.map(b => b.middle[k]!); return (Math.min(...e)+Math.max(...e))/2; }) as [number, number];
    return this.shadow(at[0], at[2], 26*size).put(blocks, at, facing(up, front), size, [x,0,z]);
  }

  /** A thing she might hold (held.ts), its grip at `at`, its top toward `up` and its working side toward `front`. */
  thing(item: Item, at: V3, up: V3 = [0,1,0], front: V3 = [1,0,0]): this {
    const m = new Model();
    held(m, item);
    return this.put(m.blocks(), at, facing(up, front));
  }

  /** One glove of hers at `at` and the sleeve it comes out of, from `elbow`, as large as what it holds, which stands as `thing` does. */
  glove(at: V3, elbow: V3, item: Item | null = null, up: V3 = [0,1,0], front: V3 = [1,0,0]): this {
    const g = Math.max(1, item?.size ?? 1), sleeve = new Model(), hand = new Model(), way = less(at, elbow), long = Math.hypot(...way)/g;
    sleeve.add(I.coat, -2.2,0,-2.2, 4.4,long-2,4.4, "weave");
    sleeve.add(I.ash, -2.6,long-4,-2.6, 5.2,1.4,5.2, "steel");
    this.put(sleeve.blocks(), elbow, facing(way, Math.abs(way[1]) > .9*long*g ? [1,0,0] : [0,1,0]), g);
    // Closed about the haft, whose middle lies beside the grip (held.ts).
    hand.add(I.furDeep, -1.6,-2.1,-1.6, 4.2,4.2,4.2, "hide");
    this.put(hand.blocks(), at, facing(up, front), g);
    return item === null ? this : this.thing(item, at, up, front);
  }

  /** A block, or a thing of blocks (`build`) told from `at`: its own left is its front. */
  box(ink: string, at: V3, size: V3, grain: Grain = "rock", light = 0, up: V3 = [0,1,0], front: V3 = [-1,0,0]): this {
    return this.lay({ middle: at, axes: facing(up, front), half: [size[0]/2, size[1]/2, size[2]/2], ink, grain, light, seed: this.blocks.length });
  }
  /** A block of the ground where it is cut open: as `box`, and no part of what the picture is about. */
  earth(ink: string, at: V3, size: V3, grain: Grain = "rock", light = 0): this { return this.box(ink, at, size, grain, light); }
  built(build: (m: Model) => void, at: V3, up: V3 = [0,1,0], front: V3 = [-1,0,0], size = 1): this {
    const m = new Model();
    build(m);
    return this.put(m.blocks(), at, facing(up, front), size);
  }

  lamp(at: V3, reach: number, most: number, more: Pick<Lamp, "toward" | "half" | "pane" | "ink"> = {}): this { this.lamps.push({ at, reach, most, ...more }); return this; }
  /** The rock she digs: its side toward her about `x`, and in it ore, each so far `up`, so far `along` from her row, away from the viewer, and so large. */
  rock(x: number, ore: readonly (readonly [up: number, along: number, size: number])[] = [], ink: string = I.bluesilver): this {
    const u = 9;
    for (let j = 0; j < 8; j++) for (let i = -7; i <= 7; i++) {
      const n = noise(i, j, 5);
      this.box(I.slate, [x+u/2-(n%4)*1.6, u/2+j*u, i*u+(j%2)*4], [u,u,u], "rock", n%5 === 0 ? -4 : -(n%3));
    }
    for (const [up, along, size] of ore) {
      this.box(ink, [x-4,up,along], [size,size,size], "steel", 1);
      this.box(I.rime, [x-4-size*.36,up+size*.2,along-size*.2], [size*.5,size*.42,size*.42], "glass");
    }
    return this;
  }
  /** What flies off where something strikes: `many` chips as far as `reach` from `at`, toward `way` or to every side. `seed`: another throw of the same. */
  chips(inks: readonly string[], at: V3, many: number, reach: number, size = 1.4, way: V3 = [0,0,0], seed = 1): this {
    const chance = (i: number) => noise(i, seed, 23)%1000/500-1;
    for (let i = 0; i < many; i++) {
      const out = unit(past([chance(i*4), chance(i*4+1), chance(i*4+2)], way, 1.2)), far = reach*(.45+.55*Math.abs(chance(i*4+3)));
      this.box(inks[i%inks.length]!, past(at, out, far), [size,size,size].map(n => n*(.6+.6*Math.abs(chance(i*7+9)))) as unknown as V3, "glass", 0, out, cross(out, [.3,.5,.8]));
    }
    return this;
  }
  /** The dark on the floor under what stands there. */
  shadow(x: number, z: number, wide: number): this { this.shadows.push({ x, z, wide }); return this; }
  /** Rings of light in the sky about what is at `at`, the widest `wide` cells across there. */
  halo(at: V3, wide: number, ink: string): this { this.halos.push({ at, wide, ink }); return this; }
  /** The light of a lamp in the air, from `at` to `to`, where it is `wide` cells across. */
  beam(at: V3, to: V3, wide: number, ink: string): this { this.beams.push({ at, to, wide, ink }); return this; }
  /** A floor, or a roof over an eye that is under it, laid of blocks `unit` across as far as `reach` from her. */
  level(ink: string, y = 0, { unit = 6, grain = "rock", light = 0, reach = 150 }: { readonly unit?: number; readonly grain?: Grain; readonly light?: number; readonly reach?: number } = {}): this {
    this.levels.push({ y, unit, ink, grain, light, reach });
    return this;
  }
  /** Hills of blocks all round her, `far` off and about `high` at the most. */
  ridge(ink: string, far = 110, high = 26): this {
    const n = 48, wide = far*2*Math.PI/n;
    for (let i = 0; i < n; i++) {
      const a = i*2*Math.PI/n, h = high*(.55+.2*Math.sin(a*3+1)+.12*Math.sin(a*7))+(noise(i, 7)%3)*wide*.2, out: V3 = [Math.cos(a),0,Math.sin(a)];
      this.box(ink, [out[0]*far, h/2, out[2]*far], [wide,h,wide], "bed", -1-noise(i, 3)%2, [0,1,0], out);
    }
    return this;
  }

  private put(blocks: readonly Block[], at: V3, axes: Axes, size = 1, from: V3 = [0,0,0]): this {
    for (const b of blocks) this.lay({ ...b, middle: past(at, turned(axes, less(b.middle, from)), size), axes: b.axes.map(a => turned(axes, a)) as unknown as Axes, half: b.half.map(h => h*size) as unknown as V3 });
    return this;
  }
  private lay(b: Block): this { this.blocks.push(b); return this; }
}

/** Nothing nearer than this is seen, in cells: the eye is not inside what it looks at. */
const NEAR = 1;
/** How much farther off a thing is than what has the moon's edge before it, in cells. */
const EDGE = 5;
/** How much of a lamp's colour is on what it lights, for each step it brightens it by. */
const WARM = .06;
/** Where a place is in the picture, and how far off. */
type Seen = { readonly t: number; readonly x: number; readonly y: number };
/** By how much a block goes before one that was laid earlier, in cells. */
const LAID = 1e-4;
/** The skins' small joints, in the picture's own pixels, as `Model.standing` has them. */
const SEAM = 5;

/** The picture: `tall` rows of it from `under` its foot are what the shot is set for, and the rest is more of the same. */
export type Window = { readonly w: number; readonly h: number; readonly tall: number; readonly under: number };

/** The scene as `eye` sees it, a few blocks at each step. */
export function* seen(scene: Scene, eye: Eye, { w, h, tall, under }: Window, [sky, low]: Behind, light: Light = {}): Generator<void, Raster> {
  const gaze = less(eye.to, eye.at), F = unit(gaze), f = tall/eye.high*Math.hypot(...gaze);
  const R = unit(cross(eye.up ?? [0,1,0], F)), U = cross(F, R), midX = w/2+.01, midY = h-under-tall/2+.01;
  const behind = light.from === "behind", dark = behind ? 8 : light.dark ?? 0;
  const r = new Raster(w, h), size = w*h;
  const depth = new Float32Array(size).fill(Infinity), level = new Int8Array(size), inks: (readonly string[] | undefined)[] = new Array(size);
  // The plane each pixel's face lies in, for what stands out over it.
  const faces: V3[] = [], face = new Int16Array(size);
  const across = (t: number) => f/t;
  /** The light on a face that looks along `n`: from above and over the eye's left shoulder. */
  const shade = (n: V3): number => {
    const x = dot(n, R), y = n[1];
    return Math.round((y > 0 ? 2*y : 3*y)+(x > 0 ? -4*x : -x)*(1-Math.abs(y)));
  };
  const cones = scene.lamps.map(l => {
    if (l.toward === undefined) return null;
    const way = unit(l.toward), side = unit(cross([0,1,0], way));
    return { way, side, up: cross(way, side), wide: Math.tan((l.half ?? 20)*Math.PI/180), pane: l.pane === true };
  });
  /** The colour of the lamp that `lit` found the brightest, if it has one, and how much of it is on what it lights. */
  let glow: string | undefined, much = 0;
  const lit = (n: V3, X: number, Y: number, Z: number): number => {
    let most = 0;
    glow = undefined;
    for (const [i, l] of scene.lamps.entries()) {
      const a = l.at[0]-X, b = l.at[1]-Y, c = l.at[2]-Z, d = Math.sqrt(a*a+b*b+c*c), near = 1-d/l.reach, cone = cones[i];
      if (near <= 0) continue;
      if (cone) {
        const to: V3 = [-a, -b, -c], u = Math.abs(dot(to, cone.side)), v = Math.abs(dot(to, cone.up));
        if ((cone.pane ? Math.max(u, v) : Math.hypot(u, v)) > cone.wide*dot(to, cone.way)) continue;
      }
      const here = Math.ceil(l.most*near*Math.max(.35, (a*n[0]+b*n[1]+c*n[2])/(d || 1)));
      if (here > most) { most = here; glow = l.ink; much = Math.min(.5, here*WARM); }
    }
    return most;
  };

  // The nearest first, so that what is hidden costs little.
  const order = scene.blocks.map((b, n) => {
    const to = less(eye.at, b.middle), { axes, half } = b;
    // Where it is in the picture, by its eight corners.
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, front = Infinity, back = -Infinity;
    for (let c = 0; c < 8; c++) {
      const q = less(turned(axes, [c&1 ? half[0] : -half[0], c&2 ? half[1] : -half[1], c&4 ? half[2] : -half[2]]), to), t = dot(q, F);
      front = Math.min(front, t);
      back = Math.max(back, t);
      const k = f/Math.max(t, NEAR), x = midX+dot(q, R)*k, y = midY-dot(q, U)*k;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    const near = front <= NEAR;
    return { b, n, to, front, back, left: near ? 0 : Math.max(0, Math.floor(x0)), right: near ? w : Math.min(w, Math.ceil(x1)), top: near ? 0 : Math.max(0, Math.floor(y0)), foot: near ? h : Math.min(h, Math.ceil(y1)) };
  }).filter(o => o.back > NEAR && o.left < o.right && o.top < o.foot).sort((a, b) => a.front-b.front);
  yield;

  for (const [i, { b, n, to, front, left, right, top, foot }] of order.entries()) {
    if (i%16 === 15) yield;
    const { axes, half } = b;
    // Of two faces in one plane the later laid is seen, whole.
    const over = n*LAID;
    const { ink, grain, light: own, seed } = b, colors = ramp(ink), s = across(Math.max(NEAR, -dot(to, F)));
    const [a0, a1, a2] = axes, [h0, h1, h2] = half, o0 = dot(a0, to), o1 = dot(a1, to), o2 = dot(a2, to);
    const f0 = dot(a0, F), f1 = dot(a1, F), f2 = dot(a2, F), r0 = dot(a0, R)/f, r1 = dot(a1, R)/f, r2 = dot(a2, R)/f, u0 = dot(a0, U)/f, u1 = dot(a1, U)/f, u2 = dot(a2, U)/f;
    const skins = [tile(grain, seed+1), tile(grain === "grain" ? "end" : grain, seed+2), tile(grain, seed)] as const;
    const first = faces.length, glows = grain === "glass", steps: number[] = [];
    for (const a of axes) for (const way of [-1, 1]) {
      const n: V3 = [a[0]*way, a[1]*way, a[2]*way];
      faces.push(n);
      steps.push(10+own+shade(n)-(glows ? 0 : dark));
    }
    const seams = !glows, wide = [2*h0*s, 2*h1*s, 2*h2*s] as const, pools = scene.lamps.length > 0;
    for (let j = top; j < foot; j++) {
      const sy = midY-j-.5;
      let at = j*w+left;
      for (let i = left; i < right; i++, at++) {
        if (front-over >= depth[at]!) continue;
        const sx = i+.5-midX, d0 = f0+r0*sx+u0*sy, d1 = f1+r1*sx+u1*sy, d2 = f2+r2*sx+u2*sy;
        const p0 = (-o0-(d0 > 0 ? h0 : -h0))/d0, q0 = (-o0+(d0 > 0 ? h0 : -h0))/d0;
        const p1 = (-o1-(d1 > 0 ? h1 : -h1))/d1, q1 = (-o1+(d1 > 0 ? h1 : -h1))/d1;
        const p2 = (-o2-(d2 > 0 ? h2 : -h2))/d2, q2 = (-o2+(d2 > 0 ? h2 : -h2))/d2;
        const by = p0 > p1 ? p0 > p2 ? 0 : 2 : p1 > p2 ? 1 : 2, near = by === 0 ? p0 : by === 1 ? p1 : p2;
        if (near < NEAR || near-over >= depth[at]! || near >= q0 || near >= q1 || near >= q2) continue;
        const l0 = (o0+near*d0+h0)*s, l1 = (o1+near*d1+h1)*s, l2 = (o2+near*d2+h2)*s;
        const u = Math.max(0, Math.floor(by === 0 ? l2 : l0)), v = Math.max(0, Math.floor(by === 1 ? l2 : l1));
        const side = 2*by+((by === 0 ? d0 : by === 1 ? d1 : d2) > 0 ? 0 : 1);
        let step = steps[side]!+texels[skins[by]!+(v%TILE)*TILE+u%TILE]!;
        if (seams && (wide[by === 0 ? 2 : 0]! >= SEAM && u%SEAM === 0 || wide[by === 1 ? 2 : 1]! >= SEAM && v%SEAM === 0)) step -= 1;
        if (pools) step += lit(faces[first+side]!, eye.at[0]+near*(F[0]+(R[0]*sx+U[0]*sy)/f), eye.at[1]+near*(F[1]+(R[1]*sx+U[1]*sy)/f), eye.at[2]+near*(F[2]+(R[2]*sx+U[2]*sy)/f));
        depth[at] = near-over;
        level[at] = step;
        inks[at] = pools && glow !== undefined && !glows ? ramp(tinted(ink, glow, much)) : colors;
        face[at] = first+side;
      }
    }
  }
  yield;

  // What stands is told from the floor it stands on by its face.
  const stands = faces.length;
  for (const { y, unit: u, ink, grain, light: own, reach } of scene.levels) {
    const colors = ramp(ink), n: V3 = [0, eye.at[1] > y ? 1 : -1, 0], over = y-eye.at[1], id = faces.push(n)-1, step = 10+own+shade(n)-dark;
    for (let j = 0, at = 0; j < h; j++) for (let i = 0; i < w; i++, at++) {
      const sx = (i+.5-midX)/f, sy = (midY-j-.5)/f, t = over/(F[1]+R[1]*sx+U[1]*sy);
      if (!(t > NEAR) || t >= depth[at]!) continue;
      const X = eye.at[0]+t*(F[0]+R[0]*sx+U[0]*sy), Z = eye.at[2]+t*(F[2]+R[2]*sx+U[2]*sy);
      if (X*X+Z*Z > reach*reach) continue;
      const row = Math.floor(Z/u), x = X/u+(row&1)*.5, col = Math.floor(x), k = across(t), px = (x-col)*u*k, pz = (Z/u-row)*u*k, seed = noise(col, row);
      let under = 0;
      if (y === 0) for (const s of scene.shadows) under = Math.max(under, 5-Math.floor(10*Math.hypot(X-s.x, Z-s.z)/s.wide));
      // Its skin is as fine as the picture there, and gone where it lies too flat to be seen.
      const flat = Math.abs(over)/t*k < .9;
      depth[at] = t;
      level[at] = step-under-seed%3+(flat ? 0 : texels[tile(grain, seed)+(Math.floor(pz)%TILE)*TILE+Math.floor(px)%TILE]!)-(px < 1 || pz < 1 ? 2 : 0)+(scene.lamps.length > 0 ? lit(n, X, y, Z) : 0);
      inks[at] = scene.lamps.length > 0 && glow !== undefined ? ramp(tinted(ink, glow, much)) : colors;
      face[at] = id;
    }
    yield;
  }

  // The sky where nothing stands before it, in bands told from the horizon, and the rings of its lights.
  const mid = ramp(sky)[11]!, rings = scene.halos.flatMap(({ at, wide, ink }) => {
    const to = less(at, eye.at), t = dot(to, F);
    if (t <= NEAR) return [];
    const x = Math.round(midX+dot(to, R)*across(t)), y = Math.round(midY-dot(to, U)*across(t));
    return ([[.38, 10], [.57, 7], [.77, 4], [1, 2]] as const).map(([part, step]) => ({ x, y, far: Math.round(part*wide/2*across(t)), ink: ramp(ink)[step]! }));
  });
  for (let j = 0, at = 0; j < h; j++) for (let i = 0; i < w; i++, at++) {
    if (inks[at] !== undefined) continue;
    const ring = rings.find(o => Math.abs(j-o.y) <= o.far && Math.abs(i-o.x) <= Math.floor(Math.sqrt(o.far**2-(j-o.y)**2)/2)*2);
    if (ring !== undefined) {
      r.pixels[at] = ring.ink;
      continue;
    }
    const sx = (i+.5-midX)/f, sy = (midY-j-.5)/f, X = F[0]+R[0]*sx+U[0]*sy, Z = F[2]+R[2]*sx+U[2]*sy, up = (F[1]+R[1]*sx+U[1]*sy)/Math.sqrt(X*X+Z*Z)*f/tall;
    r.pixels[at] = up < .24 ? low : up < .5 ? mid : sky;
  }
  yield;

  const moon = light.moon, moonX = moon === undefined ? 0 : midX+dot(less(moon.at, eye.at), R)*across(dot(less(moon.at, eye.at), F));
  // What stands out over a face throws its edge on it (`Raster.contact`); and before a light all that is black has a lit rim.
  for (let j = 0, at = 0; j < h; j++) for (let i = 0; i < w; i++, at++) {
    const colors = inks[at];
    if (colors === undefined) continue;
    let step = level[at]!;
    // Only what is of lit glass is as bright as ever there.
    if (behind) { if (step < 8) step = j > 0 && inks[at-w] === undefined || i > 0 && inks[at-1] === undefined ? 7 : Math.max(0, Math.min(scene.lamps.length > 0 ? 7 : 1, step-3)); }
    else {
      const t = depth[at]!, n = faces[face[at]!]!, sx = i+.5-midX, sy = midY-j-.5;
      // How fast a ray leaves the face's plane, by its place in the picture, and where this one meets it.
      const nF = dot(n, F), nR = dot(n, R)/f, nU = dot(n, U)/f, here = t*(nF+nR*sx+nU*sy)+2*t/f;
      const covers = (k: number, x: number, y: number) => depth[k]! < t && depth[k]!*(nF+nR*x+nU*y) > here;
      if (i > 0 && covers(at-1, sx-1, sy) || i < w-1 && covers(at+1, sx+1, sy) || j > 0 && covers(at-w, sx, sy+1) || j < h-1 && covers(at+w, sx, sy-1)) step -= 2;
    }
    r.pixels[at] = colors[Math.max(0, Math.min(15, step))]!;
    if (moon !== undefined && step < 10 && face[at]! < stands) {
      const beside = i < moonX ? at+1 : at-1, far = depth[at]!+EDGE;
      if (j > 0 && depth[at-w]! > far) r.pixels[at] = tinted(r.pixels[at]!, moon.ink, .62);
      else if (i > 0 && i < w-1 && depth[beside]! > far) r.pixels[at] = tinted(r.pixels[at]!, moon.ink, .4);
    }
  }
  for (const b of scene.beams) {
    const [from, to] = [b.at, b.to].map(p => { const v = less(p, eye.at), t = dot(v, F); return { t, x: midX+dot(v, R)*across(t), y: midY-dot(v, U)*across(t) }; }) as [Seen, Seen];
    const long = Math.hypot(to.x-from.x, to.y-from.y), ax = (to.x-from.x)/long, ay = (to.y-from.y)/long, end = b.wide/2*across(to.t);
    for (let j = 0, at = 0; j < h; j++) for (let i = 0; i < w; i++, at++) {
      const x = i+.5-from.x, y = j+.5-from.y, u = (x*ax+y*ay)/long, off = Math.abs(y*ax-x*ay);
      if (u <= 0 || u > 1 || off > end*u || depth[at]! < from.t+(to.t-from.t)*u) continue;
      r.pixels[at] = tinted(r.pixels[at]!, b.ink, off < end*u*.6 ? .28 : .14);
    }
  }
  return r;
}
