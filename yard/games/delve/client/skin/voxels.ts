// One integer lattice for masonry, figures and equipment. A box is a run of adjacent
// solid cubes. Sample just the three visible faces, with one depth comparison per
// pixel, including where an arm crosses a handle or a beam runs into a wall.
import type { Size } from "../../../../packages/shell/src/game.ts";
import { ramp } from "../skin.tsx";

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

export class Raster {
  readonly w: number;
  readonly h: number;
  readonly pixels: string[];
  private readonly depth: Float32Array;

  constructor(w: number, h: number) {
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

  // Oblique, front face square. Each eight steps away rises three and moves
  // four to the right. The nearest entry into the box along the ray decides
  // BOTH visibility and which face to sample. No filtering, no edge strokes.
  box(x: number, y: number, z: number, w: number, h: number, d: number, ink: string, grain: Grain = "rock", light = 0, seed = 0) {
    const end = z + d, right = x + w, top = y + h;
    const left = Math.max(0, Math.floor(x + z / 2)), bottom = Math.max(0, Math.floor(y + z * 3 / 8));
    const r = Math.min(this.w, Math.ceil(right + end / 2)), t = Math.min(this.h, Math.ceil(top + end * 3 / 8));
    const colors = ramp(ink);
    const face = tile(grain, seed), side = tile(grain, seed + 1), lid = tile(grain === "grain" ? "end" : grain, seed + 2);
    for (let j = bottom; j < t; j++) {
      const dy = (j + .5 - top) * 8 / 3;
      let at = (this.h - j - 1) * this.w + left;
      for (let i = left; i < r; i++, at++) {
        const dx = (i + .5 - right) * 2;
        const hit = Math.max(z, dx, dy);
        if (hit >= end || hit > this.depth[at]!) continue;
        const a = i + .5 - hit / 2 - x, b = j + .5 - hit * 3 / 8 - y;
        if (a < 0 || b < 0) continue;
        const above = hit === dy, turned = !above && hit === dx;
        const u = Math.floor(turned ? hit - z : a) % TILE;
        const v = Math.floor(above ? hit - z : b) % TILE;
        const texel = texels[(above ? lid : turned ? side : face) + v * TILE + u]!;
        const level = light + texel + (above ? 2 : turned ? -4 : 0);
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
