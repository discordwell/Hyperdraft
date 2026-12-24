// One integer lattice for masonry, figures and equipment. A box is a run of adjacent
// solid cubes. Sample just the three visible faces, with one depth comparison per
// pixel, including where an arm crosses a handle or a beam runs into a wall.
import type { Size } from "../../../../packages/shell/src/game.ts";
import { INK, ramp } from "../skin.tsx";

export type Grain = "rock" | "bed" | "grain" | "end" | "hide" | "weave" | "glass" | "steel" | "leaf";
export const TILE = 12;
const VARIANTS = 4;
const materials: Grain[] = ["rock", "bed", "grain", "end", "hide", "weave", "glass", "steel", "leaf"];

/** Stable integer noise independent of the order boxes are visited or clipped. */
export function noise(x: number, y = 0, seed = 0): number {
  let n = Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(seed, 83492791);
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
  return (n ^ (n >>> 16)) >>> 0;
}

// One atlas of light offsets, shared by all inks. Each tile repeats on the grid.
// Use clusters of adjoining texels so a chip of stone survives a small viewport.
function atlas() {
  const data = new Int8Array(materials.length * VARIANTS * TILE * TILE);
  materials.forEach((material, m) => {
    for (let v = 0; v < VARIANTS; v++) {
      const start = (m * VARIANTS + v) * TILE * TILE;
      for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
        const rand = noise(x, y, 11 + v);
        const speck = rand % 11 === 0 ? 1 : rand % 7 === 1 ? -1 : 0;
        const cluster = (w: number, h: number) => noise(Math.floor((x + v) / w), Math.floor(y / h), 41 + v) % 5;
        let step = 0;
        switch (material) {
          case "rock": step = (cluster(3, 2) === 1 ? -1 : cluster(2, 3) === 0 ? 1 : 0) + speck; break;
          case "bed": step = (y === 4 || y === 9 ? -1 : 0) + (cluster(5, 1) === 0 ? -1 : speck); break;
          case "grain": step = (noise(x, v) % 3 - 1) + (cluster(1, 5) === 0 ? -1 : speck); break;
          case "end": step = Math.max(Math.abs(x - 6), Math.abs(y - 5)) % 3 - 1 + speck; break;
          case "hide": step = (cluster(2, 3) === 0 ? -1 : cluster(1, 3) === 2 ? 1 : 0) + speck; break;
          case "weave": step = ((x + y) % 4 === 0 ? -1 : 0) + speck; break;
          case "glass": step = (x + y) % 7 < 2 ? 4 : (x + y) % 5 === 0 ? -2 : 0; break;
          case "steel": step = (x + y + v) % 7 < 2 ? 2 : speck; break;
          case "leaf": step = cluster(2, 2) - 2 + speck; break;
        }
        data[start + y * TILE + x] = step;
      }
    }
  });
  return data;
}

export const texels = atlas();
export const tile = (grain: Grain, seed: number) => (materials.indexOf(grain) * VARIANTS + (seed & 3)) * TILE * TILE;

// The owner, 2026-12-19 (LN471). Both horizontal axes must be visible.
// Project X one across and a quarter down, Z five eighths across and half up.
// The icon slots with hand-placed face marks keep a square front elevation.
type View = { x: number; y: number; cell: number };
export type V3 = readonly [number, number, number];
/** Where a turned part's own lattice lies: its corner and its three axes, each of length one. */
export type Frame = { readonly o: V3; readonly axes: readonly [V3, V3, V3] };
const through = (f: Frame, [x,y,z]: V3, o: V3 = [0,0,0]): V3 => [0,1,2].map(k => o[k]! + f.axes[0][k]!*x + f.axes[1][k]!*y + f.axes[2][k]!*z) as unknown as V3;
type Light = { x: number; y: number; z: number; radius: number; most: number };
type Cells = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
export type Open = (x: number, y: number) => boolean;
/** What lives by its box alone, as lives.ts reads it off the painting. */
export type Kind = "lamp" | "light" | "breath" | "window" | "fire" | "smoke" | "star" | "tuft" | "dust" | "drip" | "runs" | "pool" | "mole" | "beetle" | "cloth" | "glint" | "moth";
/** How a thing goes to and fro: all of it by a cell to each side but its uppermost `holds` rows, the rope; one that is `blown` lies on the wind from its right, and its free side goes up and down. */
export type Hangs = { readonly what: "hangs"; readonly holds: number; readonly blown?: true };
/** How a wheel goes round (places/rig.ts): as it was painted, and what lit it then. */
export type Turns = { readonly what: "turns"; readonly wheel: Wheel };
export type Wheel = { readonly at: V3; readonly radius: number; readonly deep: number; readonly turn: number };
/** How a part of a picture lives. `dims`: the light about a point of the picture sinks by so many tones at most, as far as it reaches (places/light.ts `glow`), and never rises. `glints`: flecks of it, `long` cells each and `by` tones lighter, one in `apart` cells of a row, go a cell in every `each` steps, along it, every second row the other way or `one` way all, or `down`. `drifts`: `many` specks, of one cell to `size` across, go through it, a cell in every `each` steps, down or `up`, between two columns at its top and two at its foot. `falls`: grains of an ink run down it, or one `drop` gathers and falls. */
export type Stirs =
  | { readonly what: "dims"; readonly most: number; readonly about: readonly [x: number, up: number]; readonly reach: number; readonly flat?: number }
  | { readonly what: "glints"; readonly long: number; readonly apart: number; readonly by: number; readonly each: number; readonly goes?: "one" | "down" }
  | { readonly what: "drifts"; readonly many: number; readonly ink: string; readonly size: number; readonly each: number; readonly sways: number; readonly top: readonly [number, number]; readonly foot: readonly [number, number]; readonly up?: true }
  | { readonly what: "falls"; readonly ink: string; readonly drop?: true };
/** One that says how it lives, all of it plain data, since a picture may be painted in a worker. `seen`: what the picture showed in its box when that was said, row by row; where it shows another ink in the end, something stands before it. `bare`: what is behind each of its own cells, and "" beside them. */
export type Moves = Cells & { readonly seen: string[] } & (Stirs | ((Hangs | (Turns & { readonly lit: readonly Light[]; readonly view: View })) & { readonly bare: string[] }));
/** One that its box says all of. A `light` is a lamp of another picture, laid over this one. `under`: each ink in its box that a light of the place has changed (places/light.ts `shine`), and what it was before. */
export type ByBox = { [K in Kind]: Cells & { readonly what: K; under?: Record<string, string>; /** Whether a cell of the picture is open to it, for one that something stands before. */ readonly open?: Open } }[Kind];
/** A thing in a picture that lives (lives.ts), and the cells it takes there, from the left and the top. */
export type Lives = ByBox | Moves;
export const moving = (o: Lives): o is Moves => "seen" in o;

export class Raster {
  private readonly view?: View;
  private readonly lights: Light[] = [];
  /** What of the picture lives, as its painters say. A tool that shows the picture alone has it stand still. */
  readonly living: Lives[] = [];
  readonly w: number;
  readonly h: number;
  readonly pixels: string[];
  /** Each solid cell's ink where something nearer shuts it in, for `contact`. */
  private occluded: string[] = [];
  /** How far from the eye each cell's solid is, while it is painted; none before the first one and once it is `finished`. */
  private far: Float32Array | null = null;

  constructor(w: number, h: number, view?: View) {
    if (view) this.view = view;
    this.w = w;
    this.h = h;
    this.pixels = new Array<string>(w * h).fill("");
  }

  private get depth(): Float32Array { return this.far ??= new Float32Array(this.w * this.h).fill(Infinity); }

  // Start a nearer plane of the scenery, without clearing the image behind it.
  layer() { this.far?.fill(Infinity); }

  /**
   * Lets go of what only its painters needed: a picture is kept for as long as it may be shown again. Measured over a run
   * (2026-12-24): of some 380 pictures kept, 12 MB of depths nobody read, and half as much again of shut-in inks.
   */
  finished() {
    [this.far, this.occluded] = [null, []];
    if (this.brief) this.pixels.length = 0;
  }
  /** Whether nobody reads its cells either once it is shown: one of the few small pictures of a thing that lives (lives.ts). */
  brief = false;

  /** Flat bands in the sky, or surface details. Like boxes, y grows up from the foot. */
  fill(x: number, y: number, w: number, h: number, ink: string) {
    const left = Math.max(0, x), right = Math.min(this.w, x + w);
    if (left >= right) return;
    for (let j = Math.max(0, y); j < Math.min(this.h, y + h); j++) {
      const at = (this.h - j - 1) * this.w;
      this.pixels.fill(ink, at + left, at + right);
    }
  }

  /** A lamp, and by how many steps of light it brightens what stands beside it (`most`). */
  lamp(x: number, y: number, z: number, radius: number, most = 6) {
    this.lights.push({ x, y, z, radius, most });
  }

  // At an inside corner the nearer return blocks the sky. The depth of a
  // flat top changes by less than two per sample, so open faces stay clean.
  contact(): this {
    const { w, depth, pixels } = this, moves = this.living.filter(moving), was = moves.length > 0 ? pixels.slice() : pixels;
    for (let i = 0; i < depth.length; i++) {
      const here = depth[i]!;
      if (!Number.isFinite(here)) continue;
      let steps = 0;
      if (i % w && depth[i-1]! < here-2) steps++;
      if (i % w < w-1 && depth[i+1]! < here-2) steps++;
      if (depth[i-w]! < here-2) steps++;
      if (depth[i+w]! < here-2) steps++;
      if (steps) pixels[i] = this.occluded[i]!;
    }
    for (const o of moves) this.each(o, (at, i) => { if (was[at] === o.seen[i]) o.seen[i] = pixels[at]!; });
    return this;
  }

  /** What was painted in this box lives. */
  lives(what: Kind, x: number, y: number, z: number, w: number, h: number, d: number) {
    const { x: ox, y: oy } = this.view ?? { x: 0, y: 0 }, [turn, tilt, rise] = this.view ? [5/8, .25, .5] : [.5, 0, 3/8];
    const left = Math.max(0, Math.floor(ox+x+z*turn)), right = Math.min(this.w, Math.ceil(ox+x+w+(z+d)*turn));
    const bottom = Math.max(0, Math.floor(oy+y-(x+w)*tilt+z*rise)), top = Math.min(this.h, Math.ceil(oy+y+h-x*tilt+(z+d)*rise));
    if (left < right && bottom < top) this.living.push({ what, x: left, y: this.h-top, w: right-left, h: top-bottom });
  }

  /** Each cell of a box that the picture has, by where it is in the picture and in the box. */
  private each({ x, y, w, h }: Cells, of: (at: number, i: number) => void) {
    for (let j = Math.max(0, -y); j < h && y+j < this.h; j++) for (let i = Math.max(0, -x); i < w && x+i < this.w; i++) of((y+j)*this.w+x+i, j*w+i);
  }
  private cells(box: Cells, from: readonly string[]): string[] {
    const cells = new Array<string>(box.w*box.h).fill("");
    this.each(box, (at, i) => { cells[i] = from[at]!; });
    return cells;
  }
  /** This part of the picture lives, `w` by `h` cells with the lowest left one at (`x`, `up`). What is painted there from now on stands before it. */
  stirs(how: Stirs, x: number, up: number, w: number, h: number) {
    const [left, foot] = [Math.round(x), Math.round(up)], box = { x: left, y: this.h-Math.round(up+h), w: Math.round(x+w)-left, h: Math.round(up+h)-foot };
    this.living.push({ ...box, seen: this.cells(box, this.pixels), ...how });
  }
  /** What `paint` paints is one thing, which hangs or turns. It is painted here as it always was. */
  moves(how: Hangs | Turns, paint: () => void) {
    const { w, h, pixels, depth } = this, was = pixels.slice();
    pixels.fill("");
    paint();
    let [left, right, top, foot, near] = [w, -1, h, -1, Infinity];
    pixels.forEach((ink, at) => {
      if (ink === "") { pixels[at] = was[at]!; was[at] = ""; return; }
      const x = at%w, y = Math.floor(at/w);
      [left, right, top, foot, near] = [Math.min(left, x), Math.max(right, x), Math.min(top, y), Math.max(foot, y), Math.min(near, depth[at]!)];
    });
    if (right < 0) return;
    // Room for it to move in, and one cell empty all round that.
    const box = { x: left-3, y: top-3, w: right-left+7, h: foot-top+7 }, bare = this.cells(box, was), seen = this.cells(box, pixels);
    // What stood nearer already stands before it, wherever it goes.
    this.each(box, (at, i) => { if (bare[i] === "" && depth[at]! < near) seen[i] = ""; });
    this.living.push(how.what === "hangs" ? { ...box, seen, bare, ...how } : { ...box, seen, bare, ...how, lit: [...this.lights], view: this.view ?? { x: 0, y: 0, cell: 0 } });
  }

  // Intersect the viewing ray with all three near planes. At depth t it
  // travels (-turn, -climb, 1) through the model. The last plane entered
  // selects both the visible surface and its texture coordinates.
  box(x: number, y: number, z: number, w: number, h: number, d: number, ink: string, grain: Grain = "rock", light = 0, seed = 0) {
    const view = this.view, ox = view?.x ?? 0, oy = view?.y ?? 0;
    const turn = view ? 5/8 : .5, tilt = view ? .25 : 0, rise = view ? .5 : 3/8;
    const climb = rise + turn*tilt;
    const end = z+d, right = x+w, top = y+h;
    const left = Math.max(0, Math.floor(ox+x+z*turn)), bottom = Math.max(0, Math.floor(oy+y-right*tilt+z*rise));
    const r = Math.min(this.w, Math.ceil(ox+right+end*turn)), t = Math.min(this.h, Math.ceil(oy+top-x*tilt+end*rise));
    if (left >= r || bottom >= t || w <= 0 || h <= 0 || d <= 0) return;
    const colors = ramp(ink), depth = this.depth;
    const face = tile(grain, seed), side = tile(grain, seed + 1), lid = tile(grain === "grain" ? "end" : grain, seed + 2);
    for (let j = bottom; j < t; j++) {
      let at = (this.h-j-1)*this.w+left;
      for (let i = left; i < r; i++, at++) {
        const sx = i+.5-ox, sy = j+.5-oy+sx*tilt;
        const dx = (sx-right)/turn, dy = (sy-top)/climb;
        const hit = Math.max(z, dx, dy);
        if (hit >= end || hit > depth[at]!) continue;
        const a = sx-hit*turn-x, b = sy-hit*climb-y;
        if (a < 0 || b < 0) continue;
        const above = hit === dy, turned = !above && hit === dx;
        const u = Math.floor(turned ? hit-z : a), v = Math.floor(above ? hit-z : b);
        const texel = texels[(above ? lid : turned ? side : face) + (v%TILE)*TILE + u%TILE]!;
        let level = light + texel + (above ? 2 : turned ? -4 : 0);
        if (view && view.cell && grain !== "glass") {
          // Mortar and the smaller joints in clothing and armour live on the
          // surface, never on the outside of the silhouette.
          const c = view.cell;
          const seam = (turned ? d : w) >= c && u%c === 0 || (above ? d : h) >= c && v%c === 0;
          if (seam) level -= c < 8 ? 1 : 3;
        }
        let pool = 0;
        for (const l of this.lights) {
          const q = ((x+a-l.x)**2 + (y+b-l.y)**2 + (hit-l.z)**2) / (l.radius*l.radius);
          if (q < 1) pool = Math.max(pool, Math.ceil(l.most*(1-Math.sqrt(q))));
        }
        level += pool;
        if (view) this.occluded[at] = colors[Math.max(0, Math.min(15, 8 + level))]!;
        this.pixels[at] = colors[Math.max(0, Math.min(15, 10 + level))]!;
        depth[at] = hit;
      }
    }
  }

  /**
   * A box turned to any angle: its middle, its three axes (each of length one) and half its size along each. A limb or
   * a tool in motion. The same ray as `box`, met with the box's own planes, so its texels stay on the part as it turns
   * and every face takes one step of light by where it looks.
   */
  turned(c: V3, axes: readonly [V3, V3, V3], half: V3, ink: string, grain: Grain = "rock", light = 0, seed = 0) {
    const view = this.view, ox = view?.x ?? 0, oy = view?.y ?? 0;
    const turn = view ? 5/8 : .5, tilt = view ? .25 : 0, rise = view ? .5 : 3/8;
    const climb = rise + turn*tilt;
    let wide = 0, high = 0;
    axes.forEach((a, k) => {
      wide += half[k]! * Math.abs(a[0] + a[2]*turn);
      high += half[k]! * Math.abs(a[1] - a[0]*tilt + a[2]*rise);
    });
    const midX = ox + c[0] + c[2]*turn, midY = oy + c[1] - c[0]*tilt + c[2]*rise;
    const left = Math.max(0, Math.floor(midX-wide)), r = Math.min(this.w, Math.ceil(midX+wide));
    const bottom = Math.max(0, Math.floor(midY-high)), t = Math.min(this.h, Math.ceil(midY+high));
    if (left >= r || bottom >= t) return;
    const colors = ramp(ink), depth = this.depth;
    const skins = [tile(grain, seed+1), tile(grain === "grain" ? "end" : grain, seed+2), tile(grain, seed)] as const;
    // Along each axis: how fast the ray crosses it, and the light on the face it comes in by.
    const speed = axes.map(a => -turn*a[0] - climb*a[1] + a[2]);
    const shade = axes.map((a, k) => {
      const s = speed[k]! > 0 ? -1 : 1, x = a[0]*s, y = a[1]*s;
      return Math.round((y > 0 ? 2*y : 3*y) + (x > 0 ? -4*x : -x));
    });
    const cell = view?.cell ?? 0;
    // One list for the whole box, as one made for each cell took a quarter of the time.
    const start = [0, 0, 0];
    for (let j = bottom; j < t; j++) {
      let at = (this.h-j-1)*this.w+left;
      for (let i = left; i < r; i++, at++) {
        const sx = i+.5-ox, sy = j+.5-oy+sx*tilt;
        let near = -Infinity, far = Infinity, by = 0;
        for (let k = 0; k < 3; k++) {
          const a = axes[k]!, h = half[k]!, f = speed[k]!;
          const e = a[0]*(sx-c[0]) + a[1]*(sy-c[1]) - a[2]*c[2];
          start[k] = e;
          if (Math.abs(f) < 1e-6) {
            if (Math.abs(e) > h) far = -Infinity;
            continue;
          }
          const p = (-e - Math.sign(f)*h)/f, q = (-e + Math.sign(f)*h)/f;
          if (p > near) { near = p; by = k; }
          if (q < far) far = q;
        }
        if (near >= far || near > depth[at]!) continue;
        const across = by === 0 ? 2 : 0, up = by === 1 ? 2 : 1;
        const u = Math.max(0, Math.floor(start[across]! + near*speed[across]! + half[across]!)), v = Math.max(0, Math.floor(start[up]! + near*speed[up]! + half[up]!));
        let level = light + shade[by]! + texels[skins[by]! + (v%TILE)*TILE + u%TILE]!;
        if (cell && grain !== "glass") {
          const seam = 2*half[across]! >= cell && u%cell === 0 || 2*half[up]! >= cell && v%cell === 0;
          if (seam) level -= cell < 8 ? 1 : 3;
        }
        const X = sx-near*turn, Y = sy-near*climb;
        let pool = 0;
        for (const p of this.lights) {
          const q = ((X-p.x)**2 + (Y-p.y)**2 + (near-p.z)**2) / (p.radius*p.radius);
          if (q < 1) pool = Math.max(pool, Math.ceil(p.most*(1-Math.sqrt(q))));
        }
        level += pool;
        if (view) this.occluded[at] = colors[Math.max(0, Math.min(15, 8 + level))]!;
        this.pixels[at] = colors[Math.max(0, Math.min(15, 10 + level))]!;
        depth[at] = near;
      }
    }
  }

  // SVG is the shell's Drawn contract. Batch horizontal runs into one path
  // per ink. The same texels feed canvas and the no-WebGL page.
  paths(): string {
    const paths = new Map<string, string>();
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w;) {
        const start = x, ink = this.pixels[y * this.w + x++]!;
        while (x < this.w && this.pixels[y * this.w + x] === ink) x++;
        if (ink) paths.set(ink, (paths.get(ink) ?? "") + `M${start} ${y}h${x - start}v1H${start}Z`);
      }
    }
    return Array.from(paths, ([ink, d]) => `<path fill="${ink}" d="${d}"/>`).join("");
  }

  svg(size: Size, aspect = "none"): string {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.max(1, Math.round(size.w))}" height="${Math.max(1, Math.round(size.h))}" viewBox="0 0 ${this.w} ${this.h}" preserveAspectRatio="${aspect}" shape-rendering="crispEdges">${this.paths()}</svg>`;
  }
}

/** Cache only the last few distinct sizes, including while dragging a window. */
export function cached<T>(limit: number, build: (key: string) => T): (key: string) => T {
  const items = new Map<string, T>();
  return key => {
    let value = items.get(key);
    if (value === undefined) {
      value = build(key);
      if (items.size >= limit) items.delete(items.keys().next().value!);
      items.set(key, value);
    }
    return value;
  };
}

/** Parts are measured in unit cubes. Positive z goes away from the viewer.
 * Moving a joint translates its entire subtree in whole steps. */
export class Model {
  private readonly parts: { readonly box: Parameters<Raster["box"]>; readonly frame: Frame | null }[] = [];
  private x = 0;
  private y = 0;
  private z = 0;
  private size = 1;
  private frame: Frame | null = null;
  private cut: readonly [left: number, right: number, foot: number, top: number] | null = null;

  add(ink: string, x: number, y: number, z: number, w: number, h: number, d: number, grain: Grain = "rock", light = 0) {
    const s = this.size;
    if (this.cut !== null) {
      const [left, right, foot, top] = this.cut, a = Math.max(left, x+this.x), b = Math.max(foot, y+this.y);
      [w, h] = [Math.min(right, x+this.x+w)-a, Math.min(top, y+this.y+h)-b];
      [x, y] = [a-this.x, b-this.y];
      if (w <= 0 || h <= 0) return;
    }
    this.parts.push({ box: [s*x + this.x, s*y + this.y, s*z + this.z, s*w, s*h, s*d, ink, grain, light, this.parts.length], frame: this.frame });
  }

  /** Of what `build` adds, square to this lattice and at its size, only what lies in this part of it: from `left` to `right` and from `foot` to `top`, told from (`x`, `y`). */
  within([left, right, foot, top]: readonly [number, number, number, number], [x, y]: readonly [number, number], build: () => void) {
    const was = this.cut;
    this.cut = [left+x, right+x, foot+y, top+y];
    build();
    this.cut = was;
  }

  /** What `build` adds, `size` times as large about the joint it stands in. */
  sized(size: number, build: () => void) {
    const was = this.size;
    this.size *= size;
    build();
    this.size = was;
  }

  /**
   * What `build` adds stands in a lattice of its own, turned to any angle (`turned`): a limb, a tool, a trunk that
   * leans. A frame inside a frame turns with it.
   */
  turn(frame: Frame, build: () => void) {
    const { x, y, z, size, frame: outer } = this;
    const o: V3 = [x + size*frame.o[0], y + size*frame.o[1], z + size*frame.o[2]];
    this.frame = outer === null ? { o, axes: frame.axes }
      : { o: through(outer, o, outer.o), axes: frame.axes.map(a => through(outer, a)) as unknown as Frame["axes"] };
    this.x = this.y = this.z = 0;
    build();
    Object.assign(this, { x, y, z, size, frame: outer });
  }

  joint(x: number, y: number, z: number, build: () => void) {
    this.x += x; this.y += y; this.z += z;
    build();
    this.x -= x; this.y -= y; this.z -= z;
  }

  // Reflect the actual solids so the side of Wren's face, pack and tool
  // visible to the camera changes too. All models keep the same depth axis.
  private solids(right: boolean, scale: number): Solid[] {
    const snap = (n: number) => Math.round(n * scale);
    const span = (p: number, n: number) => Math.max(1, snap(p+n) - snap(p));
    const side = right ? -1 : 1;
    return this.parts.map(({ box: [x,y,z,w,h,d,...ink], frame }): Solid => {
      if (frame !== null) {
        const [a,b,c] = through(frame, [x+w/2,y+h/2,z+d/2], frame.o);
        return {
          middle: [side*a*scale,b*scale,c*scale],
          axes: frame.axes.map(([p,q,r]) => [side*p,q,r]) as unknown as Frame["axes"],
          half: [w,h,d].map(n => Math.max(.5,n*scale/2)) as unknown as V3,
          ink,
        };
      }
      const width = span(x,w);
      return { box: [right ? -snap(x)-width : snap(x), snap(y), snap(z), width, span(y,h), span(z,d), ...ink] };
    });
  }

  /** Its blocks as they are, in its own cells and with nothing rounded, for an eye that stands anywhere (eye.ts). */
  blocks(): Block[] {
    return this.parts.map(({ box: [x,y,z,w,h,d,ink,grain = "rock",light = 0,seed = 0], frame }) => {
      const middle: V3 = [x+w/2,y+h/2,z+d/2];
      return { middle: frame === null ? middle : through(frame, middle, frame.o), axes: frame?.axes ?? SQUARE, half: [w/2,h/2,d/2], ink, grain, light, seed };
    });
  }

  place(r: Raster, x: number, y: number, z: number, right = false) {
    for (const s of this.solids(right,1)) {
      if ("box" in s) {
        const [a,b,c,...part] = s.box;
        r.box(x+a,y+b,z+c,...part);
      } else r.turned([x+s.middle[0],y+s.middle[1],z+s.middle[2]],s.axes,s.half,...s.ink);
    }
  }

  project(right = false, scale = 1): Raster {
    return this.stand(right,scale).raster;
  }

  /**
   * The model as it is seen, and where its own corner (0, 0, 0) lies in the picture, from the left and up from the
   * foot: a figure in motion is stood by that point, since its picture's width and foot change with its pose.
   */
  stand(right = false, scale = 1): Standing {
    const parts = this.standing(right,scale);
    for (;;) {
      const next = parts.next();
      if (next.done) return next.value;
    }
  }

  /** `stand`, a few of its boxes at each step, for whoever draws it between other things (stills.ts). */
  *standing(right = false, scale = 1): Generator<void, Standing> {
    const cubes = this.solids(right,scale);
    let left = Infinity, bottom = Infinity, top = -Infinity, end = -Infinity;
    for (const s of cubes) {
      if ("box" in s) {
        const [x,y,z,w,h,d] = s.box;
        left = Math.min(left, Math.floor(x + z*5/8));
        bottom = Math.min(bottom, Math.floor(y - (x+w)/4 + z/2));
        end = Math.max(end, Math.ceil(x+w + (z+d)*5/8));
        top = Math.max(top, Math.ceil(y+h - x/4 + (z+d)/2));
        continue;
      }
      const { middle: [x,y,z], axes, half } = s;
      const wide = axes.reduce((n,a,k) => n+half[k]!*Math.abs(a[0]+a[2]*5/8),0);
      const high = axes.reduce((n,a,k) => n+half[k]!*Math.abs(a[1]-a[0]/4+a[2]/2),0);
      left = Math.min(left, Math.floor(x+z*5/8-wide));
      end = Math.max(end, Math.ceil(x+z*5/8+wide));
      bottom = Math.min(bottom, Math.floor(y-x/4+z/2-high));
      top = Math.max(top, Math.ceil(y-x/4+z/2+high));
    }
    const r = new Raster(end-left, top-bottom, { x: -left, y: -bottom, cell: 5 });
    for (const s of cubes) {
      if ("box" in s) {
        const [x,y,z,w,h,,ink,grain] = s.box;
        if (grain === "glass" && ink === INK.lamp && w*h >= 5) r.lamp(x+w/2,y+h/2,z,8);
      } else if (s.ink[1] === "glass" && s.ink[0] === INK.lamp && 4*s.half[0]*s.half[1] >= 5) r.lamp(...s.middle,8);
    }
    for (const [i,s] of cubes.entries()) {
      if (i%12 === 11) yield;
      if ("box" in s) r.box(...s.box);
      else r.turned(s.middle,s.axes,s.half,...s.ink);
    }
    return { raster: r.contact(), x: -left, y: -bottom };
  }
}

const SQUARE: Frame["axes"] = [[1,0,0],[0,1,0],[0,0,1]];
/** One block of a model: its middle, its three axes, each of length one, and half its size along each. */
export type Block = { readonly middle: V3; readonly axes: Frame["axes"]; readonly half: V3; readonly ink: string; readonly grain: Grain; readonly light: number; readonly seed: number };
type Skinned = readonly [ink: string, grain?: Grain | undefined, light?: number | undefined, seed?: number | undefined];
type Solid = { readonly box: Parameters<Raster["box"]> } | { readonly middle: V3; readonly axes: Frame["axes"]; readonly half: V3; readonly ink: Skinned };
export type Standing = { readonly raster: Raster; readonly x: number; readonly y: number };
