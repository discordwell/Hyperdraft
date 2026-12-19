// One integer lattice for masonry, figures and equipment. A box is a run of adjacent
// solid cubes. Sample just the three visible faces, with one depth comparison per
// pixel, including where an arm crosses a handle or a beam runs into a wall.
import type { Size } from "../../../../packages/shell/src/game.ts";
import { INK, ramp } from "../skin.tsx";

export type Grain = "rock" | "bed" | "grain" | "end" | "hide" | "weave" | "glass" | "steel" | "leaf";
const TILE = 12;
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

const texels = atlas();
export const tile = (grain: Grain, seed: number) => (materials.indexOf(grain) * VARIANTS + (seed & 3)) * TILE * TILE;

// The owner, 2026-12-19 (LN471). Both horizontal axes must be visible.
// Project X one across and a quarter down, Z five eighths across and half up.
// The icon slots with hand-placed face marks keep a square front elevation.
type View = { x: number; y: number; cell: number };
type Light = { x: number; y: number; z: number; radius: number };

export class Raster {
  private readonly view?: View;
  private readonly lights: Light[] = [];
  readonly w: number;
  readonly h: number;
  readonly pixels: string[];
  private readonly occluded: string[] = [];
  private readonly depth: Float32Array;

  constructor(w: number, h: number, view?: View) {
    if (view) this.view = view;
    this.w = w;
    this.h = h;
    this.pixels = new Array<string>(w * h).fill("");
    this.depth = new Float32Array(w * h);
    this.layer();
  }

  // Start a nearer plane of the scenery, without clearing the image behind it.
  layer() { this.depth.fill(Infinity); }

  /** Flat bands in the sky, or surface details. Like boxes, y grows up from the foot. */
  fill(x: number, y: number, w: number, h: number, ink: string) {
    const left = Math.max(0, x), right = Math.min(this.w, x + w);
    if (left >= right) return;
    for (let j = Math.max(0, y); j < Math.min(this.h, y + h); j++) {
      const at = (this.h - j - 1) * this.w;
      this.pixels.fill(ink, at + left, at + right);
    }
  }

  lamp(x: number, y: number, z: number, radius: number) {
    this.lights.push({ x, y, z, radius });
  }

  // At an inside corner the nearer return blocks the sky. The depth of a
  // flat top changes by less than two per sample, so open faces stay clean.
  contact(): this {
    const { w, depth, pixels } = this;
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
    return this;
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
    const colors = ramp(ink);
    const face = tile(grain, seed), side = tile(grain, seed + 1), lid = tile(grain === "grain" ? "end" : grain, seed + 2);
    for (let j = bottom; j < t; j++) {
      let at = (this.h-j-1)*this.w+left;
      for (let i = left; i < r; i++, at++) {
        const sx = i+.5-ox, sy = j+.5-oy+sx*tilt;
        const dx = (sx-right)/turn, dy = (sy-top)/climb;
        const hit = Math.max(z, dx, dy);
        if (hit >= end || hit > this.depth[at]!) continue;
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
          if (q < 1) pool = Math.max(pool, Math.ceil(6*(1-Math.sqrt(q))));
        }
        level += pool;
        if (view) this.occluded[at] = colors[Math.max(0, Math.min(15, 8 + level))]!;
        this.pixels[at] = colors[Math.max(0, Math.min(15, 10 + level))]!;
        this.depth[at] = hit;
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
  private readonly parts: Parameters<Raster["box"]>[] = [];
  private x = 0;
  private y = 0;
  private z = 0;

  add(ink: string, x: number, y: number, z: number, w: number, h: number, d: number, grain: Grain = "rock", light = 0) {
    this.parts.push([x + this.x, y + this.y, z + this.z, w, h, d, ink, grain, light, this.parts.length]);
  }

  joint(x: number, y: number, z: number, build: () => void) {
    this.x += x; this.y += y; this.z += z;
    build();
    this.x -= x; this.y -= y; this.z -= z;
  }

  // Reflect the actual solids so the side of Wren's face, pack and tool
  // visible to the camera changes too. All models keep the same depth axis.
  private solids(right: boolean, scale: number) {
    const snap = (n: number) => Math.round(n * scale);
    const span = (p: number, n: number) => Math.max(1, snap(p+n) - snap(p));
    return this.parts.map(([x,y,z,w,h,d,...ink]): Parameters<Raster["box"]> => {
      const width = span(x,w);
      return [right ? -snap(x)-width : snap(x), snap(y), snap(z), width, span(y,h), span(z,d), ...ink];
    });
  }

  place(r: Raster, x: number, y: number, z: number, right = false) {
    for (const [a,b,c,...part] of this.solids(right,1)) r.box(x+a,y+b,z+c,...part);
  }

  project(right = false, scale = 1): Raster {
    const cubes = this.solids(right,scale);
    let left = Infinity, bottom = Infinity, top = -Infinity, end = -Infinity;
    for (const [x,y,z,w,h,d] of cubes) {
      left = Math.min(left, Math.floor(x + z*5/8));
      bottom = Math.min(bottom, Math.floor(y - (x+w)/4 + z/2));
      end = Math.max(end, Math.ceil(x+w + (z+d)*5/8));
      top = Math.max(top, Math.ceil(y+h - x/4 + (z+d)/2));
    }
    const r = new Raster(end-left, top-bottom, { x: -left, y: -bottom, cell: 5 });
    for (const [x,y,z,w,h,d,ink,grain] of cubes) {
      if (grain === "glass" && ink === INK.lamp && w*h >= 5) r.lamp(x+w/2,y+h/2,z,8);
    }
    for (const cube of cubes) r.box(...cube);
    return r.contact();
  }
}
